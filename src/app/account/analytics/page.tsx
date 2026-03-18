"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { StatsCards, type AnalyticsStats } from "@/components/analytics/stats-cards";
import { ViewsChart, type DailyViews } from "@/components/analytics/views-chart";
import { TopIdeas, type TopIdea } from "@/components/analytics/top-ideas";

export default function AnalyticsPage() {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  const [stats, setStats] = useState<AnalyticsStats>({
    totalViews: 0,
    totalSaves: 0,
    totalInquiries: 0,
    totalEarnings: 0,
  });
  const [dailyViews, setDailyViews] = useState<DailyViews[]>([]);
  const [topIdeas, setTopIdeas] = useState<TopIdea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;

    async function fetchAnalytics() {
      const supabase = createClient();
      const userId = session!.user.id;

      // Fetch seller's ideas
      const { data: ideas } = await supabase
        .from("ideas")
        .select("id, title, title_ta")
        .eq("seller_id", userId);

      if (!ideas || ideas.length === 0) {
        setLoading(false);
        return;
      }

      const ideaIds = ideas.map((i) => i.id);

      // Fetch all analytics for seller's ideas
      const { data: analytics } = await supabase
        .from("idea_analytics")
        .select("idea_id, views, saves, inquiries, date")
        .in("idea_id", ideaIds);


      // Fetch earnings from transactions
      const { data: transactions } = await supabase
        .from("transactions")
        .select("amount_paise, seller_amount_paise, status")
        .eq("seller_id", userId)
        .eq("status", "captured");

      // Compute summary stats
      let totalViews = 0;
      let totalSaves = 0;
      let totalInquiries = 0;

      if (analytics) {
        for (const row of analytics) {
          totalViews += row.views;
          totalSaves += row.saves;
          totalInquiries += row.inquiries;
        }
      }

      let totalEarnings = 0;
      if (transactions) {
        for (const txn of transactions) {
          totalEarnings += (txn.seller_amount_paise as number) || (txn.amount_paise as number);
        }
      }

      setStats({ totalViews, totalSaves, totalInquiries, totalEarnings });

      // Compute daily views for last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const dailyMap = new Map<string, number>();
      if (analytics) {
        for (const row of analytics) {
          const d = new Date(row.date);
          if (d >= thirtyDaysAgo) {
            const key = row.date;
            dailyMap.set(key, (dailyMap.get(key) ?? 0) + row.views);
          }
        }
      }

      const dailyArr: DailyViews[] = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        dailyArr.push({ date: key, views: dailyMap.get(key) ?? 0 });
      }
      setDailyViews(dailyArr);

      // Compute top ideas by views
      const ideaMap = new Map<string, { views: number; saves: number; inquiries: number }>();
      if (analytics) {
        for (const row of analytics) {
          const prev = ideaMap.get(row.idea_id) ?? { views: 0, saves: 0, inquiries: 0 };
          ideaMap.set(row.idea_id, {
            views: prev.views + row.views,
            saves: prev.saves + row.saves,
            inquiries: prev.inquiries + row.inquiries,
          });
        }
      }

      const topArr: TopIdea[] = ideas
        .map((idea) => {
          const agg = ideaMap.get(idea.id) ?? { views: 0, saves: 0, inquiries: 0 };
          return {
            id: idea.id,
            title: idea.title,
            title_ta: idea.title_ta ?? undefined,
            ...agg,
          };
        })
        .sort((a, b) => b.views - a.views)
        .slice(0, 10);

      setTopIdeas(topArr);
      setLoading(false);
    }

    fetchAnalytics();
  }, [session?.user?.id]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-5 w-5" />
        <h1 className="text-2xl font-bold tracking-tight">
          {t("analytics.pageTitle")}
        </h1>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : (
        <>
          <StatsCards stats={stats} />
          <ViewsChart data={dailyViews} />
          <TopIdeas ideas={topIdeas} />
        </>
      )}
    </div>
  );
}
