"use client";

import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import { useThemeStore } from "@/store/theme";

export default function Providers({ children }: { children: React.ReactNode }) {
  const { dark, setDark } = useThemeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("techstore-theme");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const isDark = Boolean(parsed.state?.dark);
        setDark(isDark);
        document.documentElement.classList.toggle("dark", isDark);
      } catch {
        // ignore
      }
    }
  }, [setDark]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", dark);
  }, [dark, mounted]);

  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: dark ? "#1e293b" : "#fff",
            color: dark ? "#f1f5f9" : "#0f172a",
            borderRadius: "12px",
            border: dark ? "1px solid #334155" : "1px solid #e2e8f0",
          },
          success: { iconTheme: { primary: "#00b4ff", secondary: "#fff" } },
        }}
      />
    </>
  );
}
