"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Bookmark,
  Bell,
  Lightbulb,
  DollarSign,
  BarChart3,
  ShoppingBag,
  GraduationCap,
  ShieldCheck,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { Role } from "@/types";

interface NavItem {
  href: string;
  labelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/account/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { href: "/account/profile", labelKey: "nav.profile", icon: User },
  { href: "/account/saved", labelKey: "nav.saved", icon: Bookmark },
  { href: "/account/notifications", labelKey: "nav.notifications", icon: Bell },
];

const SELLER_ITEMS: NavItem[] = [
  { href: "/account/my-ideas", labelKey: "nav.myIdeas", icon: Lightbulb, roles: ["seller"] },
  { href: "/account/earnings", labelKey: "nav.earnings", icon: DollarSign, roles: ["seller"] },
  { href: "/account/analytics", labelKey: "nav.analytics", icon: BarChart3, roles: ["seller"] },
];


const BUYER_ITEMS: NavItem[] = [
  { href: "/account/purchases", labelKey: "nav.purchases", icon: ShoppingBag },
  { href: "/account/execution", labelKey: "nav.execution", icon: ClipboardList },
];

const MENTOR_ITEMS: NavItem[] = [
  { href: "/account/mentorship/sessions", labelKey: "nav.sessions", icon: GraduationCap },
];

const ADMIN_ITEMS: NavItem[] = [
  { href: "/account/admin", labelKey: "nav.adminPanel", icon: ShieldCheck, roles: ["admin"] },
];

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const { t } = useTranslation();
  const Icon = item.icon;

  return (
    <Link href={item.href}>
      <Button
        variant={isActive ? "secondary" : "ghost"}
        className="w-full justify-start gap-3 text-base"
        size="sm"
      >
        <Icon className="size-5 shrink-0" />
        <span className="truncate">{t(item.labelKey)}</span>
      </Button>
    </Link>
  );
}

function filterByRole(items: NavItem[], role: Role | undefined): NavItem[] {
  return items.filter((item) => !item.roles || (role && item.roles.includes(role)));
}

export function Sidebar() {
  const pathname = usePathname();
  const { profile } = useAuthStore();
  const role = profile?.role;

  const sellerItems = filterByRole(SELLER_ITEMS, role);
  const adminItems = filterByRole(ADMIN_ITEMS, role);

  return (
    <aside className="flex w-64 shrink-0 flex-col gap-1 border-r bg-muted/30 px-4 py-3">
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} isActive={pathname === item.href} />
        ))}
      </nav>


      {sellerItems.length > 0 && (
        <>
          <Separator className="my-2" />
          <nav className="flex flex-col gap-1">
            {sellerItems.map((item) => (
              <NavLink key={item.href} item={item} isActive={pathname === item.href} />
            ))}
          </nav>
        </>
      )}

      <Separator className="my-2" />
      <nav className="flex flex-col gap-1">
        {BUYER_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} isActive={pathname === item.href} />
        ))}
        {MENTOR_ITEMS.map((item) => (
          <NavLink key={item.href} item={item} isActive={pathname === item.href} />
        ))}
      </nav>

      {adminItems.length > 0 && (
        <>
          <Separator className="my-2" />
          <nav className="flex flex-col gap-1">
            {adminItems.map((item) => (
              <NavLink key={item.href} item={item} isActive={pathname === item.href} />
            ))}
          </nav>
        </>
      )}
    </aside>
  );
}
