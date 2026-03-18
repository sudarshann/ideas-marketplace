"use client";

import Link from "next/link";
import { Calendar, IndianRupee } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";
import type { TransactionStatus } from "@/types";

export interface TransactionCardData {
  id: string;
  idea_id: string;
  idea_title: string;
  idea_title_ta?: string;
  amount_paise: number;
  status: TransactionStatus;
  created_at: string;
  razorpay_payment_id?: string | null;
}

interface TransactionCardProps {
  transaction: TransactionCardData;
}

const statusStyles: Record<TransactionStatus, string> = {
  created: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  captured: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  failed: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  refunded: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

function formatPrice(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function formatDate(dateStr: string, language: string): string {
  const locale = language === "ta" ? "ta-IN" : "en-IN";
  return new Date(dateStr).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function TransactionCard({ transaction }: TransactionCardProps) {
  const { t, language } = useTranslation();

  const displayTitle =
    language === "ta" && transaction.idea_title_ta
      ? transaction.idea_title_ta
      : transaction.idea_title;

  const statusKey = `purchases.status.${transaction.status}` as const;

  return (
    <Link href={`/marketplace/${transaction.idea_id}`} className="group block">
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-1 text-base group-hover:underline">
              {displayTitle}
            </CardTitle>
            <Badge
              variant="secondary"
              className={cn("shrink-0 border-0 font-medium", statusStyles[transaction.status])}
            >
              {t(statusKey)}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pb-2">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <IndianRupee className="h-3.5 w-3.5" />
              {formatPrice(transaction.amount_paise)}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(transaction.created_at, language)}
            </span>
          </div>
        </CardContent>

        {transaction.razorpay_payment_id && (
          <CardFooter className="pt-0">
            <span className="truncate text-xs text-muted-foreground">
              {t("purchases.txnId")}: {transaction.razorpay_payment_id}
            </span>
          </CardFooter>
        )}
      </Card>
    </Link>
  );
}
