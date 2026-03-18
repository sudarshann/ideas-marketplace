"use client";

import { useState, type KeyboardEvent } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

const DAYS = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"] as const;

export interface MentorProfileFormData {
  expertise: string[];
  hourly_rate: number;
  availability: Record<string, { start: string; end: string }>;
  bio_extended: string;
}

interface MentorProfileFormProps {
  initialData: MentorProfileFormData;
  onSubmit: (data: MentorProfileFormData) => Promise<void>;
}

export function MentorProfileForm({ initialData, onSubmit }: MentorProfileFormProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [expertise, setExpertise] = useState<string[]>(initialData.expertise);
  const [tagInput, setTagInput] = useState("");
  const [hourlyRate, setHourlyRate] = useState(String(initialData.hourly_rate || ""));
  const [availability, setAvailability] = useState(initialData.availability);
  const [bioExtended, setBioExtended] = useState(initialData.bio_extended);

  function addTag() {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !expertise.includes(tag)) {
      setExpertise([...expertise, tag]);
    }
    setTagInput("");
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  }

  function removeTag(tag: string) {
    setExpertise(expertise.filter((t) => t !== tag));
  }

  function updateAvailability(day: string, field: "start" | "end", value: string) {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (expertise.length === 0) errs.expertise = t("mentorship.expertiseRequired");
    const rate = Number(hourlyRate);
    if (!hourlyRate) errs.hourly_rate = t("mentorship.rateRequired");
    else if (rate <= 0) errs.hourly_rate = t("mentorship.ratePositive");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await onSubmit({
        expertise,
        hourly_rate: Number(hourlyRate),
        availability,
        bio_extended: bioExtended.trim(),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-lg">
      <h2 className="text-lg font-semibold">{t("mentorship.editProfile")}</h2>

      {/* Expertise Tags */}
      <FieldGroup label={t("mentorship.expertise")} error={errors.expertise}>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder={t("mentorship.expertisePlaceholder")}
            className="flex-1"
          />
          <Button type="button" variant="outline" size="sm" onClick={addTag}>
            {t("mentorship.addTag")}
          </Button>
        </div>
        {expertise.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {expertise.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1">
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`${t("mentorship.removeTag")} ${tag}`}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </FieldGroup>


      {/* Hourly Rate */}
      <FieldGroup label={t("mentorship.hourlyRate")} error={errors.hourly_rate}>
        <Input
          type="number"
          min="0"
          value={hourlyRate}
          onChange={(e) => setHourlyRate(e.target.value)}
          placeholder="500"
        />
      </FieldGroup>

      {/* Availability Schedule */}
      <FieldGroup label={t("mentorship.availability")}>
        <div className="flex flex-col gap-2">
          {DAYS.map((day) => (
            <div key={day} className="flex items-center gap-2">
              <span className="w-24 text-sm capitalize">
                {t(`mentorship.${day}` as Parameters<typeof t>[0])}
              </span>
              <Input
                type="time"
                value={availability[day]?.start ?? ""}
                onChange={(e) => updateAvailability(day, "start", e.target.value)}
                className="w-28"
                aria-label={`${t(`mentorship.${day}` as Parameters<typeof t>[0])} ${t("mentorship.start")}`}
              />
              <span className="text-muted-foreground text-sm">–</span>
              <Input
                type="time"
                value={availability[day]?.end ?? ""}
                onChange={(e) => updateAvailability(day, "end", e.target.value)}
                className="w-28"
                aria-label={`${t(`mentorship.${day}` as Parameters<typeof t>[0])} ${t("mentorship.end")}`}
              />
            </div>
          ))}
        </div>
      </FieldGroup>

      {/* Extended Bio */}
      <FieldGroup label={t("mentorship.bioExtended")}>
        <Textarea
          value={bioExtended}
          onChange={(e) => setBioExtended(e.target.value)}
          placeholder={t("mentorship.bioExtendedPlaceholder")}
          rows={5}
        />
      </FieldGroup>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? t("mentorship.saving") : t("common.save")}
        </Button>
      </div>
    </form>
  );
}

function FieldGroup({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
