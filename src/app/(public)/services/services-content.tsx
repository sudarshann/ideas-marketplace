"use client";

import { useTranslation } from "@/hooks/use-translation";
import { ServiceCard, type ServiceCardData } from "@/components/partner/service-card";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";

const SERVICE_TYPES = ["legal", "financial", "marketing", "technical"] as const;

interface ServicesContentProps {
  services: ServiceCardData[];
  activeType: string;
}

export function ServicesContent({ services, activeType }: ServicesContentProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleFilter(type: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (type === "all") {
      params.delete("type");
    } else {
      params.set("type", type);
    }
    router.push(`/services?${params.toString()}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">
          {t("partner.browseTitle")}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {t("partner.browseSubtitle")}
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={t("partner.serviceType")}>
        <Button
          variant={activeType === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => handleFilter("all")}
          role="tab"
          aria-selected={activeType === "all"}
        >
          {t("partner.allTypes")}
        </Button>
        {SERVICE_TYPES.map((type) => (
          <Button
            key={type}
            variant={activeType === type ? "default" : "outline"}
            size="sm"
            onClick={() => handleFilter(type)}
            role="tab"
            aria-selected={activeType === type}
          >
            {t(`partner.type.${type}` as any)}
          </Button>
        ))}
      </div>

      {services.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          {t("common.noResults")}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}
