"use client";

import Link from "next/link";
import { ShieldCheck, FileCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";

export default function AdminPage() {
  const { t } = useTranslation();
  const profile = useAuthStore((s) => s.profile);

  if (profile && profile.role !== "admin") {
    return (
      <p className="text-sm text-muted-foreground">{t("admin.forbidden")}</p>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="size-5 text-muted-foreground" />
        <h1 className="text-xl font-semibold">{t("nav.adminPanel")}</h1>
      </div>

      <div className="grid gap-4">
        <Link href="/account/admin/verifications">
          <Card className="cursor-pointer transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center gap-3 pb-2">
              <FileCheck className="size-5 text-muted-foreground" />
              <CardTitle className="text-base">{t("admin.verificationsTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t("admin.verificationsSubtitle")}
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
