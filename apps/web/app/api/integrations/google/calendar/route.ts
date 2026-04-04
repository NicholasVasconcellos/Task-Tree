import { NextRequest, NextResponse } from "next/server";
import {
  listEvents,
  checkAvailability,
} from "@task-tree/shared/src/integrations/google-calendar";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = "default"; // single-user mode
    const calendarId = searchParams.get("calendarId") || "primary";
    const timeMin = searchParams.get("timeMin") || undefined;
    const timeMax = searchParams.get("timeMax") || undefined;
    const checkSlot = searchParams.get("checkAvailability");

    if (checkSlot) {
      const startTime = searchParams.get("startTime");
      const endTime = searchParams.get("endTime");
      if (!startTime || !endTime) {
        return NextResponse.json(
          { error: "startTime and endTime required for availability check" },
          { status: 400 },
        );
      }
      const availability = await checkAvailability(
        userId,
        calendarId,
        startTime,
        endTime,
      );
      return NextResponse.json(availability);
    }

    const events = await listEvents(userId, calendarId, timeMin, timeMax);
    return NextResponse.json({ events });
  } catch (err) {
    console.error("Calendar API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch calendar data" },
      { status: 500 },
    );
  }
}
