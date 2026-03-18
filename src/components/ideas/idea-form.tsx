"use client";

import { useState, useEffect } from "react";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MediaUploader } from "./media-uploader";
import type { Classification } from "@/types";

export interface IdeaFormData {
  title: string;
  title_ta: string;
  description: string;
  description_ta: string;
  classification: Classification;
  category: string;
  price: number;
  media_urls: string[];
}

interface IdeaFormProps {
  initialData?: Partial<IdeaFormData>;
  onSubmit: (data: IdeaFormData) => Promise<void>;
  mode: "create" | "edit";
  sellerId: string;
  ideaId?: string;
  categories?: { id: string; name: string; name_ta: string }[];
}

const CLASSIFICATIONS: Classification[] = ["business", "entrepreneur", "startup"];

const classificationLabelKeys = {
  business: "idea.business",
  entrepreneur: "idea.entrepreneur",
  startup: "idea.startup",
} as const;


export function IdeaForm({
  initialData,
  onSubmit,
  mode,
  sellerId,
  ideaId,
  categories = [],
}: IdeaFormProps) {
  const { t, language } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [titleTa, setTitleTa] = useState(initialData?.title_ta ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [descriptionTa, setDescriptionTa] = useState(initialData?.description_ta ?? "");
  const [classification, setClassification] = useState<Classification | "">(
    initialData?.classification ?? ""
  );
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [price, setPrice] = useState(initialData?.price?.toString() ?? "");
  const [mediaUrls, setMediaUrls] = useState<string[]>(initialData?.media_urls ?? []);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title ?? "");
      setTitleTa(initialData.title_ta ?? "");
      setDescription(initialData.description ?? "");
      setDescriptionTa(initialData.description_ta ?? "");
      setClassification(initialData.classification ?? "");
      setCategory(initialData.category ?? "");
      setPrice(initialData.price?.toString() ?? "");
      setMediaUrls(initialData.media_urls ?? []);
    }
  }, [initialData]);

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = t("ideaForm.titleRequired");
    if (!description.trim()) errs.description = t("ideaForm.descriptionRequired");
    if (!classification) errs.classification = t("ideaForm.classificationRequired");
    if (!category) errs.category = t("ideaForm.categoryRequired");
    const priceNum = parseFloat(price);
    if (!price || isNaN(priceNum) || priceNum <= 0) errs.price = t("ideaForm.pricePositive");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await onSubmit({
        title: title.trim(),
        title_ta: titleTa.trim(),
        description: description.trim(),
        description_ta: descriptionTa.trim(),
        classification: classification as Classification,
        category,
        price: parseFloat(price),
        media_urls: mediaUrls,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <h2 className="text-lg font-semibold">
        {mode === "create" ? t("ideaForm.createTitle") : t("ideaForm.editTitle")}
      </h2>

      {/* Title fields */}
      <FieldGroup label={t("ideaForm.titleEn")} error={errors.title}>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter title" />
      </FieldGroup>

      <FieldGroup label={t("ideaForm.titleTa")}>
        <Input value={titleTa} onChange={(e) => setTitleTa(e.target.value)} placeholder="தலைப்பை உள்ளிடவும்" />
      </FieldGroup>

      {/* Description fields */}
      <FieldGroup label={t("ideaForm.descriptionEn")} error={errors.description}>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your idea" rows={4} />
      </FieldGroup>

      <FieldGroup label={t("ideaForm.descriptionTa")}>
        <Textarea value={descriptionTa} onChange={(e) => setDescriptionTa(e.target.value)} placeholder="உங்கள் யோசனையை விவரிக்கவும்" rows={4} />
      </FieldGroup>


      {/* Classification */}
      <FieldGroup label={t("ideaForm.classification")} error={errors.classification}>
        <Select value={classification} onValueChange={(v) => setClassification((v ?? "") as Classification | "")}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("ideaForm.selectClassification")} />
          </SelectTrigger>
          <SelectContent>
            {CLASSIFICATIONS.map((c) => (
              <SelectItem key={c} value={c}>
                {t(classificationLabelKeys[c])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldGroup>

      {/* Category */}
      <FieldGroup label={t("ideaForm.category")} error={errors.category}>
        <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={t("ideaForm.selectCategory")} />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {language === "ta" && cat.name_ta ? cat.name_ta : cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldGroup>

      {/* Price */}
      <FieldGroup label={t("ideaForm.price")} error={errors.price}>
        <Input type="number" min="1" step="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
      </FieldGroup>

      {/* Media */}
      <MediaUploader images={mediaUrls} onChange={setMediaUrls} sellerId={sellerId} ideaId={ideaId} />

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? t("ideaForm.submitting") : t("common.submit")}
        </Button>
      </div>
    </form>
  );
}

function FieldGroup({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
