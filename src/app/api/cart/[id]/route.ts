import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    const { id } = await params;
    const { quantity } = await req.json();

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id, userId: auth.userId } });
      return NextResponse.json({ success: true });
    }

    const item = await prisma.cartItem.update({
      where: { id, userId: auth.userId },
      data: { quantity },
    });

    return NextResponse.json({ item });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    const { id } = await params;
    await prisma.cartItem.delete({ where: { id, userId: auth.userId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to remove item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
