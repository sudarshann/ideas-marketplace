"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrustBadge } from "@/components/trust/trust-badge";
import { VerificationForm } from "@/components/trust/verification-form";
import { ShieldCheck, Clock, XCircle } from "lucide-react";
import type { TrustVerification } from "@/types";

const statusConfig = {
  pending: {
    icon: Clock,
    variant: "secondary" as const,
    labelKey: "trust.statusPending",
  },
  verified: {
    icon: ShieldCheck,
    variant: "default" as const,
    labelKey: "trust.statusVerified",
  },
  rejected: {
    icon: XCircle,
    variant: "destructive" as const,
    labelKey: "trust.statusRejected",
  },
};

export default function VerificationPage() {
  const { profile } = useAuthStore();
  const { t } = useTranslation();
  const [verifications, setVerifications] = useState<TrustVerification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVerifications = useCallback(async () => {
    if (!profile) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("trust_verifications")
      .select("*")
      .eq("profile_id", profile.id)
      .order("verification_type");
    setVerifications(data ?? []);
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    fetchVerifications();
  }, [fetchVerifications]);


  if (!profile) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  const typeLabels: Record<string, string> = {
    identity: t("trust.identity"),
    business: t("trust.business"),
    financial: t("trust.financial"),
  };

  // Types that already have a pending or verified request
  const existingTypes = new Set(
    verifications
      .filter((v) => v.status !== "rejected")
      .map((v) => v.verification_type)
  );

  const canRequestMore = existingTypes.size < 3;

  return (
    <div className="max-w-lg space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">{t("trust.pageTitle")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("trust.pageSubtitle")}
        </p>
      </div>

      {/* Current trust level */}
      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div className="space-y-1">
            <p className="text-sm font-medium">{t("trust.currentLevel")}</p>
            <p className="text-xs text-muted-foreground">
              {t("seller.trustScore")}: {profile.trust_score}/100
            </p>
          </div>
          <TrustBadge score={profile.trust_score} showScore />
        </CardContent>
      </Card>

      {/* Existing verifications */}
      {loading ? (
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : verifications.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-sm font-medium">{t("trust.yourVerifications")}</h2>
          {verifications.map((v) => {
            const cfg = statusConfig[v.status];
            const Icon = cfg.icon;
            return (
              <Card key={v.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium">
                        {typeLabels[v.verification_type]}
                      </p>
                      {v.verified_at && (
                        <p className="text-xs text-muted-foreground">
                          {new Date(v.verified_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={cfg.variant}>{t(cfg.labelKey as any)}</Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t("trust.noVerifications")}
        </p>
      )}

      {/* New verification request form */}
      {canRequestMore && (
        <VerificationForm
          profileId={profile.id}
          onSuccess={fetchVerifications}
        />
      )}
    </div>
  );
}
