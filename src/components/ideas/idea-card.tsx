"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import { ClassificationBadge } from "./classification-badge";
import { Eye, ShoppingCart, Lightbulb } from "lucide-react";
import type { Classification } from "@/types";

export interface IdeaCardData {
  id: string;
  title: string;
  title_ta?: string;
  classification: Classification;
  snippet: string;
  price_paise: number;
  media_urls?: string[];
  category?: string;
  view_count?: number;
  purchase_count?: number;
  created_at?: string;
  seller?: {
    id: string;
    full_name: string;
    avatar_url?: string | null;
  };
}

interface IdeaCardProps {
  idea: IdeaCardData;
}

function formatPrice(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

export function IdeaCard({ idea }: IdeaCardProps) {
  const { t, language } = useTranslation();
  const displayTitle =
    language === "ta" && idea.title_ta ? idea.title_ta : idea.title;
  const firstImage = idea.media_urls?.[0];

  return (
    <Link href={`/marketplace/${idea.id}`} className="group block cursor-pointer">
      <div className="h-full overflow-hidden rounded-xl border bg-card transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20">

        {/* Thumbnail */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          {firstImage ? (
            <Image
              src={firstImage}
              alt={displayTitle}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                <Lightbulb className="size-6 text-primary/40" />
              </div>
              <span className="mt-2 text-xs font-medium text-muted-foreground/60">{idea.category ?? idea.classification}</span>
            </div>
          )}
          {/* Price badge overlay */}
          <div className="absolute bottom-2.5 right-2.5 rounded-lg bg-background/90 px-2.5 py-1 text-base font-bold shadow-sm backdrop-blur-sm">
            {formatPrice(idea.price_paise)}
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug transition-colors group-hover:text-primary">
            {displayTitle}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground leading-relaxed">
            {idea.snippet}
          </p>

          {/* Meta row */}
          <div className="mt-auto flex items-center justify-between pt-3">
            <div className="flex items-center gap-1">
              {idea.seller?.avatar_url ? (
                <Image
                  src={idea.seller.avatar_url}
                  alt={idea.seller.full_name}
                  width={24}
                  height={24}
                  className="rounded-full"
                />
              ) : (
                <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-[9px] font-bold text-primary/60">{idea.seller?.full_name?.charAt(0)?.toUpperCase() ?? "?"}</span>
                </div>
              )}
              <span className="truncate text-sm text-muted-foreground max-w-[120px]">
                {idea.seller?.full_name ?? "Unknown"}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              {idea.view_count != null && (
                <span className="flex items-center gap-0.5">
                  <Eye className="size-3.5" />
                  {idea.view_count}
                </span>
              )}
              {idea.purchase_count != null && (
                <span className="flex items-center gap-0.5">
                  <ShoppingCart className="size-3.5" />
                  {idea.purchase_count}
                </span>
              )}
              <ClassificationBadge classification={idea.classification} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
