"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheck } from "lucide-react";
import { VerificationReview } from "@/components/admin/verification-review";
import type { VerificationWithProfile } from "./actions";
import type { VerificationStatus } from "@/types";

type FilterTab = "pending" | "verified" | "rejected" | "all";

export default function AdminVerificationsPage() {
  const { t } = useTranslation();
  const { profile } = useAuthStore();
  const [verifications, setVerifications] = useState<VerificationWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<FilterTab>("pending");

  const fetchData = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    let query = supabase
      .from("trust_verifications")
      .select(
        "id, profile_id, verification_type, status, verified_at, verifier_notes, created_at, profiles(full_name, avatar_url, trust_score)"
      )
      .order("created_at", { ascending: false });

    if (tab !== "all") {
      query = query.eq("status", tab);
    }

    const { data } = await query;
    setVerifications((data ?? []) as unknown as VerificationWithProfile[]);
    setLoading(false);
  }, [tab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);


  // Guard: only admin can access
  if (profile && profile.role !== "admin") {
    return (
      <p className="text-sm text-muted-foreground">{t("admin.forbidden")}</p>
    );
  }

  const pendingCount = verifications.filter((v) => v.status === "pending").length;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-muted-foreground" aria-hidden="true" />
          <h1 className="text-xl font-semibold">{t("admin.verificationsTitle")}</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {t("admin.verificationsSubtitle")}
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as FilterTab)}>
        <TabsList>
          <TabsTrigger value="pending" className="cursor-pointer">
            {t("trust.statusPending")}
            {tab !== "pending" && pendingCount > 0 && (
              <span className="ml-1.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="verified" className="cursor-pointer">
            {t("trust.statusVerified")}
          </TabsTrigger>
          <TabsTrigger value="rejected" className="cursor-pointer">
            {t("trust.statusRejected")}
          </TabsTrigger>
          <TabsTrigger value="all" className="cursor-pointer">
            {t("admin.allRequests")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : verifications.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("admin.noVerifications")}</p>
      ) : (
        <div className="space-y-3">
          {verifications.map((v) => (
            <VerificationReview
              key={v.id}
              verification={v}
              onUpdated={fetchData}
            />
          ))}
        </div>
      )}
    </div>
  );
}
