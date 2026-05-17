import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createToken, setAuthCookie } from "@/lib/auth";
import { normalizeEmail, verifyOtp } from "@/lib/otp";
import type { OtpPurpose } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { email, code, purpose } = await req.json();
    if (!email || !code || !purpose) {
      return NextResponse.json({ error: "Email, code, and purpose are required" }, { status: 400 });
    }
    if (purpose !== "LOGIN" && purpose !== "REGISTER") {
      return NextResponse.json({ error: "Invalid OTP purpose" }, { status: 400 });
    }

    const otp = await verifyOtp({
      email: normalizeEmail(email),
      code,
      purpose: purpose as OtpPurpose,
    });

    const user =
      otp.user ??
      (await prisma.user.findUnique({
        where: { email: normalizeEmail(email) },
      }));

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    await setAuthCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        address: user.address,
        city: user.city,
        zipCode: user.zipCode,
        createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "OTP verification failed";
    const status =
      message.includes("expired") || message.includes("Invalid") || message.includes("No active")
        ? 400
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
