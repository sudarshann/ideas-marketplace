"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DiscussionCard, DiscussionCardData } from "@/components/community";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Link from "next/link";
import { ArrowDownUp, Clock, Flame, Plus, ChevronLeft, ChevronRight } from "lucide-react";

const CATEGORIES = ["all", "general", "feedback", "collaboration", "question"];

interface Props {
  discussions: DiscussionCardData[];
  category: string;
  sort: string;
  page: number;
  totalCount: number;
  perPage: number;
}

export function CommunityContent({ discussions, category, sort, page, totalCount, perPage }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const totalPages = Math.ceil(totalCount / perPage);

  function updateParams(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set(key, value);
    if (key !== "page") params.delete("page");
    router.push(`/community?${params.toString()}`);
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">{t("community.title")}</h1>
        <Link href="/account/community/new">
          <Button className="cursor-pointer gap-2"><Plus className="size-5" />{t("community.newDiscussion")}</Button>
        </Link>
      </div>

      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">

          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={category === cat ? "default" : "outline"}
              size="sm"
              className="cursor-pointer"
              onClick={() => updateParams("category", cat)}
            >
              {t(`community.${cat}` as TranslationKey)}
            </Button>
          ))}
        </div>

        <div className="flex items-center rounded-lg border bg-muted/50 p-0.5">
          <button
            onClick={() => updateParams("sort", "recent")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              sort === "recent"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock className="size-3.5" />
            {t("community.recent")}
          </button>
          <button
            onClick={() => updateParams("sort", "popular")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              sort === "popular"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Flame className="size-3.5" />
            {t("community.popular")}
          </button>
        </div>
      </div>

      {discussions.length === 0 ? (
        <p className="text-center text-lg text-muted-foreground py-16">{t("community.empty")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {discussions.map((d) => (
            <DiscussionCard key={d.id} discussion={d} />
          ))}
        </div>
      )}


      {totalPages > 1 && (
        <div className="mt-12 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => updateParams("page", String(page - 1))}
              className="cursor-pointer"
            >
              <ChevronLeft className="size-5" />{t("common.previous")}
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce<(number | string)[]>((acc, p, i, arr) => {
                if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                typeof p === "string" ? (
                  <span key={`ellipsis-${i}`} className="px-1 text-muted-foreground">
                    {p}
                  </span>
                ) : (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "outline"}
                    onClick={() => updateParams("page", String(p))}
                    className="cursor-pointer min-w-[2.5rem]"
                  >
                    {p}
                  </Button>
                )
              )}

            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => updateParams("page", String(page + 1))}
              className="cursor-pointer"
            >
              {t("common.next")}<ChevronRight className="size-5" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} &middot; {totalCount} discussions
          </p>
        </div>
      )}
    </div>
  );
}
