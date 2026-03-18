"use client";

import { useTranslation } from "@/hooks/use-translation";
import { IdeaCard, type IdeaCardData } from "./idea-card";

interface IdeaGridProps {
  ideas: IdeaCardData[];
}

export function IdeaGrid({ ideas }: IdeaGridProps) {
  const { t } = useTranslation();

  if (ideas.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed">
        <p className="text-base text-muted-foreground">{t("common.noResults")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {ideas.map((idea) => (
        <IdeaCard key={idea.id} idea={idea} />
      ))}
    </div>
  );
}
