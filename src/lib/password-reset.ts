import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { isValidEmail, normalizeEmail } from "@/lib/otp";
import { sendPasswordResetEmail } from "@/lib/email";

const RESET_TOKEN_EXPIRY_MINUTES = 30;

export function hashPasswordResetToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function generatePasswordResetToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function requestPasswordReset(email: string, baseUrl: string) {
  const normalizedEmail = normalizeEmail(email);
  if (!isValidEmail(normalizedEmail)) {
    throw new Error("Enter a valid email address");
  }

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    return;
  }

  const token = generatePasswordResetToken();
  const tokenHash = hashPasswordResetToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000);

  await prisma.passwordResetToken.updateMany({
    where: { email: normalizedEmail, usedAt: null },
    data: { usedAt: now },
  });

  await prisma.passwordResetToken.create({
    data: {
      email: normalizedEmail,
      tokenHash,
      expiresAt,
      userId: user.id,
    },
  });

  const resetUrl = new URL("/reset-password", baseUrl);
  resetUrl.searchParams.set("token", token);

  await sendPasswordResetEmail({
    to: normalizedEmail,
    resetUrl: resetUrl.toString(),
  });
}

export async function verifyPasswordResetToken(token: string) {
  const tokenHash = hashPasswordResetToken(token);
  return prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      user: true,
    },
  });
}