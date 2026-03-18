"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { useUIStore } from "@/stores/ui-store";
import { useTranslation } from "@/hooks/use-translation";
import { VoteButtons } from "./vote-buttons";

interface Reply {
  id: string;
  body: string;
  body_ta: string | null;
  created_at: string;
  author: { full_name: string; avatar_url: string | null } | null;
  vote_count: number;
  user_vote: 1 | -1 | null;
}

export function ReplyList({ discussionId }: { discussionId: string }) {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const { language } = useUIStore();
  const { t } = useTranslation();

  useEffect(() => {
    async function fetchReplies() {
      const supabase = createClient();

      // Fetch replies
      const { data } = await supabase
        .from("discussion_replies")
        .select("id, body, body_ta, created_at, profiles:author_id(full_name, avatar_url)")
        .eq("discussion_id", discussionId)
        .order("created_at", { ascending: true });

      const replyList = (data || []).map((r) => ({
        ...r,
        author: Array.isArray(r.profiles) ? r.profiles[0] : r.profiles,
      }));

      const replyIds = replyList.map((r) => r.id);


      // Fetch vote counts for all replies
      let voteCounts: Record<string, number> = {};
      if (replyIds.length > 0) {
        const { data: votes } = await supabase
          .from("discussion_votes")
          .select("reply_id, vote")
          .in("reply_id", replyIds);

        if (votes) {
          for (const v of votes) {
            if (v.reply_id) {
              voteCounts[v.reply_id] = (voteCounts[v.reply_id] || 0) + v.vote;
            }
          }
        }
      }

      // Fetch current user's votes on replies
      let userVotes: Record<string, 1 | -1> = {};
      const { data: { user } } = await supabase.auth.getUser();
      if (user && replyIds.length > 0) {
        const { data: myVotes } = await supabase
          .from("discussion_votes")
          .select("reply_id, vote")
          .eq("user_id", user.id)
          .in("reply_id", replyIds);

        if (myVotes) {
          for (const v of myVotes) {
            if (v.reply_id) {
              userVotes[v.reply_id] = v.vote as 1 | -1;
            }
          }
        }
      }

      setReplies(
        replyList.map((r) => ({
          id: r.id,
          body: r.body,
          body_ta: r.body_ta,
          created_at: r.created_at,
          author: r.author as Reply["author"],
          vote_count: voteCounts[r.id] || 0,
          user_vote: userVotes[r.id] || null,
        }))
      );
      setLoading(false);
    }
    fetchReplies();
  }, [discussionId]);

  if (loading) return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  if (replies.length === 0) return <p className="text-sm text-muted-foreground">{t("community.noReplies")}</p>;

  return (
    <div className="space-y-4">
      {replies.map((reply) => {
        const body = language === "ta" && reply.body_ta ? reply.body_ta : reply.body;
        return (
          <div key={reply.id} className="flex gap-3 border-l-2 pl-4">
            <Avatar className="h-8 w-8">
              <AvatarImage src={reply.author?.avatar_url || undefined} />
              <AvatarFallback>{reply.author?.full_name?.[0] || "?"}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">{reply.author?.full_name || t("common.anonymous")}</span>
                <span className="text-muted-foreground">{new Date(reply.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm mt-1">{body}</p>
              <div className="mt-1">
                <VoteButtons
                  replyId={reply.id}
                  initialVoteCount={reply.vote_count}
                  initialUserVote={reply.user_vote}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
