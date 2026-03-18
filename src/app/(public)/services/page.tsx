import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ServicesContent } from "./services-content";
import type { ServiceCardData } from "@/components/partner/service-card";

interface SearchParams {
  type?: string;
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const activeType = params.type ?? "all";

  let query = supabase
    .from("partner_services")
    .select(
      "id, partner_id, service_type, title, description, price, partner:profiles!partner_services_partner_id_fkey(display_name)"
    )
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (
    activeType !== "all" &&
    ["legal", "financial", "marketing", "technical"].includes(activeType)
  ) {
    query = query.eq("service_type", activeType);
  }

  const { data: rows } = await query;

  const services: ServiceCardData[] = (rows ?? []).map((row: any) => ({
    id: row.id,
    partner_id: row.partner_id,
    service_type: row.service_type,
    title: row.title,
    description: row.description,
    price: row.price,
    partner_name: Array.isArray(row.partner)
      ? row.partner[0]?.display_name ?? ""
      : row.partner?.display_name ?? "",
  }));

  return (
    <Suspense>
      <ServicesContent services={services} activeType={activeType} />
    </Suspense>
  );
}
