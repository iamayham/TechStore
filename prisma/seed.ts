import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(__dirname, "../.env") });

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { name: "Smartphones", slug: "smartphones", description: "Latest smartphones and mobile devices", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400" },
  { name: "Laptops", slug: "laptops", description: "Powerful laptops for work and play", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400" },
  { name: "Audio", slug: "audio", description: "Premium headphones and speakers", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400" },
  { name: "Wearables", slug: "wearables", description: "Smartwatches and fitness trackers", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400" },
  { name: "Accessories", slug: "accessories", description: "Cables, cases, and tech accessories", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400" },
  { name: "Gaming", slug: "gaming", description: "Gaming consoles and peripherals", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400" },
];

const products = [
  { name: "iPhone 16 Pro 256GB", slug: "iphone-16-pro-256gb", description: "Flagship iPhone with A18 Pro performance, titanium build, and a pro camera system for photos and video.", price: 1099, compareAt: 1199, category: "smartphones", images: ["https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800"], stock: 38, featured: true, bestSeller: true, rating: 4.9, reviewCount: 2847, specs: { chip: "A18 Pro", display: "6.3-inch Super Retina XDR", storage: "256GB" } },
  { name: "Samsung Galaxy S25 Ultra 256GB", slug: "samsung-galaxy-s25-ultra-256gb", description: "Premium Android phone with Galaxy AI, a bright AMOLED display, and a versatile high-resolution camera system.", price: 1199, compareAt: 1299, category: "smartphones", images: ["https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800"], stock: 42, featured: true, bestSeller: true, rating: 4.8, reviewCount: 1842, specs: { chip: "Snapdragon 8 Elite", display: "6.8-inch AMOLED", storage: "256GB" } },
  { name: "Google Pixel 9 Pro 128GB", slug: "google-pixel-9-pro-128gb", description: "AI-focused smartphone with excellent computational photography, clean Android, and long software support.", price: 999, compareAt: 1099, category: "smartphones", images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800"], stock: 34, featured: true, bestSeller: false, rating: 4.7, reviewCount: 934, specs: { chip: "Google Tensor", display: "6.3-inch OLED", storage: "128GB" } },
  { name: "MacBook Pro 14-inch M4 Pro", slug: "macbook-pro-14-inch-m4-pro", description: "Pro laptop with M4 Pro performance, Liquid Retina XDR display, and excellent battery life for creative work.", price: 1999, compareAt: 2199, category: "laptops", images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800"], stock: 26, featured: true, bestSeller: true, rating: 4.8, reviewCount: 1523, specs: { chip: "M4 Pro", ram: "18GB", storage: "512GB SSD" } },
  { name: "MacBook Air 13-inch M3", slug: "macbook-air-13-inch-m3", description: "Thin and lightweight everyday laptop with Apple silicon speed, all-day battery, and a quiet fanless design.", price: 1099, compareAt: 1199, category: "laptops", images: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800"], stock: 48, featured: true, bestSeller: true, rating: 4.7, reviewCount: 2134, specs: { chip: "M3", ram: "8GB", storage: "256GB SSD" } },
  { name: "Dell XPS 15 OLED", slug: "dell-xps-15-oled", description: "Premium Windows laptop with an OLED display, powerful Intel Core processor, and NVIDIA graphics.", price: 1799, compareAt: 1999, category: "laptops", images: ["https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800"], stock: 22, featured: false, bestSeller: false, rating: 4.5, reviewCount: 678, specs: { cpu: "Intel Core Ultra 9", gpu: "RTX 4070", ram: "32GB" } },
  { name: "Lenovo Legion 5 Pro", slug: "lenovo-legion-5-pro", description: "High-refresh gaming laptop with RTX graphics, strong cooling, and a sharp 16-inch display.", price: 1499, compareAt: 1699, category: "laptops", images: ["https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800"], stock: 18, featured: false, bestSeller: true, rating: 4.6, reviewCount: 1105, specs: { cpu: "AMD Ryzen 7", gpu: "RTX 4070", display: "16-inch 165Hz" } },
  { name: "AirPods Pro 2 USB-C", slug: "airpods-pro-2-usb-c", description: "Compact wireless earbuds with Active Noise Cancellation, Adaptive Audio, and a USB-C charging case.", price: 249, compareAt: 279, category: "audio", images: ["https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800"], stock: 96, featured: true, bestSeller: true, rating: 4.7, reviewCount: 5621, specs: { battery: "6 hours", anc: "Yes", waterproof: "IP54" } },
  { name: "Sony WH-1000XM5", slug: "sony-wh-1000xm5", description: "Wireless headphones with excellent noise cancellation, detailed sound, and up to 30 hours of battery life.", price: 349, compareAt: 399, category: "audio", images: ["https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800"], stock: 75, featured: false, bestSeller: true, rating: 4.7, reviewCount: 3421, specs: { anc: "Yes", battery: "30 hours", weight: "250g" } },
  { name: "Bose QuietComfort Ultra", slug: "bose-quietcomfort-ultra", description: "Premium noise-cancelling headphones with immersive audio and a comfortable travel-ready design.", price: 429, compareAt: 479, category: "audio", images: ["https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800"], stock: 55, featured: false, bestSeller: false, rating: 4.6, reviewCount: 987, specs: { anc: "Yes", battery: "24 hours", spatial: "Yes" } },
  { name: "JBL Charge 5 Portable Speaker", slug: "jbl-charge-5-portable-speaker", description: "Waterproof Bluetooth speaker with punchy sound, rugged build, and power bank support.", price: 179, compareAt: 199, category: "audio", images: ["https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800"], stock: 88, featured: false, bestSeller: true, rating: 4.6, reviewCount: 2860, specs: { waterproof: "IP67", battery: "20 hours", connectivity: "Bluetooth" } },
  { name: "Apple Watch Ultra 2", slug: "apple-watch-ultra-2", description: "Rugged smartwatch for fitness and adventure with precision GPS, bright display, and long battery life.", price: 799, compareAt: 849, category: "wearables", images: ["https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800"], stock: 45, featured: true, bestSeller: false, rating: 4.8, reviewCount: 892, specs: { display: "49mm", battery: "36 hours", water: "100m" } },
  { name: "Samsung Galaxy Watch 7", slug: "samsung-galaxy-watch-7", description: "Smartwatch with health tracking, fitness coaching, sleep insights, and a bright round display.", price: 299, compareAt: 329, category: "wearables", images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800"], stock: 64, featured: false, bestSeller: true, rating: 4.5, reviewCount: 1308, specs: { display: "AMOLED", battery: "40 hours", sensors: "Health tracking" } },
  { name: "Fitbit Charge 6", slug: "fitbit-charge-6", description: "Slim fitness tracker with heart-rate monitoring, built-in GPS, sleep tracking, and long battery life.", price: 159, compareAt: 179, category: "wearables", images: ["https://images.unsplash.com/photo-1576243345690-4e4b79b63288?w=800"], stock: 82, featured: false, bestSeller: false, rating: 4.4, reviewCount: 724, specs: { battery: "7 days", gps: "Built-in", sensors: "Heart rate" } },
  { name: "PlayStation 5 Slim Console", slug: "playstation-5-slim-console", description: "Disc edition PS5 console with fast SSD loading, DualSense controller, and a huge library of games.", price: 499, compareAt: 549, category: "gaming", images: ["https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800"], stock: 28, featured: true, bestSeller: true, rating: 4.9, reviewCount: 4521, specs: { storage: "1TB SSD", controller: "DualSense", edition: "Disc" } },
  { name: "Nintendo Switch OLED", slug: "nintendo-switch-oled", description: "Hybrid gaming console with a vibrant OLED screen, TV dock, and handheld play anywhere.", price: 349, compareAt: 379, category: "gaming", images: ["https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=800"], stock: 54, featured: true, bestSeller: true, rating: 4.8, reviewCount: 3912, specs: { display: "7-inch OLED", storage: "64GB", modes: "TV/Handheld" } },
  { name: "Meta Quest 3 128GB", slug: "meta-quest-3-128gb", description: "Mixed reality headset with sharp pancake lenses, inside-out tracking, and standalone VR gaming.", price: 499, compareAt: 549, category: "gaming", images: ["https://images.unsplash.com/photo-1622979135225-d2fe269b7c20?w=800"], stock: 35, featured: true, bestSeller: false, rating: 4.4, reviewCount: 1567, specs: { resolution: "2064x2208", storage: "128GB", tracking: "Inside-out" } },
  { name: "Logitech MX Master 3S", slug: "logitech-mx-master-3s", description: "Productivity mouse with quiet clicks, fast scrolling, ergonomic shape, and multi-device pairing.", price: 99, compareAt: 119, category: "accessories", images: ["https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800"], stock: 150, featured: false, bestSeller: true, rating: 4.6, reviewCount: 8934, specs: { dpi: "8000", battery: "70 days", connectivity: "Bluetooth/USB" } },
  { name: "Anker 737 Power Bank", slug: "anker-737-power-bank", description: "High-capacity 24000mAh power bank with up to 140W output for laptops, tablets, and phones.", price: 149, compareAt: 179, category: "accessories", images: ["https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800"], stock: 200, featured: false, bestSeller: false, rating: 4.5, reviewCount: 2341, specs: { capacity: "24000mAh", output: "140W", ports: "3" } },
  { name: "Belkin 3-in-1 MagSafe Charger", slug: "belkin-3-in-1-magsafe-charger", description: "Desk charging stand for iPhone, Apple Watch, and AirPods with fast magnetic alignment.", price: 149, compareAt: 169, category: "accessories", images: ["https://images.unsplash.com/photo-1616410011236-7a42121dd981?w=800"], stock: 73, featured: false, bestSeller: true, rating: 4.5, reviewCount: 1216, specs: { charging: "MagSafe", devices: "3", output: "15W" } },
  { name: "SanDisk Extreme Portable SSD 1TB", slug: "sandisk-extreme-portable-ssd-1tb", description: "Compact external SSD with fast transfers, USB-C support, and rugged water-resistant design.", price: 119, compareAt: 149, category: "accessories", images: ["https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800"], stock: 91, featured: false, bestSeller: false, rating: 4.6, reviewCount: 1750, specs: { capacity: "1TB", speed: "Up to 1050MB/s", connection: "USB-C" } },
];

const oldSampleProductSlugs = [
  "iphone-16-pro",
  "macbook-pro-14",
  "airpods-pro-2",
  "samsung-galaxy-s25",
  "dell-xps-15",
  "playstation-5-pro",
  "meta-quest-3",
];

async function main() {
  console.log("Seeding database...");

  // Default logins are no longer created with known passwords. Visitors use the
  // demo buttons on /login. To create a real admin, set SEED_ADMIN_EMAIL and
  // SEED_ADMIN_PASSWORD before running the seed.
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPasswordRaw = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPasswordRaw) {
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: "ADMIN" },
      create: {
        email: adminEmail,
        password: await bcrypt.hash(adminPasswordRaw, 12),
        name: "Store Admin",
        role: "ADMIN",
      },
    });
  }

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  const categoryMap = Object.fromEntries(
    (await prisma.category.findMany()).map((c) => [c.slug, c.id])
  );

  await prisma.product.deleteMany({
    where: { slug: { in: oldSampleProductSlugs } },
  });

  for (const product of products) {
    const { category, specs, ...data } = product;
    await prisma.product.upsert({
      where: { slug: data.slug },
      update: {
        ...data,
        images: data.images,
        specs: specs || undefined,
        categoryId: categoryMap[category],
      },
      create: {
        ...data,
        images: data.images,
        specs: specs || undefined,
        categoryId: categoryMap[category],
      },
    });
  }

  console.log("Seed completed!");
}

const onlyIfEmpty = process.argv.includes("--if-empty");

(onlyIfEmpty
  ? prisma.product.count().then((count) => {
      if (count > 0) {
        console.log(`Seed skipped: ${count} products already in the database.`);
        return;
      }
      return main();
    })
  : main()
)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
