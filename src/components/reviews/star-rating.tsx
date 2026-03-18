"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: "sm" | "md";
}

export function StarRating({
  value,
  onChange,
  readonly = false,
  size = "md",
}: StarRatingProps) {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState(0);

  const starSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const display = hovered || value;

  if (readonly) {
    return (
      <div className="flex items-center gap-0.5" aria-label={`${value} ${t("review.stars")}`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= value
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-0.5"
      onMouseLeave={() => setHovered(0)}
      role="radiogroup"
      aria-label={t("review.rating")}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          onMouseEnter={() => setHovered(star)}
          className="rounded p-0.5 transition-colors hover:bg-muted"
          aria-label={`${star} ${t("review.stars")}`}
          role="radio"
          aria-checked={star === value}
        >
          <Star
            className={`${starSize} transition-colors ${
              star <= display
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground/30"
            }`}
          />
        </button>
      ))}
    </div>
  );
}
