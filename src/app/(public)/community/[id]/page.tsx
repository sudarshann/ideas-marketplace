import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ReplyList, ReplyForm, VoteButtons } from "@/components/community";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function DiscussionDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: discussion } = await supabase
    .from("discussions")
    .select("*, profiles:author_id(full_name, avatar_url)")
    .eq("id", id)
    .single();

  if (!discussion) notFound();

  // Fetch vote count for this discussion
  const { data: votes } = await supabase
    .from("discussion_votes")
    .select("vote")
    .eq("discussion_id", id);

  const voteCount = (votes || []).reduce((sum, v) => sum + v.vote, 0);

  // Fetch current user's vote (if logged in)
  const { data: { user } } = await supabase.auth.getUser();
  let userVote: 1 | -1 | null = null;
  if (user) {
    const { data: myVote } = await supabase
      .from("discussion_votes")
      .select("vote")
      .eq("discussion_id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (myVote) userVote = myVote.vote as 1 | -1;
  }

  const author = Array.isArray(discussion.profiles) ? discussion.profiles[0] : discussion.profiles;


  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Link href="/community" className="text-sm text-muted-foreground hover:underline mb-4 inline-block">
        ← Back to Community
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge>{discussion.category}</Badge>
            {discussion.pinned && <Badge variant="secondary">📌 Pinned</Badge>}
          </div>
          <h1 className="text-2xl font-bold">{discussion.title}</h1>
          <div className="flex items-center gap-3 mt-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={author?.avatar_url || undefined} />
              <AvatarFallback>{author?.full_name?.[0] || "?"}</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{author?.full_name || "Anonymous"}</span>
            <span className="text-sm text-muted-foreground">{new Date(discussion.created_at).toLocaleDateString()}</span>
          </div>
        </CardHeader>

        <CardContent>
          <div className="prose max-w-none">
            <p className="whitespace-pre-wrap">{discussion.body}</p>
            {discussion.body_ta && (
              <div className="mt-4 border-t pt-4">
                <p className="text-sm text-muted-foreground mb-1">தமிழ்</p>
                <p className="whitespace-pre-wrap">{discussion.body_ta}</p>
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t">
            <VoteButtons
              discussionId={id}
              initialVoteCount={voteCount}
              initialUserVote={userVote}
            />
          </div>
        </CardContent>
      </Card>

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Replies</h2>
        <ReplyList discussionId={id} />
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Add a Reply</h2>
        <ReplyForm discussionId={id} />
      </div>
    </div>
  );
}
