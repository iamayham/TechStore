import { NextRequest, NextResponse } from "next/server";
import { createToken, setAuthCookie } from "@/lib/auth";
import { startDemo } from "@/lib/demo";

function parseRole(value: unknown): "shopper" | "admin" {
  return value === "admin" ? "admin" : "shopper";
}

async function signIn(role: "shopper" | "admin") {
  const user = await startDemo(role);
  const token = await createToken({ userId: user.id, email: user.email, role: user.role, demo: true });
  await setAuthCookie(token);
  return user;
}

/** Starts a demo session: a fresh shopper account, or the read-only demo admin. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const user = await signIn(parseRole(body.role));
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
        demo: true,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not start the demo. Please try again." }, { status: 500 });
  }
}

/** Link-friendly version, e.g. from a portfolio: /api/auth/demo?role=admin */
export async function GET(req: NextRequest) {
  const role = parseRole(req.nextUrl.searchParams.get("role"));
  try {
    await signIn(role);
    return NextResponse.redirect(new URL(role === "admin" ? "/admin" : "/products", req.url), 303);
  } catch {
    return NextResponse.redirect(new URL("/login?demo=failed", req.url), 303);
  }
}
