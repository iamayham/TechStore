import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";
import { createAndSendOtp, isValidEmail, normalizeEmail } from "@/lib/otp";
import { clientIp, loginLockMessage, recordLoginAttempt } from "@/lib/login-throttle";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    }

    const ip = clientIp(req);
    const locked = await loginLockMessage(normalizedEmail, ip);
    if (locked) {
      return NextResponse.json({ error: locked }, { status: 429 });
    }

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user || !(await verifyPassword(String(password), user.password))) {
      await recordLoginAttempt(normalizedEmail, ip, false);
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    await recordLoginAttempt(normalizedEmail, ip, true);

    const otp = await createAndSendOtp({
      email: user.email,
      purpose: "LOGIN",
      user,
    });

    return NextResponse.json({
      requiresOtp: true,
      email: otp.email,
      expiresIn: otp.expiresIn,
      resendCooldown: otp.resendCooldown,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    const status = message.includes("wait") || message.includes("Too many") ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
