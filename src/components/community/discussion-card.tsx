"use client";
import type { TranslationKey } from "@/lib/i18n/translations";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";
import { useTranslation } from "@/hooks/use-translation";
import { useUIStore } from "@/stores/ui-store";
import { VoteButtons } from "./vote-buttons";

export interface DiscussionCardData {
  id: string;
  title: string;
  title_ta: string | null;
  body: string;
  body_ta: string | null;
  category: string;
  pinned: boolean;
  created_at: string;
  author: { full_name: string; avatar_url: string | null } | null;
  reply_count: number;
  vote_count: number;
  user_vote?: 1 | -1 | null;
}

const categoryColors: Record<string, string> = {
  general: "bg-gray-100 text-gray-800",
  feedback: "bg-blue-100 text-blue-800",
  collaboration: "bg-green-100 text-green-800",
  question: "bg-yellow-100 text-yellow-800",
};

export function DiscussionCard({ discussion }: { discussion: DiscussionCardData }) {
  const { t } = useTranslation();
  const { language } = useUIStore();
  const title = language === "ta" && discussion.title_ta ? discussion.title_ta : discussion.title;
  const body = language === "ta" && discussion.body_ta ? discussion.body_ta : discussion.body;

  return (
    <Link href={`/community/${discussion.id}`}>
      <Card className="cursor-pointer hover:shadow-md transition-shadow">
        <CardContent className="pt-5 pb-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {discussion.pinned && <Badge variant="secondary">📌</Badge>}
                <Badge className={categoryColors[discussion.category] || categoryColors.general}>
                  {t(`community.${discussion.category}` as TranslationKey)}
                </Badge>
              </div>
              <h3 className="text-lg font-semibold truncate">{title}</h3>
              <p className="text-base text-muted-foreground line-clamp-2 mt-1.5">{body}</p>

              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                <span>{discussion.author?.full_name || t("common.anonymous")}</span>
                <span>{new Date(discussion.created_at).toLocaleDateString("en-IN")}</span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />{discussion.reply_count}
                </span>
                <VoteButtons
                  discussionId={discussion.id}
                  initialVoteCount={discussion.vote_count}
                  initialUserVote={discussion.user_vote}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
