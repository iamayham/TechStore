"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { api } from "@/lib/api";

interface ResetPasswordFormProps {
  token: string;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (!token) {
      toast.error("Reset link is missing or invalid");
    }
  }, [token]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!token) {
      toast.error("Reset link is missing or invalid");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const response = await api<{ user: { role: "USER" | "ADMIN" } }>("/api/auth/password/reset", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });

      toast.success("Password updated");
      router.replace(response.user.role === "ADMIN" ? "/admin" : "/profile");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not reset password");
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
            <h2 className="mt-8 text-3xl font-bold">Create a new password</h2>
            <p className="mt-3 max-w-sm leading-7 text-white/70">
              Pick a password you have not used before to keep your account secure.
            </p>
          </div>
          <div className="relative flex items-center gap-3 rounded-3xl bg-white/10 p-4 backdrop-blur">
            <Lock className="h-6 w-6 text-brand-300" />
            <p className="text-sm text-white/70">The reset token is verified on the server before your password changes.</p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <Link href="/login" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-500">
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </Link>

          <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Reset password</h1>
          <p className="mb-6 text-sm text-slate-500">Enter your new password below.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="New Password" id="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
            <Input label="Confirm Password" id="confirm-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={6} />
            <Button type="submit" className="w-full" size="lg" loading={loading} disabled={!token}>
              Update password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}