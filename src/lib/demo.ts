import { randomBytes } from "crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { hashPassword, type JWTPayload } from "./auth";
import { generateOrderNumber } from "./utils";

/** Every demo account uses this reserved domain, so it can never receive mail. */
export const DEMO_DOMAIN = "demo.invalid";
const SHOPPER_PREFIX = "shopper-";
const DEMO_ADMIN_EMAIL = `admin@${DEMO_DOMAIN}`;
const SHOPPER_TTL_MS = 24 * 60 * 60 * 1000;

export function isDemoEmail(email: string) {
  return email.toLowerCase().endsWith(`@${DEMO_DOMAIN}`);
}

/** What the demo admin may see: only accounts and orders made by the demo itself. */
export const demoUserWhere: Prisma.UserWhereInput = { email: { endsWith: `@${DEMO_DOMAIN}` } };
export const demoOrderWhere: Prisma.OrderWhereInput = { user: demoUserWhere };

export function adminScope(auth: JWTPayload) {
  return auth.demo ? { users: demoUserWhere, orders: demoOrderWhere } : { users: {}, orders: {} };
}

async function randomPasswordHash() {
  return hashPassword(randomBytes(24).toString("hex"));
}

const sampleCustomers = [
  { name: "Sample Customer 1", city: "Manila" },
  { name: "Sample Customer 2", city: "Cebu City" },
  { name: "Sample Customer 3", city: "Davao City" },
  { name: "Sample Customer 4", city: "Quezon City" },
  { name: "Sample Customer 5", city: "Makati" },
];

const statuses = ["DELIVERED", "DELIVERED", "SHIPPED", "PROCESSING", "PENDING", "DELIVERED", "CANCELLED", "SHIPPED"] as const;

async function createSampleOrder(
  userId: string,
  shipping: { name: string; email: string; city: string },
  products: Array<{ id: string; price: Prisma.Decimal }>,
  seed: number,
  status: (typeof statuses)[number],
  daysAgo: number
) {
  const picks = [products[seed % products.length], products[(seed * 7 + 3) % products.length]];
  const unique = picks.filter((p, i) => picks.findIndex((q) => q.id === p.id) === i);
  const items = unique.map((p, i) => ({ productId: p.id, quantity: i === 0 ? 1 : 1 + (seed % 2), price: p.price }));
  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000 - seed * 37 * 60 * 1000);

  await prisma.order.create({
    data: {
      orderNumber: `${generateOrderNumber()}${seed}`,
      status,
      total,
      shippingName: shipping.name,
      shippingEmail: shipping.email,
      shippingPhone: "+63 900 000 0000",
      shippingAddress: "Sample address (demo)",
      shippingCity: shipping.city,
      shippingZip: "1000",
      userId,
      createdAt,
      items: { create: items },
    },
  });
}

/** Sample orders for the admin demo. Kept small and only made once. */
async function ensureSampleOrders() {
  const existing = await prisma.order.count({ where: demoOrderWhere });
  if (existing >= 8) return;

  const products = await prisma.product.findMany({ select: { id: true, price: true }, orderBy: { name: "asc" } });
  if (products.length === 0) return;

  let seed = existing;
  for (let i = 0; i < sampleCustomers.length; i++) {
    const c = sampleCustomers[i];
    const email = `customer-${i + 1}@${DEMO_DOMAIN}`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, name: c.name, city: c.city, password: await randomPasswordHash() },
    });
    for (let n = 0; n < 2 && seed < 10; n++, seed++) {
      await createSampleOrder(user.id, { name: c.name, email, city: c.city }, products, seed + 1, statuses[seed % statuses.length], 2 + seed * 3);
    }
  }
}

/** Removes demo shoppers older than a day. Their carts and orders go with them. */
async function cleanupOldShoppers() {
  await prisma.user.deleteMany({
    where: {
      email: { startsWith: SHOPPER_PREFIX, endsWith: `@${DEMO_DOMAIN}` },
      createdAt: { lt: new Date(Date.now() - SHOPPER_TTL_MS) },
    },
  });
}

export async function startDemo(role: "shopper" | "admin") {
  await cleanupOldShoppers().catch(() => undefined);

  if (role === "admin") {
    await ensureSampleOrders();
    const admin = await prisma.user.upsert({
      where: { email: DEMO_ADMIN_EMAIL },
      update: { role: "ADMIN" },
      create: { email: DEMO_ADMIN_EMAIL, name: "Demo Admin", role: "ADMIN", password: await randomPasswordHash() },
    });
    return admin;
  }

  const email = `${SHOPPER_PREFIX}${randomBytes(5).toString("hex")}@${DEMO_DOMAIN}`;
  const shopper = await prisma.user.create({
    data: {
      email,
      name: "Demo Shopper",
      phone: "+63 900 000 0000",
      address: "123 Sample Street",
      city: "Manila",
      zipCode: "1000",
      password: await randomPasswordHash(),
    },
  });

  // One finished order, so the account page has something to show.
  const products = await prisma.product.findMany({
    where: { bestSeller: true },
    select: { id: true, price: true },
    take: 6,
  });
  if (products.length > 0) {
    await createSampleOrder(shopper.id, { name: shopper.name, email, city: "Manila" }, products, 2, "DELIVERED", 6);
  }
  return shopper;
}
