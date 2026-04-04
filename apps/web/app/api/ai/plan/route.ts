import { NextRequest, NextResponse } from "next/server";
import { runPlanner } from "@task-tree/shared/ai/planner";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const projectId = body.projectId as string | undefined;

    const result = await runPlanner(projectId);

    return NextResponse.json({
      suggestions: result.suggestions,
      summary: result.summary,
      focusItems: result.focusItems,
    });
  } catch (error) {
    console.error("AI planner error:", error);
    return NextResponse.json(
      { error: "Failed to run planner. Please try again." },
      { status: 500 },
    );
  }
}
