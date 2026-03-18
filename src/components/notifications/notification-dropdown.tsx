"use client";

import Link from "next/link";
import { Check, CreditCard, MessageSquare, Users, Settings, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";
import type { Notification, NotificationType } from "@/types";
import { cn } from "@/lib/utils";

const TYPE_ICONS: Record<NotificationType, React.ElementType> = {
  payment: CreditCard,
  review: MessageSquare,
  mentorship: Users,
  system: Settings,
  community: Globe,
};

interface NotificationDropdownProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onClose: () => void;
}

export function NotificationDropdown({ notifications, onMarkAsRead, onClose }: NotificationDropdownProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="text-sm font-semibold">{t("nav.notifications")}</h3>
        <Link href="/account/notifications" onClick={onClose}>
          <Button variant="ghost" size="sm" className="h-auto cursor-pointer px-2 py-1 text-xs">
            {t("common.viewAll")}
          </Button>
        </Link>
      </div>

      {notifications.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
          {t("common.noResults")}
        </p>
      ) : (
        <ul className="max-h-80 overflow-y-auto">
          {notifications.map((n) => {
            const Icon = TYPE_ICONS[n.type] ?? Settings;
            return (
              <li
                key={n.id}
                className={cn(
                  "flex items-start gap-3 border-b px-4 py-3 last:border-b-0",
                  !n.read && "bg-muted/50",
                )}
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  {n.link ? (
                    <Link href={n.link} onClick={onClose} className="text-sm font-medium hover:underline">
                      {n.title}
                    </Link>
                  ) : (
                    <p className="text-sm font-medium">{n.title}</p>
                  )}
                  <p className="truncate text-xs text-muted-foreground">{n.body}</p>
                  <time className="text-[10px] text-muted-foreground">
                    {new Date(n.created_at).toLocaleDateString()}
                  </time>
                </div>
                {!n.read && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-6 shrink-0 cursor-pointer"
                    onClick={() => onMarkAsRead(n.id)}
                    aria-label="Mark as read"
                  >
                    <Check className="size-3" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
