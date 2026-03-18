"use client";

import { useTranslation } from "@/hooks/use-translation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SubscriptionTier } from "@/app/account/enterprise/actions";

const TIER_ORDER: SubscriptionTier[] = ["basic", "pro", "enterprise"];

interface TierFeatures {
  ideas: string;
  analytics: string;
  support: string;
  bulk: boolean;
  api: boolean;
}

function getTierFeatures(tier: SubscriptionTier, t: (k: any) => string): TierFeatures {
  const features: Record<SubscriptionTier, TierFeatures> = {
    basic: {
      ideas: t("enterprise.tier.basic.ideas"),
      analytics: t("enterprise.tier.basic.analytics"),
      support: t("enterprise.tier.basic.support"),
      bulk: false,
      api: false,
    },
    pro: {
      ideas: t("enterprise.tier.pro.ideas"),
      analytics: t("enterprise.tier.pro.analytics"),
      support: t("enterprise.tier.pro.support"),
      bulk: true,
      api: false,
    },
    enterprise: {
      ideas: t("enterprise.tier.enterprise.ideas"),
      analytics: t("enterprise.tier.enterprise.analytics"),
      support: t("enterprise.tier.enterprise.support"),
      bulk: true,
      api: true,
    },
  };
  return features[tier];
}

const TIER_VARIANT: Record<SubscriptionTier, "secondary" | "default" | "destructive"> = {
  basic: "secondary",
  pro: "default",
  enterprise: "destructive",
};

interface SubscriptionTierProps {
  currentTier: SubscriptionTier;
}

export function SubscriptionTierDisplay({ currentTier }: SubscriptionTierProps) {
  const { t } = useTranslation();
  const currentIndex = TIER_ORDER.indexOf(currentTier);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{t("enterprise.subscription")}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {TIER_ORDER.map((tier, idx) => {
          const features = getTierFeatures(tier, t);
          const isCurrent = tier === currentTier;
          const isUpgrade = idx > currentIndex;

          return (
            <Card
              key={tier}
              className={isCurrent ? "border-primary ring-2 ring-primary/20" : ""}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg capitalize">
                    {t(`enterprise.tier.${tier}.name` as any)}
                  </CardTitle>
                  {isCurrent && (
                    <Badge variant={TIER_VARIANT[tier]}>
                      {t("enterprise.currentTier")}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-sm">
                <FeatureRow label={t("enterprise.ideas")} value={features.ideas} />
                <FeatureRow label={t("enterprise.analyticsLabel")} value={features.analytics} />
                <FeatureRow label={t("enterprise.supportLabel")} value={features.support} />
                <FeatureRow
                  label={t("enterprise.bulkUpload")}
                  value={features.bulk ? "✓" : "—"}
                />
                <FeatureRow
                  label={t("enterprise.apiAccess")}
                  value={features.api ? "✓" : "—"}
                />
                {isUpgrade && (
                  <Button variant="outline" size="sm" className="mt-2 cursor-pointer">
                    {t("enterprise.upgradeTo")} {t(`enterprise.tier.${tier}.name` as any)}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function FeatureRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
