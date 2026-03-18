"use client";

import { useEffect, useState, useCallback } from "react";
import { Check, CheckCheck, CreditCard, MessageSquare, Users, Settings, Globe, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/hooks/use-translation";
import type { Notification, NotificationType } from "@/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

const TYPE_ICONS: Record<NotificationType, React.ElementType> = {
  payment: CreditCard,
  review: MessageSquare,
  mentorship: Users,
  system: Settings,
  community: Globe,
};

const NOTIFICATION_TYPES: NotificationType[] = ["payment", "review", "mentorship", "system", "community"];
const PAGE_SIZE = 20;

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { session } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filterType, setFilterType] = useState<NotificationType | "all">("all");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);


  const fetchNotifications = useCallback(
    async (pageNum: number, type: NotificationType | "all") => {
      if (!session?.user?.id) return;
      setLoading(true);
      const supabase = createClient();
      let query = supabase
        .from("notifications")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
        .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

      if (type !== "all") query = query.eq("type", type);

      const { data } = await query;
      const items = (data ?? []) as Notification[];
      setNotifications(pageNum === 0 ? items : (prev) => [...prev, ...items]);
      setHasMore(items.length === PAGE_SIZE);
      setLoading(false);
    },
    [session?.user?.id],
  );

  useEffect(() => {
    setPage(0);
    fetchNotifications(0, filterType);
  }, [filterType, fetchNotifications]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const supabase = createClient();
    const channel = supabase
      .channel("notifications-page-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${session.user.id}` },
        (payload) => {
          const n = payload.new as Notification;
          if (filterType === "all" || n.type === filterType) {
            setNotifications((prev) => [n, ...prev]);
          }
        },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [session?.user?.id, filterType]);

  const markAsRead = async (id: string) => {
    const supabase = createClient();
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = async () => {
    if (!session?.user?.id) return;
    const supabase = createClient();
    await supabase.from("notifications").update({ read: true }).eq("user_id", session.user.id).eq("read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchNotifications(next, filterType);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-3xl space-y-6 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("nav.notifications")}</h1>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" className="cursor-pointer gap-2" onClick={markAllAsRead}>
            <CheckCheck className="size-4" />
            {t("notifications.markAllRead")}
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant={filterType === "all" ? "default" : "outline"}
          size="sm"
          className="cursor-pointer"
          onClick={() => setFilterType("all")}
        >
          {t("notifications.all")}
        </Button>
        {NOTIFICATION_TYPES.map((type) => (
          <Button
            key={type}
            variant={filterType === type ? "default" : "outline"}
            size="sm"
            className="cursor-pointer capitalize"
            onClick={() => setFilterType(type)}
          >
            {t(`notifications.type.${type}` as const)}
          </Button>
        ))}
      </div>

      {loading && notifications.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">{t("common.loading")}</p>
      ) : notifications.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">{t("common.noResults")}</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {notifications.map((n) => {
            const Icon = TYPE_ICONS[n.type] ?? Settings;
            return (
              <li key={n.id} className={cn("flex items-start gap-3 px-4 py-3", !n.read && "bg-muted/50")}>
                <Icon className="mt-1 size-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {n.link ? (
                      <Link href={n.link} className="text-sm font-medium hover:underline">{n.title}</Link>
                    ) : (
                      <span className="text-sm font-medium">{n.title}</span>
                    )}
                    <Badge variant="outline" className="text-[10px] capitalize">{n.type}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{n.body}</p>
                  <time className="text-xs text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()}
                  </time>
                </div>
                {!n.read && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0 cursor-pointer"
                    onClick={() => markAsRead(n.id)}
                    aria-label="Mark as read"
                  >
                    <Check className="size-4" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {hasMore && notifications.length > 0 && (
        <div className="flex justify-center">
          <Button variant="outline" className="cursor-pointer gap-2" onClick={loadMore} disabled={loading}>
            {loading ? t("common.loading") : <><ChevronDown className="size-5" />{t("common.next")}</>}
          </Button>
        </div>
      )}
    </div>
  );
}
