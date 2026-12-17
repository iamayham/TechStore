/** Replace known seed placeholders at display time, never by changing product records. */
const verified: Record<string, string> = {
  "iphone-16-pro-256gb": "/images/products/iphone-16-pro.webp",
  "samsung-galaxy-s25-ultra-256gb": "/images/products/galaxy-s25-ultra.jpg",
  "apple-watch-ultra-2": "/images/products/apple-watch-ultra-2.jpg",
  "nintendo-switch-oled": "/images/products/switch-oled.jpg",
};

const legacy = new Set([
  "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800",
  "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800",
  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800",
  "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
  "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800",
  "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800",
  "https://images.unsplash.com/photo-1576243345690-4e4b79b63288?w=800",
  "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=800",
  "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800",
  "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800",
  "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800",
  "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800",
  "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800",
  "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800",
  "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800",
  "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800",
  "https://images.unsplash.com/photo-1616410011236-7a42121dd981?w=800",
  "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800",
  "https://images.unsplash.com/photo-1622979135225-d2fe269b7c20?w=800",
]);
const unavailable = "/images/product-photo-unavailable.svg";

/** Drawn catalog art for products that have no licensed photo yet. */
const art = new Set([
  "google-pixel-9-pro-128gb", "macbook-pro-14-inch-m4-pro", "macbook-air-13-inch-m3", "dell-xps-15-oled",
  "lenovo-legion-5-pro", "airpods-pro-2-usb-c", "sony-wh-1000xm5", "bose-quietcomfort-ultra",
  "jbl-charge-5-portable-speaker", "samsung-galaxy-watch-7", "fitbit-charge-6", "playstation-5-slim-console",
  "meta-quest-3-128gb", "logitech-mx-master-3s", "anker-737-power-bank", "belkin-3-in-1-magsafe-charger",
  "sandisk-extreme-portable-ssd-1tb",
]);

/** True for a real product photograph, false for drawn art or the placeholder. */
export function isRealProductPhoto(src: string): boolean {
  return src !== unavailable && !src.startsWith("/images/products/art/");
}

export function isVerifiedProductPhoto(src: string): boolean {
  return src !== unavailable;
}

export function productPhoto(slug: string, src?: string): string {
  if (src && !legacy.has(src)) return src;
  if (Object.hasOwn(verified, slug)) return verified[slug];
  return art.has(slug) ? `/images/products/art/${slug}.svg` : unavailable;
}

export function productGallery(slug: string, images: string[]): string[] {
  const items = images.map((src) => productPhoto(slug, src)).filter(isVerifiedProductPhoto);
  return Array.from(new Set(items.length ? items : [productPhoto(slug)]));
}
