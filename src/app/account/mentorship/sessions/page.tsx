"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";
import { SessionCard } from "@/components/mentorship/session-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import type { MentorshipSession, MentorshipSessionStatus } from "@/types";

export default function SessionsPage() {
  const { profile } = useAuthStore();
  const { t } = useTranslation();
  const [sessions, setSessions] = useState<MentorshipSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const supabase = createClient();

    async function load() {
      const { data } = await supabase
        .from("mentorship_sessions")
        .select(`
          *,
          mentor_profile:profiles!mentorship_sessions_mentor_id_fkey(full_name, avatar_url),
          mentee_profile:profiles!mentorship_sessions_mentee_id_fkey(full_name, avatar_url)
        `)
        .or(`mentor_id.eq.${profile!.id},mentee_id.eq.${profile!.id}`)
        .order("scheduled_at", { ascending: false });

      if (data) {
        setSessions(data.map((s) => ({
          ...s,
          mentor_profile: s.mentor_profile as unknown as MentorshipSession["mentor_profile"],
          mentee_profile: s.mentee_profile as unknown as MentorshipSession["mentee_profile"],
        })));
      }
      setLoading(false);
    }
    load();
  }, [profile]);


  function handleStatusChange(sessionId: string, newStatus: MentorshipSessionStatus) {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: newStatus } : s))
    );
  }

  const now = new Date();
  const upcoming = sessions.filter(
    (s) => s.status !== "completed" && s.status !== "cancelled" &&
      (!s.scheduled_at || new Date(s.scheduled_at) >= now)
  );
  const past = sessions.filter(
    (s) => s.status === "completed" || s.status === "cancelled" ||
      (s.scheduled_at && new Date(s.scheduled_at) < now)
  );

  if (!profile) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("mentorship.sessionsTitle")}</h1>
        <Link href="/account/mentorship/profile" className={buttonVariants({ variant: "outline", size: "sm" })}>
          {t("mentorship.editProfile")}
        </Link>
      </div>

      {loading ? (
        <p className="text-muted-foreground">{t("common.loading")}</p>
      ) : (
        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">
              {t("mentorship.upcoming")} ({upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="past">
              {t("mentorship.past")} ({past.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-3 pt-2">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("mentorship.noSessions")}</p>
            ) : (
              upcoming.map((s) => (
                <SessionCard key={s.id} session={s} currentUserId={profile.id} onStatusChange={handleStatusChange} />
              ))
            )}
          </TabsContent>

          <TabsContent value="past" className="space-y-3 pt-2">
            {past.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("mentorship.noSessions")}</p>
            ) : (
              past.map((s) => (
                <SessionCard key={s.id} session={s} currentUserId={profile.id} onStatusChange={handleStatusChange} />
              ))
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
