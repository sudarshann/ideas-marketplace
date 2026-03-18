"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import { ClassificationBadge } from "./classification-badge";
import { Eye, ShoppingCart, Lightbulb } from "lucide-react";
import type { IdeaCardData } from "./idea-card";

function formatPrice(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

export function IdeaListItem({ idea }: { idea: IdeaCardData }) {
  const { t, language } = useTranslation();
  const displayTitle =
    language === "ta" && idea.title_ta ? idea.title_ta : idea.title;
  const firstImage = idea.media_urls?.[0];

  return (
    <Link
      href={`/marketplace/${idea.id}`}
      className="group flex cursor-pointer items-center gap-5 rounded-xl border bg-card p-4 transition-all duration-200 hover:shadow-md hover:border-primary/20"
    >
      {/* Thumbnail */}
      <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">
        {firstImage ? (
          <Image src={firstImage} alt={displayTitle} fill className="object-cover" sizes="96px" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10">
            <Lightbulb className="size-5 text-primary/40" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h3 className="font-semibold truncate transition-colors group-hover:text-primary">
            {displayTitle}
          </h3>
          <ClassificationBadge classification={idea.classification} />
        </div>
        <p className="text-base text-muted-foreground line-clamp-1">{idea.snippet}</p>
        <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
          {idea.seller && (
            <span>{t("ideaCard.by")} {idea.seller.full_name}</span>
          )}
          {idea.view_count != null && (
            <span className="flex items-center gap-0.5"><Eye className="size-3.5" />{idea.view_count}</span>
          )}
          {idea.purchase_count != null && (
            <span className="flex items-center gap-0.5"><ShoppingCart className="size-3.5" />{idea.purchase_count}</span>
          )}
        </div>
      </div>

      {/* Price */}
      <div className="shrink-0 text-right">
        <p className="text-lg font-bold">{formatPrice(idea.price_paise)}</p>
      </div>
    </Link>
  );
}
