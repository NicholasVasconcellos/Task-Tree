import { NextRequest, NextResponse } from "next/server";
import { refine } from "@task-tree/shared/ai/refiner";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { object_type, objectId, objectData, messages, exchangeCount } = body;

    if (!object_type || !objectId) {
      return NextResponse.json(
        { error: "Missing object_type or objectId" },
        { status: 400 },
      );
    }

    const result = await refine({
      object_type,
      objectId,
      objectData: objectData || {},
      messages: messages || [],
      exchangeCount: exchangeCount || 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI refine error:", error);
    return NextResponse.json(
      { error: "Failed to refine. Please try again." },
      { status: 500 },
    );
  }
}
