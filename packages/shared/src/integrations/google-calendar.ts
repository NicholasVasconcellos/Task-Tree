import { getSupabase } from "../lib/supabase";

// Google Calendar API v3 integration
// Uses googleapis OAuth2 client for authentication and calendar.events for CRUD

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || "";

const SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events",
];

// ---------- OAuth helpers ----------

export function getAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeCodeForTokens(code: string): Promise<{
  access_token: string;
  refresh_token: string;
  expires_at: number;
}> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `Token exchange failed: ${data.error || response.statusText} - ${data.error_description || ""}`,
    );
  }
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  };
}

async function refreshAccessToken(refreshToken: string): Promise<{
  access_token: string;
  expires_at: number;
}> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    throw new Error(`Token refresh failed: ${response.statusText}`);
  }

  const data = await response.json();
  return {
    access_token: data.access_token,
    expires_at: Date.now() + data.expires_in * 1000,
  };
}

// ---------- Token storage (Supabase) ----------

interface StoredTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  calendar_id: string;
}

export async function storeTokens(
  userId: string,
  tokens: { access_token: string; refresh_token: string; expires_at: number },
): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("google_calendar_tokens").upsert({
    user_id: userId,
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_at: new Date(tokens.expires_at).toISOString(),
  });
  if (error) {
    throw new Error(`Failed to store tokens: ${error.message}`);
  }
}

async function getValidAccessToken(userId: string): Promise<string> {
  const supabase = getSupabase();
  const { data } = await supabase
    .from("google_calendar_tokens")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (!data) throw new Error("No Google Calendar tokens found");

  const tokens = data as StoredTokens;
  if (Date.now() < tokens.expires_at - 60000) {
    return tokens.access_token;
  }

  // Token expired — refresh
  const refreshed = await refreshAccessToken(tokens.refresh_token);
  await storeTokens(userId, {
    ...refreshed,
    refresh_token: tokens.refresh_token,
  });
  return refreshed.access_token;
}

export async function disconnectGoogle(userId: string): Promise<void> {
  const supabase = getSupabase();
  await supabase.from("google_calendar_tokens").delete().eq("user_id", userId);
}

// ---------- Calendar events (Google Calendar API v3) ----------

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  // Google returns `dateTime` for timed events and `date` for all-day events
  start: { dateTime?: string; date?: string; timeZone?: string };
  end: { dateTime?: string; date?: string; timeZone?: string };
  status?: string;
}

// Normalize either field to a ms timestamp; all-day `date` parses as UTC midnight
const eventMs = (t: { dateTime?: string; date?: string }): number =>
  new Date(t.dateTime ?? t.date ?? 0).getTime();

export async function listEvents(
  userId: string,
  calendarId: string = "primary",
  timeMin?: string,
  timeMax?: string,
): Promise<CalendarEvent[]> {
  const accessToken = await getValidAccessToken(userId);
  const params = new URLSearchParams({
    singleEvents: "true",
    orderBy: "startTime",
  });
  if (timeMin) params.set("timeMin", timeMin);
  if (timeMax) params.set("timeMax", timeMax);

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );

  if (!response.ok) {
    throw new Error(`Failed to list calendar events: ${response.statusText}`);
  }

  const data = await response.json();
  return data.items || [];
}

export async function checkAvailability(
  userId: string,
  calendarId: string = "primary",
  startTime: string,
  endTime: string,
): Promise<{ available: boolean; busy: CalendarEvent[] }> {
  const events = await listEvents(userId, calendarId, startTime, endTime);

  const busy = events.filter((e) => {
    const eStart = eventMs(e.start);
    const eEnd = eventMs(e.end);
    const reqStart = new Date(startTime).getTime();
    const reqEnd = new Date(endTime).getTime();
    // Overlap check — no double-booking
    return eStart < reqEnd && eEnd > reqStart;
  });

  return { available: busy.length === 0, busy };
}

export async function createEvent(
  userId: string,
  calendarId: string = "primary",
  event: {
    summary: string;
    description?: string;
    startTime: string;
    endTime: string;
    taskId?: string;
  },
): Promise<CalendarEvent> {
  // Check availability to avoid double-booking / conflict
  const { available } = await checkAvailability(
    userId,
    calendarId,
    event.startTime,
    event.endTime,
  );
  if (!available) {
    throw new Error(
      "Time slot is not available — cannot double-book. Please choose a different time.",
    );
  }

  const taskLink = event.taskId
    ? `\n\nTask: ${process.env.NEXT_PUBLIC_APP_URL || ""}/tasks/${event.taskId}`
    : "";
  const description = (event.description || "") + taskLink;

  const accessToken = await getValidAccessToken(userId);
  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: event.summary,
        description,
        start: { dateTime: event.startTime },
        end: { dateTime: event.endTime },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to create calendar event: ${response.statusText}`);
  }

  return response.json();
}

export async function deleteEvent(
  userId: string,
  calendarId: string = "primary",
  eventId: string,
): Promise<void> {
  const accessToken = await getValidAccessToken(userId);
  await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
}

// ---------- Two-way sync via webhook watch ----------

export async function setupWatch(
  userId: string,
  calendarId: string = "primary",
  webhookUrl: string,
): Promise<{ channelId: string; resourceId: string; expiration: string }> {
  const accessToken = await getValidAccessToken(userId);
  const channelId = crypto.randomUUID();

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/watch`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: channelId,
        type: "web_hook",
        address: webhookUrl,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to setup watch channel: ${response.statusText}`);
  }

  const data = await response.json();
  return {
    channelId: data.id,
    resourceId: data.resourceId,
    expiration: data.expiration,
  };
}

export async function handleSyncNotification(
  userId: string,
  calendarId: string = "primary",
): Promise<void> {
  // Sync: fetch recent events and update task scheduled times
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekAhead = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const events = await listEvents(
    userId,
    calendarId,
    weekAgo.toISOString(),
    weekAhead.toISOString(),
  );

  const supabase = getSupabase();

  // For each event that references a task, update the task's scheduled time
  for (const event of events) {
    const taskMatch = event.description?.match(/\/tasks\/([a-f0-9-]+)/);
    if (taskMatch) {
      const taskId = taskMatch[1];
      if (event.status === "cancelled") {
        // Event was deleted — clear the task's scheduled time
        await supabase
          .from("tasks")
          .update({ start_date: null })
          .eq("id", taskId);
      } else {
        // tasks.start_date is a DATE column — strip time portion from ISO datetime, or use `date` directly for all-day events
        const startDate = event.start.date ?? event.start.dateTime?.slice(0, 10);
        if (startDate) {
          await supabase
            .from("tasks")
            .update({ start_date: startDate })
            .eq("id", taskId);
        }
      }
    }
  }
}

// ---------- Find next available slot ----------

export interface WorkingHours {
  startHour: number; // 0-23, default 9
  endHour: number; // 0-23, default 17
  workDays: number[]; // 0=Sun..6=Sat, default [1,2,3,4,5]
}

const DEFAULT_WORKING_HOURS: WorkingHours = {
  startHour: 9,
  endHour: 17,
  workDays: [1, 2, 3, 4, 5], // Monday-Friday
};

export async function findNextAvailableSlot(
  userId: string,
  calendarId: string = "primary",
  durationHours: number,
  workingHours: WorkingHours = DEFAULT_WORKING_HOURS,
): Promise<{ start: string; end: string }> {
  const now = new Date();
  const searchEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const events = await listEvents(
    userId,
    calendarId,
    now.toISOString(),
    searchEnd.toISOString(),
  );

  const durationMs = durationHours * 60 * 60 * 1000;

  // Iterate through working hours slots to find a free one
  const cursor = new Date(now);
  // Move to next working hour start if needed
  cursor.setMinutes(0, 0, 0);
  if (cursor.getHours() < workingHours.startHour) {
    cursor.setHours(workingHours.startHour);
  } else if (cursor.getHours() >= workingHours.endHour) {
    cursor.setDate(cursor.getDate() + 1);
    cursor.setHours(workingHours.startHour);
  } else {
    // Round up to next hour
    cursor.setHours(cursor.getHours() + 1);
  }

  for (let day = 0; day < 14; day++) {
    if (!workingHours.workDays.includes(cursor.getDay())) {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(workingHours.startHour, 0, 0, 0);
      continue;
    }

    // Try each hour slot within working hours
    while (cursor.getHours() + durationHours <= workingHours.endHour) {
      const slotStart = new Date(cursor);
      const slotEnd = new Date(cursor.getTime() + durationMs);

      const hasConflict = events.some((e) => {
        const eStart = eventMs(e.start);
        const eEnd = eventMs(e.end);
        return eStart < slotEnd.getTime() && eEnd > slotStart.getTime();
      });

      if (!hasConflict) {
        return {
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
        };
      }

      cursor.setHours(cursor.getHours() + 1);
    }

    cursor.setDate(cursor.getDate() + 1);
    cursor.setHours(workingHours.startHour, 0, 0, 0);
  }

  throw new Error("No available slot found in the next 14 days");
}
