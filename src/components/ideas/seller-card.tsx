"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";

export interface SellerCardData {
  id: string;
  full_name: string;
  avatar_url?: string | null;
  bio?: string;
  location?: string;
  trust_score: number;
}

interface SellerCardProps {
  seller: SellerCardData;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getTrustLabel(score: number, t: (key: any) => string): string {
  if (score >= 80) return t("seller.trustHigh");
  if (score >= 50) return t("seller.trustMedium");
  return t("seller.trustLow");
}

export function SellerCard({ seller }: SellerCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-5">
        <Link href={`/profile/${seller.id}`}>
          <Avatar className="h-16 w-16">
            <AvatarImage src={seller.avatar_url ?? undefined} alt={seller.full_name} />
            <AvatarFallback>{getInitials(seller.full_name)}</AvatarFallback>
          </Avatar>
        </Link>

        <div className="flex-1 space-y-1">
          <Link
            href={`/profile/${seller.id}`}
            className="text-base font-semibold hover:underline"
          >
            {seller.full_name}
          </Link>

          {seller.location && (
            <p className="text-sm text-muted-foreground">{seller.location}</p>
          )}

          {seller.bio && (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {seller.bio}
            </p>
          )}

          {/* Trust score bar */}
          <div className="pt-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {t("seller.trustScore")}
              </span>
              <span className="font-medium">
                {seller.trust_score}/100 &middot;{" "}
                {getTrustLabel(seller.trust_score, t)}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${seller.trust_score}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
