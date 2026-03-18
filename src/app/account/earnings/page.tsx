"use client";

import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, Clock, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import {
  TransactionCard,
  type TransactionCardData,
} from "@/components/payments/transaction-card";

interface EarningsSummary {
  totalEarnings: number;
  totalSales: number;
  pendingAmount: number;
}

function formatPrice(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function computeSummary(transactions: TransactionCardData[]): EarningsSummary {
  let totalEarnings = 0;
  let totalSales = 0;
  let pendingAmount = 0;

  for (const txn of transactions) {
    if (txn.status === "captured") {
      totalEarnings += txn.amount_paise;
      totalSales++;
    } else if (txn.status === "created") {
      pendingAmount += txn.amount_paise;
    }
  }

  return { totalEarnings, totalSales, pendingAmount };
}

export default function EarningsPage() {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  const [transactions, setTransactions] = useState<TransactionCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;

    async function fetchEarnings() {
      const supabase = createClient();
      const { data } = await supabase
        .from("transactions")
        .select(
          `
          id,
          idea_id,
          amount_paise,
          seller_amount_paise,
          status,
          created_at,
          razorpay_payment_id,
          ideas:idea_id ( id, title, title_ta )
        `
        )
        .eq("seller_id", session!.user.id)
        .order("created_at", { ascending: false });

      if (data) {
        const mapped: TransactionCardData[] = data
          .map((row: Record<string, unknown>) => {
            const idea = row.ideas as Record<string, unknown> | null;
            if (!idea) return null;
            const sellerAmount = row.seller_amount_paise as number;
            return {
              id: row.id as string,
              idea_id: idea.id as string,
              idea_title: idea.title as string,
              idea_title_ta: (idea.title_ta as string) ?? undefined,
              amount_paise: sellerAmount || (row.amount_paise as number),
              status: row.status as TransactionCardData["status"],
              created_at: row.created_at as string,
              razorpay_payment_id: row.razorpay_payment_id as string | null,
            };
          })
          .filter(Boolean) as TransactionCardData[];
        setTransactions(mapped);
      }
      setLoading(false);
    }

    fetchEarnings();
  }, [session?.user?.id]);

  const summary = computeSummary(transactions);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <DollarSign className="h-5 w-5" />
        <h1 className="text-2xl font-bold tracking-tight">
          {t("earnings.pageTitle")}
        </h1>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("earnings.totalEarnings")}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {formatPrice(summary.totalEarnings)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("earnings.totalSales")}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{summary.totalSales}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("earnings.pendingAmount")}
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-600">
              {formatPrice(summary.pendingAmount)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">
          {t("earnings.transactions")}
        </h2>

        {loading ? (
          <p className="text-sm text-muted-foreground">
            {t("common.loading")}
          </p>
        ) : transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("earnings.empty")}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {transactions.map((txn) => (
              <TransactionCard key={txn.id} transaction={txn} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
