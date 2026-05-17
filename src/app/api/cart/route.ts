import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { parseImages } from "@/lib/utils";
import { Prisma } from "@prisma/client";

function serializeCartItem(item: {
  product: {
    price: Prisma.Decimal;
    compareAt: Prisma.Decimal | null;
    images: unknown;
    specs: unknown;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}) {
  return {
    ...item,
    product: {
      ...item.product,
      price: Number(item.product.price),
      compareAt: item.product.compareAt ? Number(item.product.compareAt) : null,
      images: parseImages(item.product.images),
    },
  };
}

export async function GET() {
  try {
    const auth = await requireAuth();
    const items = await prisma.cartItem.findMany({
      where: { userId: auth.userId },
      include: { product: { include: { category: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ items: items.map(serializeCartItem) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch cart";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth();
    const { productId, quantity = 1 } = await req.json();

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const item = await prisma.cartItem.upsert({
      where: { userId_productId: { userId: auth.userId, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId: auth.userId, productId, quantity },
      include: { product: { include: { category: true } } },
    });

    return NextResponse.json({ item: serializeCartItem(item) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add to cart";
    return NextResponse.json({ error: message }, { status: message === "Unauthorized" ? 401 : 500 });
  }
}

export async function DELETE() {
  try {
    const auth = await requireAuth();
    await prisma.cartItem.deleteMany({ where: { userId: auth.userId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to clear cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
