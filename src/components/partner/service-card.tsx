"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";
import { Scale, TrendingUp, Megaphone, Cpu } from "lucide-react";

export interface ServiceCardData {
  id: string;
  partner_id: string;
  service_type: "legal" | "financial" | "marketing" | "technical";
  title: string;
  description: string;
  price: number;
  partner_name: string;
}

interface ServiceCardProps {
  service: ServiceCardData;
}

const TYPE_CONFIG: Record<
  ServiceCardData["service_type"],
  { icon: typeof Scale; color: string }
> = {
  legal: { icon: Scale, color: "bg-blue-100 text-blue-700" },
  financial: { icon: TrendingUp, color: "bg-green-100 text-green-700" },
  marketing: { icon: Megaphone, color: "bg-orange-100 text-orange-700" },
  technical: { icon: Cpu, color: "bg-purple-100 text-purple-700" },
};

function formatPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN")}`;
}

export function ServiceCard({ service }: ServiceCardProps) {
  const { t } = useTranslation();
  const config = TYPE_CONFIG[service.service_type];
  const Icon = config.icon;

  return (
    <Card className="h-full flex flex-col transition-shadow hover:shadow-md cursor-pointer">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <Badge className={`${config.color} border-0 gap-1`}>
            <Icon className="size-3.5" aria-hidden="true" />
            {t(`partner.type.${service.service_type}` as any)}
          </Badge>
        </div>
        <h3 className="text-base font-semibold leading-snug line-clamp-2 mt-1.5">
          {service.title}
        </h3>
      </CardHeader>

      <CardContent className="flex-1 pb-2">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {service.description}
        </p>
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-2">
        <div className="min-w-0">
          <span className="text-lg font-bold">{formatPrice(service.price)}</span>
          <p className="text-xs text-muted-foreground truncate">
            {service.partner_name}
          </p>
        </div>
        <Link
          href={`/services/${service.id}`}
          className="inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        >
          {t("partner.viewDetails")}
        </Link>
      </CardFooter>
    </Card>
  );
}
