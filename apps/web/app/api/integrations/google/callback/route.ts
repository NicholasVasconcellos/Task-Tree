import { NextRequest, NextResponse } from "next/server";
import {
  exchangeCodeForTokens,
  getAuthUrl,
  storeTokens,
} from "@task-tree/shared/src/integrations/google-calendar";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const action = searchParams.get("action");
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    // Initiate OAuth flow — redirect to Google's consent page
    if (action === "connect") {
      return NextResponse.redirect(getAuthUrl());
    }

    if (error) {
      return NextResponse.redirect(
        new URL("/settings?error=oauth_denied", request.url),
      );
    }

    if (!code) {
      return NextResponse.json(
        { error: "Missing authorization code" },
        { status: 400 },
      );
    }

    // Exchange authorization code for tokens
    const tokens = await exchangeCodeForTokens(code);

    // Store tokens — using a default userId for single-user mode
    const userId = "default";
    await storeTokens(userId, tokens);

    return NextResponse.redirect(
      new URL("/settings?connected=google", request.url),
    );
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    // Redirect with a stable error code — real detail stays in server logs
    return NextResponse.redirect(
      new URL("/settings?error=oauth_failed", request.url),
    );
  }
}
