"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/use-translation";
import type { Classification } from "@/types";

const CLASSIFICATIONS: Classification[] = [
  "business",
  "entrepreneur",
  "startup",
];

const classificationKeys = {
  business: "idea.business",
  entrepreneur: "idea.entrepreneur",
  startup: "idea.startup",
} as const;

interface IdeaFiltersProps {
  categories: { id: string; name: string; name_ta: string }[];
}

export function IdeaFilters({ categories }: IdeaFiltersProps) {
  const { t, language } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();

  const current = {
    classification: searchParams.get("classification") ?? "",
    category: searchParams.get("category") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
    sort: searchParams.get("sort") ?? "newest",
  };


  const updateParams = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      router.push(`/marketplace?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearFilters = useCallback(() => {
    router.push("/marketplace");
  }, [router]);

  return (
    <div className="space-y-5">
      {/* Classification */}
      <div className="space-y-2">
        <Label>{t("form.classification")}</Label>
        <Select
          value={current.classification}
          onValueChange={(v) => updateParams("classification", v ?? "")}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("marketplace.allClassifications")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">{t("marketplace.allClassifications")}</SelectItem>
            {CLASSIFICATIONS.map((c) => (
              <SelectItem key={c} value={c}>
                {t(classificationKeys[c])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>


      {/* Category */}
      <div className="space-y-2">
        <Label>{t("form.category")}</Label>
        <Select
          value={current.category}
          onValueChange={(v) => updateParams("category", v ?? "")}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("marketplace.allCategories")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">{t("marketplace.allCategories")}</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {language === "ta" && cat.name_ta ? cat.name_ta : cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div className="space-y-2">
        <Label>{t("form.price")}</Label>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder={t("marketplace.priceMin")}
            defaultValue={current.minPrice}
            onBlur={(e) => updateParams("minPrice", e.target.value)}
            min={0}
          />
          <Input
            type="number"
            placeholder={t("marketplace.priceMax")}
            defaultValue={current.maxPrice}
            onBlur={(e) => updateParams("maxPrice", e.target.value)}
            min={0}
          />
        </div>
      </div>

      {/* Sort */}
      <div className="space-y-2">
        <Label>{t("common.sort")}</Label>
        <Select
          value={current.sort}
          onValueChange={(v) => updateParams("sort", v ?? "newest")}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">{t("marketplace.sortNewest")}</SelectItem>
            <SelectItem value="price_asc">{t("marketplace.sortPriceLow")}</SelectItem>
            <SelectItem value="price_desc">{t("marketplace.sortPriceHigh")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Clear */}
      <Button variant="outline" className="w-full" onClick={clearFilters}>
        {t("marketplace.clearFilters")}
      </Button>
    </div>
  );
}
