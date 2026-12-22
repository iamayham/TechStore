import { NextRequest } from "next/server";
import { prisma } from "./prisma";

const WINDOW_MINUTES = 15;
/** Wrong passwords allowed for one email inside the window before it is locked. */
export const MAX_FAILURES_PER_EMAIL = 5;
/** Wrong passwords allowed from one address inside the window, across all emails. */
const MAX_FAILURES_PER_IP = 20;

export function clientIp(req: NextRequest) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return (req.headers.get("x-real-ip") || "unknown").slice(0, 64);
}

function windowStart() {
  return new Date(Date.now() - WINDOW_MINUTES * 60 * 1000);
}

/** Returns a message when this email or address is locked, otherwise null. */
export async function loginLockMessage(email: string, ip: string) {
  const since = windowStart();
  const lastSuccess = await prisma.loginAttempt.findFirst({
    where: { email, success: true, createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  const emailFailures = await prisma.loginAttempt.count({
    where: { email, success: false, createdAt: { gte: lastSuccess?.createdAt ?? since } },
  });
  if (emailFailures >= MAX_FAILURES_PER_EMAIL) {
    return `Too many failed attempts. Try again in ${WINDOW_MINUTES} minutes.`;
  }
  const ipFailures = await prisma.loginAttempt.count({
    where: { ip, success: false, createdAt: { gte: since } },
  });
  if (ipFailures >= MAX_FAILURES_PER_IP) {
    return `Too many failed attempts. Try again in ${WINDOW_MINUTES} minutes.`;
  }
  return null;
}

export async function recordLoginAttempt(email: string, ip: string, success: boolean) {
  await prisma.loginAttempt.create({ data: { email, ip, success } });
  if (!success) {
    const since = windowStart();
    const failures = await prisma.loginAttempt.count({
      where: { email, success: false, createdAt: { gte: since } },
    });
    if (failures === MAX_FAILURES_PER_EMAIL) {
      // Shows in the hosting logs so repeated guessing can be spotted.
      console.warn(`[security] login locked for ${WINDOW_MINUTES} min after ${failures} wrong passwords`, { email, ip });
    }
  }
  // Keep the table small: drop rows older than a day, now and then.
  if (Math.random() < 0.02) {
    await prisma.loginAttempt.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });
  }
}
