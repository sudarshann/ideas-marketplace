"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/hooks/use-translation";
import { ClassificationBadge } from "./classification-badge";
import { Lightbulb } from "lucide-react";
import { SellerCard, type SellerCardData } from "./seller-card";
import { BuyButton } from "@/components/payments/buy-button";
import { PaymentStatus, type PaymentState } from "@/components/payments/payment-status";
import type { Classification } from "@/types";

export interface IdeaDetailData {
  id: string;
  title: string;
  title_ta?: string;
  description: string;
  description_ta?: string;
  snippet: string;
  classification: Classification;
  category: string;
  price_paise: number;
  currency: string;
  media_urls?: string[];
  created_at: string;
  seller: SellerCardData;
}

interface IdeaDetailProps {
  idea: IdeaDetailData;
}

function formatPrice(paise: number): string {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}


export function IdeaDetail({ idea }: IdeaDetailProps) {
  const { t, language } = useTranslation();
  const router = useRouter();
  const [activeImage, setActiveImage] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState<PaymentState | null>(null);

  const displayTitle =
    language === "ta" && idea.title_ta ? idea.title_ta : idea.title;
  const displayDescription =
    language === "ta" && idea.description_ta
      ? idea.description_ta
      : idea.description;
  const images = idea.media_urls ?? [];

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Main content — left 2 cols */}
      <div className="space-y-6 lg:col-span-2">
        {/* Image gallery */}
        {images.length > 0 ? (
          <div className="space-y-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
              <Image
                src={images[activeImage]}
                alt={displayTitle}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 66vw"
                priority
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((url, i) => (
                  <button
                    key={url}
                    onClick={() => setActiveImage(i)}
                    className={`cursor-pointer relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 ${
                      i === activeImage
                        ? "border-primary"
                        : "border-transparent"
                    }`}
                  >
                    <Image
                      src={url}
                      alt={`${displayTitle} ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10">
            <div className="flex size-20 items-center justify-center rounded-2xl bg-primary/10">
              <Lightbulb className="size-10 text-primary/40" />
            </div>
            <p className="mt-3 text-sm font-medium text-muted-foreground/60">{idea.category}</p>
          </div>
        )}

        {/* Title & badge */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <ClassificationBadge classification={idea.classification} />
            <span className="text-sm text-muted-foreground">
              {idea.category}
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{displayTitle}</h1>
          <p className="text-base text-muted-foreground">
            {t("ideaDetail.posted")} {formatDate(idea.created_at)}
          </p>
        </div>

        <Separator />

        {/* Description */}
        <div className="prose prose-sm max-w-none dark:prose-invert">
          <h2 className="text-xl font-semibold">
            {t("ideaDetail.description")}
          </h2>
          <p className="whitespace-pre-wrap">{displayDescription}</p>
        </div>

        {/* Bilingual toggle hint */}
        {idea.description_ta && idea.description && language === "en" && (
          <p className="text-sm text-muted-foreground italic">
            {t("ideaDetail.alsoAvailableTa")}
          </p>
        )}
        {idea.description && idea.description_ta && language === "ta" && (
          <p className="text-sm text-muted-foreground italic">
            {t("ideaDetail.alsoAvailableEn")}
          </p>
        )}

        <Separator />

        {/* Reviews placeholder */}
        <div>
          <h2 className="text-xl font-semibold">
            {t("ideaDetail.reviews")}
          </h2>
          <p className="mt-2 text-base text-muted-foreground">
            {t("ideaDetail.reviewsComingSoon")}
          </p>
        </div>
      </div>

      {/* Sidebar — right col */}
      <div className="space-y-4">
        {/* Price & buy */}
        <div className="rounded-xl border p-5">
          {paymentStatus ? (
            <PaymentStatus
              status={paymentStatus}
              onRetry={() => setPaymentStatus(null)}
              onContinue={() => router.push("/purchases")}
            />
          ) : (
            <>
              <p className="text-3xl font-bold">{formatPrice(idea.price_paise)}</p>
              <div className="mt-3">
                <BuyButton
                  ideaId={idea.id}
                  ideaTitle={displayTitle}
                  pricePaise={idea.price_paise}
                  onSuccess={() => setPaymentStatus("success")}
                  onFailure={() => setPaymentStatus("failed")}
                />
              </div>
            </>
          )}
        </div>

        {/* Seller card */}
        <div>
          <h3 className="mb-3 text-base font-semibold">
            {t("ideaDetail.seller")}
          </h3>
          <SellerCard seller={idea.seller} />
        </div>
      </div>
    </div>
  );
}
