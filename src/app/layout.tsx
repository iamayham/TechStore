import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers/Providers";
import { AuthProvider } from "@/components/providers/AuthProvider";
import StoreChrome from "@/components/layout/StoreChrome";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "TechStore - Premium Tech Products & Gadgets",
    template: "%s | TechStore",
  },
  description:
    "Shop the latest tech products and gadgets at TechStore. A demo electronics store: smartphones, laptops, audio, wearables and more. Orders are for testing only.",
  keywords: ["tech", "electronics", "gadgets", "smartphones", "laptops", "ecommerce"],
  openGraph: {
    title: "TechStore - Premium Tech Products & Gadgets",
    description: "Your premium destination for the latest tech products.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} ${inter.variable} antialiased`}
        suppressHydrationWarning
      >
        <Providers>
          <AuthProvider>
            <StoreChrome>{children}</StoreChrome>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
