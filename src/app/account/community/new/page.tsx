"use client";

import { useTranslation } from "@/hooks/use-translation";
import { DiscussionForm } from "@/components/community/discussion-form";
import type { TranslationKey } from "@/lib/i18n/translations";

export default function NewDiscussionPage() {
  const { t } = useTranslation();

  return (
    <div className="container max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">
        {t("community.newDiscussion" as TranslationKey)}
      </h1>
      <DiscussionForm />
    </div>
  );
}
