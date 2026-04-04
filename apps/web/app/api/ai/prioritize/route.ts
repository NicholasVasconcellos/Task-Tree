import { NextResponse } from "next/server";
import { runPrioritizer } from "@task-tree/shared/ai/prioritizer";

export async function POST() {
  try {
    const result = await runPrioritizer();

    return NextResponse.json({
      scoredItems: result.scoredItems,
      flaggedItems: result.flaggedItems,
      insights: result.insights,
    });
  } catch (error) {
    console.error("AI prioritizer error:", error);
    return NextResponse.json(
      { error: "Failed to run prioritizer. Please try again." },
      { status: 500 },
    );
  }
}
