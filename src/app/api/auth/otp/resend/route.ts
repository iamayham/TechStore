import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAndSendOtp, normalizeEmail } from "@/lib/otp";
import type { OtpPurpose } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { email, purpose } = await req.json();
    if (!email || !purpose) {
      return NextResponse.json({ error: "Email and purpose are required" }, { status: 400 });
    }
    if (purpose !== "LOGIN" && purpose !== "REGISTER") {
      return NextResponse.json({ error: "Invalid OTP purpose" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: normalizeEmail(email) } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const otp = await createAndSendOtp({
      email: user.email,
      purpose: purpose as OtpPurpose,
      user,
    });

    return NextResponse.json(otp);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not resend OTP";
    const status = message.includes("wait") || message.includes("Too many") ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
