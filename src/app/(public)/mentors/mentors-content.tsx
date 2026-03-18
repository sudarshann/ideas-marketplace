"use client";

import { useTranslation } from "@/hooks/use-translation";
import { MentorCard, type MentorCardData } from "@/components/mentorship/mentor-card";
import { MentorFilters } from "@/components/mentorship/mentor-filters";

interface MentorsContentProps {
  mentors: MentorCardData[];
  expertiseTags: string[];
}

export function MentorsContent({ mentors, expertiseTags }: MentorsContentProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{t("mentorship.browseTitle")}</h1>
        <p className="text-muted-foreground">{t("mentorship.browseSubtitle")}</p>
      </div>

      <div className="flex flex-col gap-8 md:flex-row">
        {/* Sidebar filters */}
        <aside className="w-full shrink-0 md:w-64">
          <MentorFilters expertiseTags={expertiseTags} />
        </aside>

        {/* Mentor grid */}
        <div className="flex-1">
          {mentors.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">
              {t("mentorship.noMentors")}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mentors.map((mentor) => (
                <MentorCard key={mentor.id} mentor={mentor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
