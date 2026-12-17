import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, authErrorStatus } from "@/lib/auth";
import { adminScope } from "@/lib/demo";
import { parseImages } from "@/lib/utils";
import { Prisma } from "@prisma/client";

export async function GET() {
  try {
    const admin = await requireAdmin();
    const scope = adminScope(admin);

    const [totalProducts, totalUsers, totalOrders, revenueResult, recentOrders] =
      await Promise.all([
        prisma.product.count(),
        prisma.user.count({ where: { role: "USER", ...scope.users } }),
        prisma.order.count({ where: scope.orders }),
        prisma.order.aggregate({ where: { ...scope.orders, status: { not: "CANCELLED" } }, _sum: { total: true } }),
        prisma.order.findMany({
          take: 5,
          where: scope.orders,
          orderBy: { createdAt: "desc" },
          include: {
            items: { include: { product: true } },
            user: { select: { id: true, name: true, email: true } },
          },
        }),
      ]);

    const serializeOrder = (order: {
      total: Prisma.Decimal;
      items: Array<{
        price: Prisma.Decimal;
        product: { price: Prisma.Decimal; compareAt: Prisma.Decimal | null; images: unknown; [key: string]: unknown };
        [key: string]: unknown;
      }>;
      [key: string]: unknown;
    }) => ({
      ...order,
      total: Number(order.total),
      items: order.items.map((item) => ({
        ...item,
        price: Number(item.price),
        product: {
          ...item.product,
          price: Number(item.product.price),
          images: parseImages(item.product.images),
        },
      })),
    });

    return NextResponse.json({
      stats: {
        totalRevenue: Number(revenueResult._sum.total || 0),
        totalOrders,
        totalProducts,
        totalUsers,
        recentOrders: recentOrders.map(serializeOrder),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch stats";
    return NextResponse.json({ error: message }, { status: authErrorStatus(message) });
  }
}
