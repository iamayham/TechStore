import { NextRequest, NextResponse } from "next/server";
import { requestPasswordReset } from "@/lib/password-reset";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
    await requestPasswordReset(email, baseUrl);

    return NextResponse.json({
      message: "If an account exists, a password reset link has been sent.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start password reset";
    const status = message.includes("valid email")
      ? 400
      : message.includes("unrecognised IP address") || message.includes("Brevo send failed")
        ? 502
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}