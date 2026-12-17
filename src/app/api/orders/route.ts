import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireAdmin, authErrorStatus } from "@/lib/auth";
import { adminScope } from "@/lib/demo";
import { generateOrderNumber, parseImages } from "@/lib/utils";
import { Prisma } from "@prisma/client";

function serializeOrder(order: {
  total: Prisma.Decimal;
  items: Array<{
    price: Prisma.Decimal;
    product: { price: Prisma.Decimal; compareAt: Prisma.Decimal | null; images: unknown; [key: string]: unknown };
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}) {
  return {
    ...order,
    total: Number(order.total),
    items: order.items.map((item) => ({
      ...item,
      price: Number(item.price),
      product: {
        ...item.product,
        price: Number(item.product.price),
        compareAt: item.product.compareAt ? Number(item.product.compareAt) : null,
        images: parseImages(item.product.images),
      },
    })),
  };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const isAdmin = searchParams.get("admin") === "true";

    if (isAdmin) {
      const admin = await requireAdmin();
      const orders = await prisma.order.findMany({
        where: adminScope(admin).orders,
        include: {
          items: { include: { product: true } },
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders: orders.map(serializeOrder) });
    }

    const auth = await requireAuth();
    const orders = await prisma.order.findMany({
      where: { userId: auth.userId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders: orders.map(serializeOrder) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch orders";
    return NextResponse.json({ error: message }, { status: authErrorStatus(message) });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth();
    const body = await req.json();

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: auth.userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const required = ["shippingName", "shippingEmail", "shippingPhone", "shippingAddress", "shippingCity", "shippingZip"];
    const missing = required.filter((key) => typeof body[key] !== "string" || !body[key].trim());
    if (missing.length > 0) {
      return NextResponse.json({ error: "Please fill in every shipping field" }, { status: 400 });
    }

    const short = cartItems.find((item) => item.quantity > item.product.stock);
    if (short) {
      return NextResponse.json(
        { error: `Only ${short.product.stock} left of ${short.product.name}` },
        { status: 409 }
      );
    }

    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0
    );

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        total,
        shippingName: body.shippingName,
        shippingEmail: body.shippingEmail,
        shippingPhone: body.shippingPhone,
        shippingAddress: body.shippingAddress,
        shippingCity: body.shippingCity,
        shippingZip: body.shippingZip,
        userId: auth.userId,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

    await prisma.cartItem.deleteMany({ where: { userId: auth.userId } });

    // Demo orders don't use up the shared catalog's stock.
    for (const item of auth.demo ? [] : cartItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return NextResponse.json({ order: serializeOrder(order) }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: authErrorStatus(message) });
  }
}
