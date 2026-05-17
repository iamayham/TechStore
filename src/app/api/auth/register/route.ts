import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { createAndSendOtp, isValidEmail, normalizeEmail } from "@/lib/otp";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashed = await hashPassword(password);
    const user = await prisma.user.create({
      data: { email: normalizedEmail, password: hashed, name },
      select: { id: true, email: true, name: true, role: true },
    });

    let otp;
    try {
      otp = await createAndSendOtp({
        email: user.email,
        purpose: "REGISTER",
        user,
      });
    } catch (error) {
      await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
      throw error;
    }

    return NextResponse.json(
      {
        requiresOtp: true,
        email: otp.email,
        expiresIn: otp.expiresIn,
        resendCooldown: otp.resendCooldown,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    const status = message.includes("wait") || message.includes("Too many") ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
