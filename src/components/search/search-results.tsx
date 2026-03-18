"use client";

import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClassificationBadge } from "@/components/ideas/classification-badge";
import type { Classification } from "@/types";
import { SearchX } from "lucide-react";

export interface SearchResultItem {
  id: string;
  title: string;
  title_ta?: string;
  description: string;
  description_ta?: string;
  classification: string;
  category: string;
  price_paise: number;
  currency: string;
  similarity: number;
  seller_id: string;
  created_at: string;
}

interface SearchResultsProps {
  results: SearchResultItem[];
  isLoading?: boolean;
  query?: string;
}

function formatPrice(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function relevancePercent(similarity: number): number {
  return Math.round(similarity * 100);
}

function relevanceColor(similarity: number): string {
  if (similarity >= 0.8) return "bg-green-100 text-green-800";
  if (similarity >= 0.6) return "bg-yellow-100 text-yellow-800";
  return "bg-gray-100 text-gray-800";
}

export function SearchResults({ results, isLoading, query }: SearchResultsProps) {
  const { t, language } = useTranslation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          <span>{t("search.searching")}</span>
        </div>
      </div>
    );
  }

  if (results.length === 0 && query) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <SearchX className="size-10 text-muted-foreground" />
        <p className="text-lg font-medium">{t("search.noResults")}</p>
        <p className="text-sm text-muted-foreground">{t("search.tryDifferent")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((result) => {
        const displayTitle =
          language === "ta" && result.title_ta ? result.title_ta : result.title;
        const displayDesc =
          language === "ta" && result.description_ta
            ? result.description_ta
            : result.description;

        return (
          <Link key={result.id} href={`/marketplace/${result.id}`} className="block">
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{displayTitle}</CardTitle>
                  <Badge className={relevanceColor(result.similarity)} variant="secondary">
                    {t("search.relevance")}: {relevancePercent(result.similarity)}%
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <ClassificationBadge
                    classification={result.classification as Classification}
                  />
                  {result.category && (
                    <Badge variant="outline">{result.category}</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {displayDesc}
                </p>
              </CardContent>
              <CardFooter>
                <span className="text-sm font-bold">
                  {formatPrice(result.price_paise)}
                </span>
              </CardFooter>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
