import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET && process.env.NEXT_PHASE !== "phase-production-build") {
  // Never sign real logins with the public fallback key.
  throw new Error("JWT_SECRET is not set");
}

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "techstore-dev-secret-change-me"
);

const COOKIE_NAME = "techstore_token";
const TOKEN_EXPIRY = "7d";

export interface JWTPayload {
  userId: string;
  email: string;
  role: "USER" | "ADMIN";
  /** True for the public demo accounts started from /api/auth/demo. */
  demo?: boolean;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createToken(payload: JWTPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function removeAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getAuthUser(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAuth() {
  const user = await getAuthUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== "ADMIN") throw new Error("Forbidden");
  return user;
}

/** Admin actions that change data. The public demo admin can look but not change anything. */
export async function requireAdminWrite() {
  const user = await requireAdmin();
  if (user.demo) throw new Error("Demo admin is read-only");
  return user;
}

/** HTTP status for the errors thrown by the require* helpers. */
export function authErrorStatus(message: string, fallback = 500) {
  if (message === "Unauthorized") return 401;
  if (message === "Forbidden" || message.includes("read-only")) return 403;
  return fallback;
}

export async function getCurrentUser() {
  const auth = await getAuthUser();
  if (!auth) return null;
  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatar: true,
      phone: true,
      address: true,
      city: true,
      zipCode: true,
      createdAt: true,
    },
  });
  return user ? { ...user, demo: Boolean(auth.demo) } : null;
}
