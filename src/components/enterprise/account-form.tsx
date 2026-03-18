"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/use-translation";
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
import type { CompanySize, EnterpriseFormData } from "@/app/account/enterprise/actions";

const COMPANY_SIZES: { value: CompanySize; label: string }[] = [
  { value: "1-10", label: "1–10" },
  { value: "11-50", label: "11–50" },
  { value: "51-200", label: "51–200" },
  { value: "201-500", label: "201–500" },
  { value: "500+", label: "500+" },
];

interface AccountFormProps {
  initialData?: Partial<EnterpriseFormData>;
  onSubmit: (data: EnterpriseFormData) => Promise<void>;
  mode: "create" | "edit";
}

export function AccountForm({ initialData, onSubmit, mode }: AccountFormProps) {
  const { t } = useTranslation();
  const [companyName, setCompanyName] = useState(initialData?.company_name ?? "");
  const [companySize, setCompanySize] = useState<CompanySize | "">(
    initialData?.company_size ?? ""
  );
  const [industry, setIndustry] = useState(initialData?.industry ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!companyName.trim()) errs.company_name = t("enterprise.nameRequired");
    if (!companySize) errs.company_size = t("enterprise.sizeRequired");
    if (!industry.trim()) errs.industry = t("enterprise.industryRequired");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        company_name: companyName.trim(),
        company_size: companySize as CompanySize,
        industry: industry.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  }

  const heading =
    mode === "create" ? t("enterprise.createAccount") : t("enterprise.editAccount");

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <h2 className="text-xl font-semibold">{heading}</h2>

      <div className="flex flex-col gap-1.5">
        <Label>{t("enterprise.companyName")}</Label>
        <Input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder={t("enterprise.companyNamePlaceholder")}
        />
        {errors.company_name && (
          <p className="text-sm text-destructive">{errors.company_name}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t("enterprise.companySize")}</Label>
        <Select
          value={companySize}
          onValueChange={(v) => setCompanySize(v as CompanySize)}
        >
          <SelectTrigger>
            <SelectValue placeholder={t("enterprise.selectSize")} />
          </SelectTrigger>
          <SelectContent>
            {COMPANY_SIZES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label} {t("enterprise.employees")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.company_size && (
          <p className="text-sm text-destructive">{errors.company_size}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t("enterprise.industry")}</Label>
        <Input
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder={t("enterprise.industryPlaceholder")}
        />
        {errors.industry && (
          <p className="text-sm text-destructive">{errors.industry}</p>
        )}
      </div>

      <Button type="submit" disabled={submitting} className="self-start">
        {submitting ? t("common.loading") : t("common.submit")}
      </Button>
    </form>
  );
}
