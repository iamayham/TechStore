"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, MailCheck, ShieldCheck, ShoppingBag, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

type Tab = "login" | "register";
type OtpPurpose = "LOGIN" | "REGISTER";

interface OtpState {
  email: string;
  purpose: OtpPurpose;
  expiresIn: number;
  resendCooldown: number;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function LoginPage() {
  const { login, register, verifyOtp, startDemo, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("login");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<"shopper" | "admin" | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [otpState, setOtpState] = useState<OtpState | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [code, setCode] = useState(Array(6).fill(""));
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!authLoading && user) router.replace(user.role === "ADMIN" ? "/admin" : "/profile");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!otpState) return;
    setCooldown(otpState.resendCooldown);
    const timer = window.setInterval(() => {
      setCooldown((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpState]);

  useEffect(() => {
    if (otpState) inputsRef.current[0]?.focus();
  }, [otpState]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const startOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!isValidEmail(email)) {
      toast.error("Enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const response =
        tab === "login"
          ? await login(email, form.password)
          : await register(form.name, email, form.password);

      setOtpState({
        email: response.email,
        purpose: tab === "login" ? "LOGIN" : "REGISTER",
        expiresIn: response.expiresIn,
        resendCooldown: response.resendCooldown,
      });
      setCode(Array(6).fill(""));
      toast.success("Verification code sent");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const tryDemo = async (role: "shopper" | "admin") => {
    setDemoLoading(role);
    try {
      const demoUser = await startDemo(role);
      toast.success(role === "admin" ? "Welcome to the demo dashboard" : "Welcome, demo shopper");
      router.replace(demoUser.role === "ADMIN" ? "/admin" : "/products");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Demo is unavailable right now");
    } finally {
      setDemoLoading(null);
    }
  };

  const updateCode = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    if (digit && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 0) return;
    event.preventDefault();
    setCode(pasted.padEnd(6, " ").split("").map((char) => (/\d/.test(char) ? char : "")));
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  };

  const submitOtp = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!otpState) return;
    const otp = code.join("");
    if (otp.length !== 6) {
      toast.error("Enter the 6-digit code");
      return;
    }

    setVerifying(true);
    try {
      const verifiedUser = await verifyOtp(otpState.email, otp, otpState.purpose);
      toast.success("Email verified");
      router.replace(verifiedUser.role === "ADMIN" ? "/admin" : "/profile");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid or expired code");
    } finally {
      setVerifying(false);
    }
  };

  const resendOtp = async () => {
    if (!otpState || cooldown > 0) return;
    setResending(true);
    try {
      const response = await api<{ expiresIn: number; resendCooldown: number }>("/api/auth/otp/resend", {
        method: "POST",
        body: JSON.stringify({ email: otpState.email, purpose: otpState.purpose }),
      });
      setOtpState({ ...otpState, ...response });
      setCode(Array(6).fill(""));
      toast.success("New code sent");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not resend code");
    } finally {
      setResending(false);
    }
  };

  if (authLoading || user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-70" />
      <div className="pointer-events-none absolute left-1/2 top-20 h-64 w-64 -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl premium-surface lg:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.35),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(249,115,22,0.35),transparent_32%)]" />
          <div className="relative">
            <Image src="/logo.png" alt="TechStore" width={128} height={128} className="rounded-3xl shadow-2xl shadow-brand-500/20" />
            <h2 className="mt-8 text-3xl font-bold">Secure access for premium shopping</h2>
            <p className="mt-3 max-w-sm leading-7 text-white/70">
              Every signup and login is protected with a time-limited email verification code.
            </p>
          </div>
          <div className="relative flex items-center gap-3 rounded-3xl bg-white/10 p-4 backdrop-blur">
            <ShieldCheck className="h-6 w-6 text-brand-300" />
            <p className="text-sm text-white/70">Secure sign-in and account recovery are built in.</p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <AnimatePresence mode="wait">
            {!otpState ? (
              <motion.div
                key="credentials"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <div className="mb-6 flex justify-center lg:hidden">
                  <Image src="/logo.png" alt="TechStore" width={96} height={96} className="rounded-2xl shadow-lg" />
                </div>
                <div className="mb-8 flex rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
                  {(["login", "register"] as Tab[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t)}
                      className={cn(
                        "flex-1 rounded-xl py-2.5 text-sm font-semibold capitalize transition-all",
                        tab === t ? "gradient-bg text-white shadow" : "text-slate-600 dark:text-slate-400"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {tab === "login" ? "Sign in securely" : "Create your account"}
                </h1>
                <p className="mb-6 text-sm text-slate-500">
                  {tab === "login"
                    ? "We will send a one-time code after your password is confirmed."
                    : "Create your account, then verify your email with a one-time code."}
                </p>

                <form onSubmit={startOtp} className="space-y-4">
                  {tab === "register" && (
                    <Input label="Full Name" id="name" name="name" value={form.name} onChange={handleChange} required />
                  )}
                  <Input label="Email" id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
                  <div className="space-y-2">
                    <Input label="Password" id="password" name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
                    {tab === "login" && (
                      <div className="text-right">
                        <Link href="/forgot-password" className="text-sm font-semibold text-brand-500 hover:underline">
                          Forgot password?
                        </Link>
                      </div>
                    )}
                  </div>
                  <Button type="submit" className="w-full" size="lg" loading={loading}>
                    {tab === "login" ? "Send Login Code" : "Create & Verify"}
                  </Button>
                </form>

                <div className="mt-8">
                  <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                    Just looking around?
                    <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Button type="button" variant="secondary" onClick={() => tryDemo("shopper")} loading={demoLoading === "shopper"} disabled={demoLoading !== null}>
                      <ShoppingBag className="h-4 w-4" />
                      Try as shopper
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => tryDemo("admin")} loading={demoLoading === "admin"} disabled={demoLoading !== null}>
                      <LayoutDashboard className="h-4 w-4" />
                      Try as admin
                    </Button>
                  </div>
                  <p className="mt-3 text-center text-xs text-slate-500">
                    No email needed. Demo accounts use sample data only.
                  </p>
                </div>

                <p className="mt-6 text-center text-sm text-slate-500">
                  <Link href="/" className="text-brand-500 hover:underline">
                    Continue as guest
                  </Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="otp"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <button
                  type="button"
                  onClick={() => setOtpState(null)}
                  className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-500"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl gradient-bg shadow-lg shadow-brand-500/25">
                  <MailCheck className="h-7 w-7 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Check your email</h1>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Enter the 6-digit code sent to <span className="font-semibold text-slate-700 dark:text-slate-200">{otpState.email}</span>.
                  It expires in 5 minutes.
                </p>

                <form onSubmit={submitOtp} className="mt-8 space-y-6">
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {code.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => {
                          inputsRef.current[index] = element;
                        }}
                        value={digit}
                        onChange={(event) => updateCode(index, event.target.value)}
                        onPaste={handlePaste}
                        onKeyDown={(event) => {
                          if (event.key === "Backspace" && !code[index] && index > 0) {
                            inputsRef.current[index - 1]?.focus();
                          }
                        }}
                        inputMode="numeric"
                        maxLength={1}
                        className="h-12 rounded-2xl border border-slate-200 bg-white text-center text-xl font-bold shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-slate-700 dark:bg-slate-900 sm:h-14"
                      />
                    ))}
                  </div>

                  <Button type="submit" className="w-full" size="lg" loading={verifying}>
                    Verify & Continue
                  </Button>
                </form>

                <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 text-sm dark:bg-slate-900 sm:flex-row">
                  <span className="text-slate-500">Didn&apos;t receive the code?</span>
                  <button
                    type="button"
                    onClick={resendOtp}
                    disabled={cooldown > 0 || resending}
                    className="font-semibold text-brand-500 transition disabled:text-slate-400"
                  >
                    {resending ? "Sending..." : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
