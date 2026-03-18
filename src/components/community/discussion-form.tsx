"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Send, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/lib/i18n/translations";
import { toast } from "sonner";
import { createDiscussion, updateDiscussion } from "./actions";

const CATEGORIES = ["general", "feedback", "collaboration", "question"] as const;

interface DiscussionFormProps {
  mode?: "create" | "edit";
  initialData?: {
    id: string;
    title: string;
    title_ta: string | null;
    body: string;
    body_ta: string | null;
    category: string;
  };
}

export function DiscussionForm({ mode = "create", initialData }: DiscussionFormProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title || "");
  const [titleTa, setTitleTa] = useState(initialData?.title_ta || "");
  const [body, setBody] = useState(initialData?.body || "");
  const [bodyTa, setBodyTa] = useState(initialData?.body_ta || "");
  const [category, setCategory] = useState(initialData?.category || "general");
  const [submitting, setSubmitting] = useState(false);


  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    const input = {
      title,
      titleTa,
      body,
      bodyTa,
      category: category as "general" | "feedback" | "collaboration" | "question",
    };

    const result =
      mode === "edit" && initialData
        ? await updateDiscussion(initialData.id, input)
        : await createDiscussion(input);

    setSubmitting(false);

    if (result.success) {
      toast.success(t(mode === "edit" ? "community.updated" as TranslationKey : "community.created" as TranslationKey));
      router.push(result.id ? `/community/${result.id}` : "/community");
    } else {
      toast.error(t(result.error as TranslationKey));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title-en" className="mb-1.5 block">
          {t("community.titleEn" as TranslationKey)}
        </Label>
        <Input
          id="title-en"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("community.titleEn" as TranslationKey)}
          required
        />
      </div>

      <div>
        <Label htmlFor="title-ta" className="mb-1.5 block">
          {t("community.titleTa" as TranslationKey)}
        </Label>
        <Input
          id="title-ta"
          value={titleTa}
          onChange={(e) => setTitleTa(e.target.value)}
          placeholder={t("community.titleTa" as TranslationKey)}
        />
      </div>

      <div>
        <Label htmlFor="category" className="mb-1.5 block">
          {t("form.category")}
        </Label>
        <Select value={category} onValueChange={(v) => setCategory(v ?? "general")}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {t(`community.${cat}` as TranslationKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="body-en" className="mb-1.5 block">
          {t("community.bodyEn" as TranslationKey)}
        </Label>
        <Textarea
          id="body-en"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          placeholder={t("community.bodyEn" as TranslationKey)}
          required
        />
      </div>

      <div>
        <Label htmlFor="body-ta" className="mb-1.5 block">
          {t("community.bodyTa" as TranslationKey)}
        </Label>
        <Textarea
          id="body-ta"
          value={bodyTa}
          onChange={(e) => setBodyTa(e.target.value)}
          rows={5}
          placeholder={t("community.bodyTa" as TranslationKey)}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={submitting} className="gap-2">
          {submitting
            ? t("common.loading")
            : mode === "edit"
              ? <><Send className="size-5" />{t("common.save")}</>
              : <><Send className="size-5" />{t("common.create")}</>}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()} className="gap-2">
          <ArrowLeft className="size-5" />{t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
