"use client";

import { Eye, Bookmark, MessageCircle, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";

export interface AnalyticsStats {
  totalViews: number;
  totalSaves: number;
  totalInquiries: number;
  totalEarnings: number;
}

function formatPrice(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

export function StatsCards({ stats }: { stats: AnalyticsStats }) {
  const { t } = useTranslation();

  const cards = [
    {
      labelKey: "analytics.totalViews" as const,
      value: stats.totalViews.toLocaleString(),
      icon: Eye,
      color: "text-blue-600",
    },
    {
      labelKey: "analytics.totalSaves" as const,
      value: stats.totalSaves.toLocaleString(),
      icon: Bookmark,
      color: "text-amber-600",
    },
    {
      labelKey: "analytics.totalInquiries" as const,
      value: stats.totalInquiries.toLocaleString(),
      icon: MessageCircle,
      color: "text-purple-600",
    },
    {
      labelKey: "analytics.totalEarnings" as const,
      value: formatPrice(stats.totalEarnings),
      icon: DollarSign,
      color: "text-green-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.labelKey}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t(card.labelKey)}
              </CardTitle>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
