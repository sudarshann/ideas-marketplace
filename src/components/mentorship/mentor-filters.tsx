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

interface MentorFiltersProps {
  expertiseTags: string[];
}

export function MentorFilters({ expertiseTags }: MentorFiltersProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();

  const current = {
    expertise: searchParams.get("expertise") ?? "",
    minRate: searchParams.get("minRate") ?? "",
    maxRate: searchParams.get("maxRate") ?? "",
  };

  const updateParams = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/mentors?${params.toString()}`);
    },
    [router, searchParams],
  );

  const clearFilters = useCallback(() => {
    router.push("/mentors");
  }, [router]);

  return (
    <div className="space-y-5">
      {/* Expertise */}
      <div className="space-y-2">
        <Label>{t("mentorship.expertise")}</Label>
        <Select
          value={current.expertise}
          onValueChange={(v) => updateParams("expertise", v ?? "")}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("mentorship.allExpertise")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">{t("mentorship.allExpertise")}</SelectItem>
            {expertiseTags.map((tag) => (
              <SelectItem key={tag} value={tag}>
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Rate Range */}
      <div className="space-y-2">
        <Label>{t("mentorship.hourlyRate")}</Label>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder={t("mentorship.rateMin")}
            defaultValue={current.minRate}
            onBlur={(e) => updateParams("minRate", e.target.value)}
            min={0}
          />
          <Input
            type="number"
            placeholder={t("mentorship.rateMax")}
            defaultValue={current.maxRate}
            onBlur={(e) => updateParams("maxRate", e.target.value)}
            min={0}
          />
        </div>
      </div>

      {/* Clear */}
      <Button variant="outline" className="w-full" onClick={clearFilters}>
        {t("mentorship.clearFilters")}
      </Button>
    </div>
  );
}
