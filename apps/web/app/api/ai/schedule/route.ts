import { NextRequest, NextResponse } from "next/server";
import {
  runScheduler,
  scheduleTask,
} from "@task-tree/shared/src/ai/scheduler";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { taskId, calendarId, workingHours } = body;

    if (taskId) {
      // Schedule a single task
      const result = await scheduleTask(
        "default",
        taskId,
        calendarId,
        workingHours,
      );
      return NextResponse.json(result);
    }

    // Run the full scheduler for all high-priority tasks
    const result = await runScheduler({
      userId: "default",
      calendarId,
      workingHours,
      taskIds: body.taskIds,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("Schedule API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scheduling failed" },
      { status: 500 },
    );
  }
}
