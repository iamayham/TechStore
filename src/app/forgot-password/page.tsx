"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await api<{ message: string }>("/api/auth/password/forgot", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      toast.success(response.message);
      router.push("/login");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-70" />
      <div className="pointer-events-none absolute left-1/2 top-20 h-64 w-64 -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-3xl premium-surface lg:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.35),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(249,115,22,0.35),transparent_32%)]" />
          <div className="relative">
            <h2 className="mt-8 text-3xl font-bold">Recover your account securely</h2>
            <p className="mt-3 max-w-sm leading-7 text-white/70">
              We will send a secure reset link to your email so you can choose a new password.
            </p>
          </div>
          <div className="relative flex items-center gap-3 rounded-3xl bg-white/10 p-4 backdrop-blur">
            <Mail className="h-6 w-6 text-brand-300" />
            <p className="text-sm text-white/70">The reset link is one-time use and expires automatically.</p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <Link href="/login" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-500">
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </Link>

          <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Forgot your password?</h1>
          <p className="mb-6 text-sm text-slate-500">
            Enter your email address and we&apos;ll send a reset link if the account exists.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Email" id="forgot-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Send reset link
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}