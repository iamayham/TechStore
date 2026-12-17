import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, authErrorStatus } from "@/lib/auth";
import { adminScope } from "@/lib/demo";

export async function GET() {
  try {
    const admin = await requireAdmin();
    const users = await prisma.user.findMany({
      where: adminScope(admin).users,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ users });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch users";
    return NextResponse.json({ error: message }, { status: authErrorStatus(message) });
  }
}
