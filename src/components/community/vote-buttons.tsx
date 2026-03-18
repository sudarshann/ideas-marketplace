"use client";

import { useState, useTransition } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";
import { upsertVote } from "./actions";
import type { TranslationKey } from "@/lib/i18n/translations";

interface VoteButtonsProps {
  discussionId?: string;
  replyId?: string;
  initialVoteCount: number;
  initialUserVote?: 1 | -1 | null;
}

export function VoteButtons({
  discussionId,
  replyId,
  initialVoteCount,
  initialUserVote = null,
}: VoteButtonsProps) {
  const { t } = useTranslation();
  const [voteCount, setVoteCount] = useState(initialVoteCount);
  const [userVote, setUserVote] = useState<1 | -1 | null>(initialUserVote);
  const [isPending, startTransition] = useTransition();

  function handleVote(vote: 1 | -1) {
    const prevCount = voteCount;
    const prevVote = userVote;

    // Optimistic update
    if (userVote === vote) {
      setVoteCount(voteCount - vote);
      setUserVote(null);
    } else if (userVote) {
      setVoteCount(voteCount - userVote + vote);
      setUserVote(vote);
    } else {
      setVoteCount(voteCount + vote);
      setUserVote(vote);
    }

    startTransition(async () => {
      const result = await upsertVote({ discussionId, replyId, vote });
      if (!result.success) {
        setVoteCount(prevCount);
        setUserVote(prevVote);
      } else if (result.voteCount !== undefined) {
        setVoteCount(result.voteCount);
      }
    });
  }

  return (
    <div className="flex items-center gap-0.5">
      <Button
        variant="ghost"
        size="icon"
        className={`h-8 w-8 ${userVote === 1 ? "text-green-600" : "text-muted-foreground"}`}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleVote(1); }}
        disabled={isPending}
        aria-label={t("community.upvote" as TranslationKey)}
      >
        <ChevronUp className="h-5 w-5" />
      </Button>
      <span className="text-base font-medium min-w-[1.5rem] text-center">{voteCount}</span>
      <Button
        variant="ghost"
        size="icon"
        className={`h-8 w-8 ${userVote === -1 ? "text-red-600" : "text-muted-foreground"}`}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleVote(-1); }}
        disabled={isPending}
        aria-label={t("community.downvote" as TranslationKey)}
      >
        <ChevronDown className="h-5 w-5" />
      </Button>
    </div>
  );
}
