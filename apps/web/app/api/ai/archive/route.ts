import { NextRequest, NextResponse } from "next/server";
import {
  runArchiver,
  archiveItem,
  unarchiveItem,
} from "@task-tree/shared/ai/archiver";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const config = body.config || {};

    const result = await runArchiver(config);

    return NextResponse.json({
      suggestions: result.suggestions,
    });
  } catch (error) {
    console.error("Archiver error:", error);
    return NextResponse.json(
      { error: "Failed to run archiver. Please try again." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, type, action } = await request.json();

    if (!id || !type) {
      return NextResponse.json(
        { error: "Missing id or type" },
        { status: 400 },
      );
    }

    if (action === "unarchive") {
      await unarchiveItem(id, type);
    } else {
      await archiveItem(id, type);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Archive action error:", error);
    return NextResponse.json(
      { error: "Failed to perform archive action." },
      { status: 500 },
    );
  }
}
