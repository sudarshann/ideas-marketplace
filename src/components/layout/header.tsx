"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { LanguageToggle } from "./language-toggle";
import { MobileNav } from "./mobile-nav";
import { SearchBar } from "@/components/search/search-bar";
import { NotificationBell } from "@/components/notifications";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Lightbulb,
  LogOut,
  User,
  ArrowRight,
  LogIn,
  Store,
  GraduationCap,
  MessagesSquare,
  ShoppingBag,
} from "lucide-react";
import { handleLogout } from "@/lib/auth/logout";

const NAV_LINKS = [
  { href: "/marketplace", labelKey: "nav.marketplace" as const, icon: Store },
  { href: "/mentors", labelKey: "nav.mentorship" as const, icon: GraduationCap },
  { href: "/community", labelKey: "nav.community" as const, icon: MessagesSquare },
];

export function Header() {
  const { t } = useTranslation();
  const { session, profile } = useAuthStore();

  const initials = profile?.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "U";

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
      <div className="flex h-18 items-center justify-between px-4">

        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3.5 cursor-pointer">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
              <Lightbulb className="size-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight">Ideas Marketplace</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.href} href={link.href}>
                  <Button variant="ghost" size="sm" className="cursor-pointer gap-2 text-base text-muted-foreground hover:text-foreground">
                    <Icon className="size-4" />
                    {t(link.labelKey)}
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>

        <SearchBar className="hidden w-56 lg:block" />

        <div className="flex items-center gap-3">
          <LanguageToggle />
          <NotificationBell />

          {session ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                }
              >
                <Avatar size="sm">
                  <AvatarImage
                    src={profile?.avatar_url ?? undefined}
                    alt={profile?.full_name ?? "User"}
                  />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8}>
                <DropdownMenuItem>
                  <Link href="/account/profile" className="flex w-full items-center gap-3">
                    <User className="size-4" />
                    {t("nav.profile")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/account/my-ideas" className="flex w-full items-center gap-3">
                    <Lightbulb className="size-4" />
                    {t("nav.myIdeas")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/account/purchases" className="flex w-full items-center gap-3">
                    <ShoppingBag className="size-4" />
                    {t("nav.purchases")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <span className="flex items-center gap-3">
                    <LogOut className="size-4" />
                    {t("nav.logout")}
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="cursor-pointer gap-2">
                  <LogIn className="size-4" />
                  {t("nav.login")}
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="cursor-pointer gap-2 rounded-lg text-base font-semibold">
                  {t("nav.register")}
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </div>
          )}

          <MobileNav />
        </div>
      </div>
    </header>
  );
}
