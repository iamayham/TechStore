import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseImages, slugify } from "@/lib/utils";
import { requireAdminWrite, authErrorStatus } from "@/lib/auth";
import { Prisma } from "@prisma/client";

function serializeProduct(product: {
  price: Prisma.Decimal;
  compareAt: Prisma.Decimal | null;
  images: unknown;
  specs: unknown;
  [key: string]: unknown;
}) {
  return {
    ...product,
    price: Number(product.price),
    compareAt: product.compareAt ? Number(product.compareAt) : null,
    images: parseImages(product.images),
    specs: product.specs as Record<string, string> | null,
  };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: { category: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      take: 4,
      include: { category: true },
    });

    return NextResponse.json({
      product: serializeProduct(product),
      related: related.map(serializeProduct),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdminWrite();
    const { slug } = await params;
    const body = await req.json();

    const product = await prisma.product.update({
      where: { slug },
      data: {
        ...(body.name && { name: body.name, slug: body.slug || slugify(body.name) }),
        ...(body.description && { description: body.description }),
        ...(body.price !== undefined && { price: body.price }),
        ...(body.compareAt !== undefined && { compareAt: body.compareAt }),
        ...(body.images && { images: body.images }),
        ...(body.stock !== undefined && { stock: body.stock }),
        ...(body.featured !== undefined && { featured: body.featured }),
        ...(body.bestSeller !== undefined && { bestSeller: body.bestSeller }),
        ...(body.categoryId && { categoryId: body.categoryId }),
        ...(body.specs !== undefined && { specs: body.specs }),
      },
      include: { category: true },
    });

    return NextResponse.json({ product: serializeProduct(product) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: authErrorStatus(message) });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdminWrite();
    const { slug } = await params;
    await prisma.product.delete({ where: { slug } });
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete product";
    return NextResponse.json({ error: message }, { status: authErrorStatus(message) });
  }
}
