"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { Sidebar } from "@/components/layout/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-[calc(100svh-4.5rem)] flex-1">
        <Sidebar />
        <div className="flex-1 overflow-auto p-8">{children}</div>
      </div>
    </AuthGuard>
  );
}
