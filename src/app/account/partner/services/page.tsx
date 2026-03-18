"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import { Plus, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteService, toggleServiceActive } from "./actions";

interface ServiceRow {
  id: string;
  service_type: string;
  title: string;
  description: string;
  price: number;
  active: boolean;
  created_at: string;
}

const TYPE_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  legal: "default",
  financial: "secondary",
  marketing: "outline",
  technical: "destructive",
};

export default function PartnerServicesPage() {
  const { t } = useTranslation();
  const { session } = useAuthStore();
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;
    const supabase = createClient();
    supabase
      .from("partner_services")
      .select("id, service_type, title, description, price, active, created_at")
      .eq("partner_id", session.user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setServices((data as ServiceRow[]) ?? []);
        setLoading(false);
      });
  }, [session?.user?.id]);

  async function handleDelete(id: string) {
    if (!confirm(t("common.delete") + "?")) return;
    await deleteService(id);
    setServices((prev) => prev.filter((s) => s.id !== id));
  }

  async function handleToggle(id: string, current: boolean) {
    await toggleServiceActive(id, !current);
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !current } : s))
    );
  }

  if (loading) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("partner.servicesTitle")}</h1>
        <Link href="/account/partner/services/new">
          <Button className="cursor-pointer gap-2"><Plus className="size-5" />{t("partner.newService")}</Button>
        </Link>
      </div>

      {services.length === 0 ? (
        <p className="text-muted-foreground">{t("partner.empty")}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div className="flex flex-col gap-1">
                <span className="font-medium">{svc.title}</span>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant={TYPE_VARIANT[svc.service_type] ?? "secondary"}>
                    {t(`partner.type.${svc.service_type}` as any)}
                  </Badge>
                  <span>₹{(svc.price / 100).toLocaleString()}</span>
                  <Badge variant={svc.active ? "default" : "secondary"}>
                    {svc.active ? t("partner.active") : t("partner.inactive")}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggle(svc.id, svc.active)}
                  className="cursor-pointer gap-2"
                >
                  {svc.active ? t("partner.deactivate") : t("partner.activate")}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(svc.id)}
                  className="cursor-pointer gap-2"
                >
                  <Trash2 className="size-4" />{t("common.delete")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
