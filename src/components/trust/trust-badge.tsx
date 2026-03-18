"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";
import { Shield, ShieldCheck, Award, Crown } from "lucide-react";

export type TrustLevel = "bronze" | "silver" | "gold" | "platinum";

export function getTrustLevel(score: number): TrustLevel {
  if (score >= 76) return "platinum";
  if (score >= 51) return "gold";
  if (score >= 26) return "silver";
  return "bronze";
}

const levelConfig: Record<
  TrustLevel,
  { icon: typeof Shield; className: string; labelKey: string }
> = {
  bronze: {
    icon: Shield,
    className: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800",
    labelKey: "trust.bronze",
  },
  silver: {
    icon: ShieldCheck,
    className: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-300 dark:border-slate-700",
    labelKey: "trust.silver",
  },
  gold: {
    icon: Award,
    className: "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800",
    labelKey: "trust.gold",
  },
  platinum: {
    icon: Crown,
    className: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-400 dark:border-violet-800",
    labelKey: "trust.platinum",
  },
};

interface TrustBadgeProps {
  score: number;
  showScore?: boolean;
  className?: string;
}

export function TrustBadge({ score, showScore = false, className }: TrustBadgeProps) {
  const { t } = useTranslation();
  const level = getTrustLevel(score);
  const config = levelConfig[level];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`${config.className} gap-1 ${className ?? ""}`}
    >
      <Icon className="size-3" aria-hidden="true" />
      <span>{t(config.labelKey as any)}</span>
      {showScore && <span className="opacity-70">({score})</span>}
    </Badge>
  );
}
