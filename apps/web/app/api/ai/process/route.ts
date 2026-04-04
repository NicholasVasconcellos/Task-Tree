import { NextRequest, NextResponse } from "next/server";
import { processIdea } from "@task-tree/shared/ai/processor";

export async function POST(request: NextRequest) {
  try {
    const { ideaId } = await request.json();

    if (!ideaId || typeof ideaId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid ideaId" },
        { status: 400 },
      );
    }

    const result = await processIdea(ideaId);

    return NextResponse.json({
      success: result.success,
      summary: result.summary,
      created: result.created,
      options: result.options,
    });
  } catch (error) {
    console.error("AI processing error:", error);
    return NextResponse.json(
      { error: "Failed to process idea. Please try again." },
      { status: 500 },
    );
  }
}
