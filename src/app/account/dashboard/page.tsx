"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Lightbulb,
  ShoppingBag,
  BarChart3,
  ClipboardList,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";

interface DashboardStats {
  purchases: number;
  ideas: number;
  plans: number;
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const profile = useAuthStore((s) => s.profile);
  const [stats, setStats] = useState<DashboardStats>({
    purchases: 0,
    ideas: 0,
    plans: 0,
  });

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [purchasesRes, ideasRes, plansRes] = await Promise.all([
        supabase
          .from("purchases")
          .select("id", { count: "exact", head: true })
          .eq("buyer_id", user.id),
        supabase
          .from("ideas")
          .select("id", { count: "exact", head: true })
          .eq("seller_id", user.id),
        supabase
          .from("execution_plans")
          .select("id", { count: "exact", head: true })
          .eq("owner_id", user.id),
      ]);


      setStats({
        purchases: purchasesRes.count ?? 0,
        ideas: ideasRes.count ?? 0,
        plans: plansRes.count ?? 0,
      });
    }

    load();
  }, []);

  const greeting = profile?.full_name
    ? `Welcome back, ${profile.full_name.split(" ")[0]}`
    : "Welcome back";

  const cards = [
    {
      title: t("nav.purchases"),
      value: stats.purchases,
      icon: ShoppingBag,
      href: "/account/purchases",
    },
    {
      title: t("nav.myIdeas"),
      value: stats.ideas,
      icon: Lightbulb,
      href: "/account/my-ideas",
      roles: ["seller"] as const,
    },
    {
      title: t("nav.execution"),
      value: stats.plans,
      icon: ClipboardList,
      href: "/account/execution",
    },
  ];

  const visibleCards = cards.filter(
    (c) => !("roles" in c) || !c.roles || (profile?.role && c.roles.includes(profile.role as "seller"))
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{greeting}</h1>
        <p className="text-base text-muted-foreground">
          Here&apos;s an overview of your activity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.href} href={card.href}>
              <Card className="cursor-pointer transition-shadow hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base font-medium text-muted-foreground">
                    {card.title}
                  </CardTitle>
                  <Icon className="size-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{card.value}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/marketplace">
          <Button variant="outline" className="cursor-pointer gap-2">
            <BarChart3 className="size-5" />
            {t("nav.marketplace")}
          </Button>
        </Link>
        <Link href="/account/purchases">
          <Button variant="outline" className="cursor-pointer gap-2">
            <ShoppingBag className="size-5" />
            {t("nav.purchases")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
