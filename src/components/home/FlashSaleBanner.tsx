"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Zap } from "lucide-react";

function getTimeLeft() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, end.getTime() - now.getTime());

  return {
    hours: Math.floor(diff / 1000 / 60 / 60),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function FlashSaleBanner() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [mounted, setMounted] = useState(false);
  const parts = useMemo(
    () => [
      { label: "HRS", value: timeLeft.hours },
      { label: "MIN", value: timeLeft.minutes },
      { label: "SEC", value: timeLeft.seconds },
    ],
    [timeLeft]
  );

  useEffect(() => {
    setMounted(true);
    setTimeLeft(getTimeLeft());
    const interval = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-slate-950 px-5 py-4 text-white shadow-2xl shadow-brand-500/10 sm:px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.35),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(249,115,22,0.35),transparent_32%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
              <Zap className="h-5 w-5 text-brand-300" />
            </span>
            <div>
              <p className="text-sm font-semibold">Flash Sale Weekend</p>
              <p className="text-xs text-white/60">Save on best sellers before the timer ends.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-white/70">
              <Clock className="h-4 w-4" />
              Ends in
            </div>
            <div className="flex gap-2">
              {parts.map((part) => (
                <div key={part.label} className="min-w-14 rounded-2xl bg-white/10 px-3 py-2 text-center">
                  <p className="font-bold tabular-nums">
                    {mounted ? String(part.value).padStart(2, "0") : "--"}
                  </p>
                  <p className="text-[10px] text-white/50">{part.label}</p>
                </div>
              ))}
            </div>
            <Link
              href="/products?bestSeller=true"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:scale-105"
            >
              Shop deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
