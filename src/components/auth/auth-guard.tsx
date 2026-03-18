"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { Loader2 } from "lucide-react";
import type { Role } from "@/types";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
  fallback?: React.ReactNode;
}

function DefaultLoading() {
  return (
    <div className="flex flex-1 items-center justify-center py-20">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}

export function AuthGuard({ children, allowedRoles, fallback }: AuthGuardProps) {
  const router = useRouter();
  const { session, profile, isLoading } = useAuthStore();
  const [timedOut, setTimedOut] = useState(false);

  // Safety: if loading takes more than 5s, stop waiting
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setTimedOut(true), 5000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  useEffect(() => {
    if (isLoading && !timedOut) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
      router.replace("/");
    }
  }, [session, profile, isLoading, timedOut, allowedRoles, router]);

  if (isLoading && !timedOut) {
    return fallback ?? <DefaultLoading />;
  }

  if (!session) {
    return fallback ?? <DefaultLoading />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return fallback ?? null;
  }

  // Render as a flex-1 div so it participates in the parent flex layout
  return <div className="flex flex-1 flex-col">{children}</div>;
}
