"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Lightbulb,
  LogOut,
  Menu,
  Store,
  GraduationCap,
  MessagesSquare,
  User,
  ShoppingBag,
  LogIn,
  UserPlus,
} from "lucide-react";
import { handleLogout } from "@/lib/auth/logout";

const NAV_LINKS = [
  { href: "/marketplace", labelKey: "nav.marketplace" as const, icon: Store },
  { href: "/mentors", labelKey: "nav.mentorship" as const, icon: GraduationCap },
  { href: "/community", labelKey: "nav.community" as const, icon: MessagesSquare },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const { session } = useAuthStore();

  const onLogout = async () => {
    setOpen(false);
    await handleLogout();
  };

  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden cursor-pointer" aria-label="Open menu" />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>


      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Lightbulb className="size-5 text-primary" />
            Ideas Marketplace
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col gap-1 px-2 pt-4">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} onClick={close}>
                <Button variant="ghost" className="w-full justify-start gap-3 cursor-pointer">
                  <Icon className="size-4" />
                  {t(link.labelKey)}
                </Button>
              </Link>
            );
          })}
        </nav>

        <Separator className="my-4" />

        {session ? (
          <div className="flex flex-col gap-1 px-2">
            <Link href="/account/profile" onClick={close}>
              <Button variant="ghost" className="w-full justify-start gap-3 cursor-pointer">
                <User className="size-4" />
                {t("nav.profile")}
              </Button>
            </Link>
            <Link href="/account/my-ideas" onClick={close}>
              <Button variant="ghost" className="w-full justify-start gap-3 cursor-pointer">
                <Lightbulb className="size-4" />
                {t("nav.myIdeas")}
              </Button>
            </Link>
            <Link href="/account/purchases" onClick={close}>
              <Button variant="ghost" className="w-full justify-start gap-3 cursor-pointer">
                <ShoppingBag className="size-4" />
                {t("nav.purchases")}
              </Button>
            </Link>
            <Separator className="my-2" />
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-destructive cursor-pointer"
              onClick={onLogout}
            >
              <LogOut className="size-4" />
              {t("nav.logout")}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 px-2">
            <Link href="/login" onClick={close}>
              <Button variant="outline" className="w-full gap-2 cursor-pointer">
                <LogIn className="size-4" />
                {t("nav.login")}
              </Button>
            </Link>
            <Link href="/register" onClick={close}>
              <Button className="w-full gap-2 cursor-pointer">
                <UserPlus className="size-4" />
                {t("nav.register")}
              </Button>
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
