import crypto from "crypto";
import { OtpPurpose, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";

const OTP_EXPIRY_MINUTES = 5;
const OTP_COOLDOWN_SECONDS = 60;
const OTP_MAX_REQUESTS_PER_WINDOW = 5;
const OTP_WINDOW_MINUTES = 15;
const OTP_MAX_ATTEMPTS = 5;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtp(code: string) {
  const secret = process.env.JWT_SECRET || "techstore-dev-secret-change-me";
  return crypto.createHmac("sha256", secret).update(code).digest("hex");
}

export async function createAndSendOtp({
  email,
  purpose,
  user,
}: {
  email: string;
  purpose: OtpPurpose;
  user?: Pick<User, "id"> | null;
}) {
  const normalizedEmail = normalizeEmail(email);
  if (!isValidEmail(normalizedEmail)) {
    throw new Error("Enter a valid email address");
  }

  const now = new Date();
  const windowStart = new Date(now.getTime() - OTP_WINDOW_MINUTES * 60 * 1000);
  const recentOtps = await prisma.emailOtp.findMany({
    where: {
      email: normalizedEmail,
      purpose,
      createdAt: { gte: windowStart },
    },
    orderBy: { createdAt: "desc" },
    take: OTP_MAX_REQUESTS_PER_WINDOW,
  });

  const latest = recentOtps[0];
  if (latest) {
    const secondsSinceLatest = Math.floor((now.getTime() - latest.createdAt.getTime()) / 1000);
    if (secondsSinceLatest < OTP_COOLDOWN_SECONDS) {
      throw new Error(`Please wait ${OTP_COOLDOWN_SECONDS - secondsSinceLatest}s before requesting another code`);
    }
  }

  if (recentOtps.length >= OTP_MAX_REQUESTS_PER_WINDOW) {
    throw new Error("Too many OTP requests. Please try again later.");
  }

  await prisma.emailOtp.updateMany({
    where: {
      email: normalizedEmail,
      purpose,
      verifiedAt: null,
      expiresAt: { gt: now },
    },
    data: { expiresAt: now },
  });

  const code = generateOtp();
  await prisma.emailOtp.create({
    data: {
      email: normalizedEmail,
      codeHash: hashOtp(code),
      purpose,
      expiresAt: new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000),
      userId: user?.id,
      requestCount: recentOtps.length + 1,
    },
  });

  await sendOtpEmail({ to: normalizedEmail, code, purpose });

  return {
    email: normalizedEmail,
    expiresIn: OTP_EXPIRY_MINUTES * 60,
    resendCooldown: OTP_COOLDOWN_SECONDS,
  };
}

export async function verifyOtp({
  email,
  purpose,
  code,
}: {
  email: string;
  purpose: OtpPurpose;
  code: string;
}) {
  const normalizedEmail = normalizeEmail(email);
  if (!/^\d{6}$/.test(code)) {
    throw new Error("Enter the 6-digit code");
  }

  const otp = await prisma.emailOtp.findFirst({
    where: {
      email: normalizedEmail,
      purpose,
      verifiedAt: null,
    },
    orderBy: { createdAt: "desc" },
    include: { user: true },
  });

  if (!otp) {
    throw new Error("No active verification code found");
  }

  if (otp.expiresAt.getTime() < Date.now()) {
    throw new Error("This code has expired. Please request a new one.");
  }

  if (otp.attempts >= OTP_MAX_ATTEMPTS) {
    throw new Error("Too many incorrect attempts. Please request a new code.");
  }

  if (otp.codeHash !== hashOtp(code)) {
    await prisma.emailOtp.update({
      where: { id: otp.id },
      data: { attempts: { increment: 1 } },
    });
    throw new Error("Invalid verification code");
  }

  await prisma.emailOtp.update({
    where: { id: otp.id },
    data: { verifiedAt: new Date() },
  });

  return otp;
}
