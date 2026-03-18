"use client";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";
import { toast } from "sonner";
import { Calendar, Clock } from "lucide-react";
import type { MentorshipSession, MentorshipSessionStatus } from "@/types";

interface SessionCardProps {
  session: MentorshipSession;
  currentUserId: string;
  onStatusChange?: (sessionId: string, status: MentorshipSessionStatus) => void;
}

const STATUS_COLORS: Record<MentorshipSessionStatus, string> = {
  requested: "bg-yellow-100 text-yellow-800",
  accepted: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function getInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function formatTime(dateStr: string | null): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit",
  });
}


export function SessionCard({ session, currentUserId, onStatusChange }: SessionCardProps) {
  const { t } = useTranslation();
  const isMentor = session.mentor_id === currentUserId;
  const otherUser = isMentor ? session.mentee_profile : session.mentor_profile;
  const otherName = otherUser?.full_name ?? "Unknown";
  const roleLabel = isMentor ? t("mentorship.mentee") : t("mentorship.mentor");

  async function handleAction(newStatus: MentorshipSessionStatus) {
    try {
      const res = await fetch("/api/mentorship/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: session.id, status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Update failed");
      }
      toast.success(t("mentorship.statusUpdated"));
      onStatusChange?.(session.id, newStatus);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("mentorship.error"));
    }
  }

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center gap-3 pb-2">
        <Avatar>
          {otherUser?.avatar_url && (
            <AvatarImage src={otherUser.avatar_url} alt={otherName} />
          )}
          <AvatarFallback>{getInitials(otherName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{otherName}</p>
          <p className="text-xs text-muted-foreground">{roleLabel}</p>
        </div>
        <Badge className={STATUS_COLORS[session.status]} variant="secondary">
          {t(`mentorship.status.${session.status}`)}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-2 pb-2">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="size-3.5" />
            {formatDate(session.scheduled_at)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" />
            {formatTime(session.scheduled_at)} · {session.duration_minutes} min
          </span>
        </div>
        {session.notes && (
          <p className="text-sm line-clamp-2">{session.notes}</p>
        )}
      </CardContent>

      <CardFooter className="flex gap-2 pt-2">
        {isMentor && session.status === "requested" && (
          <Button size="sm" onClick={() => handleAction("accepted")}>
            {t("mentorship.accept")}
          </Button>
        )}
        {isMentor && session.status === "accepted" && (
          <Button size="sm" onClick={() => handleAction("completed")}>
            {t("mentorship.complete")}
          </Button>
        )}
        {session.status !== "completed" && session.status !== "cancelled" && (
          <Button size="sm" variant="outline" onClick={() => handleAction("cancelled")}>
            {t("common.cancel")}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
