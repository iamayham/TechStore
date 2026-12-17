"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Eye } from "lucide-react";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace("/login");
      else if (user.role !== "ADMIN") router.replace("/");
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      <AdminSidebar />
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        {user.demo && (
          <div className="mb-6 flex items-start gap-3 rounded-md border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <Eye className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              You&apos;re viewing the demo dashboard. It shows sample orders and customers only, and changes are switched off.
            </p>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
