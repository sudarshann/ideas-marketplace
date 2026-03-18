"use client";

import { useState } from "react";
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

const SERVICE_TYPES = ["legal", "financial", "marketing", "technical"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export interface ServiceFormData {
  service_type: ServiceType;
  title: string;
  description: string;
  price: number;
}

interface ServiceFormProps {
  initialData?: Partial<ServiceFormData>;
  onSubmit: (data: ServiceFormData) => Promise<void>;
  mode: "create" | "edit";
}

export function ServiceForm({ initialData, onSubmit, mode }: ServiceFormProps) {
  const { t } = useTranslation();
  const [serviceType, setServiceType] = useState<ServiceType | "">(
    initialData?.service_type ?? ""
  );
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [price, setPrice] = useState(initialData?.price?.toString() ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!serviceType) errs.service_type = t("partner.typeRequired");
    if (!title.trim()) errs.title = t("partner.titleRequired");
    if (!description.trim()) errs.description = t("partner.descriptionRequired");
    const p = parseFloat(price);
    if (!price || isNaN(p) || p <= 0) errs.price = t("partner.pricePositive");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        service_type: serviceType as ServiceType,
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
      });
    } finally {
      setSubmitting(false);
    }
  }

  const heading =
    mode === "create" ? t("partner.createService") : t("partner.editService");

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <h2 className="text-xl font-semibold">{heading}</h2>

      <div className="flex flex-col gap-1.5">
        <Label>{t("partner.serviceType")}</Label>
        <Select
          value={serviceType}
          onValueChange={(v) => setServiceType(v as ServiceType)}
        >
          <SelectTrigger>
            <SelectValue placeholder={t("partner.selectType")} />
          </SelectTrigger>
          <SelectContent>
            {SERVICE_TYPES.map((st) => (
              <SelectItem key={st} value={st}>
                {t(`partner.type.${st}` as any)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.service_type && (
          <p className="text-sm text-destructive">{errors.service_type}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t("form.title")}</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t("form.description")}</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t("partner.price")}</Label>
        <Input
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        {errors.price && (
          <p className="text-sm text-destructive">{errors.price}</p>
        )}
      </div>

      <Button type="submit" disabled={submitting} className="self-start">
        {submitting ? t("common.loading") : t("common.submit")}
      </Button>
    </form>
  );
}
