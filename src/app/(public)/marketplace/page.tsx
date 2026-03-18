import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { MarketplaceContent } from "./marketplace-content";

const PAGE_SIZE = 12;

interface SearchParams {
  classification?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  view?: string;
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const supabase = await createClient();

  // Fetch category counts for the landing view
  const { data: allIdeas } = await supabase
    .from("ideas")
    .select("category, classification")
    .eq("status", "published");

  const categoryMap: Record<string, number> = {};
  const classificationMap: Record<string, number> = {};
  for (const idea of allIdeas ?? []) {
    categoryMap[idea.category] = (categoryMap[idea.category] ?? 0) + 1;
    classificationMap[idea.classification] =
      (classificationMap[idea.classification] ?? 0) + 1;
  }

  const categoryList = Object.entries(categoryMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const classificationList = Object.entries(classificationMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);


  // Build ideas query
  let query = supabase
    .from("ideas")
    .select(
      "id, title, title_ta, classification, snippet, price_paise, media_urls, category, view_count, purchase_count, created_at, seller:profiles!ideas_seller_id_fkey(id, full_name, avatar_url)",
      { count: "exact" }
    )
    .eq("status", "published");

  if (params.classification) {
    query = query.eq("classification", params.classification);
  }
  if (params.category) {
    query = query.eq("category", params.category);
  }
  if (params.minPrice) {
    const minPaise = Math.round(parseFloat(params.minPrice) * 100);
    if (!isNaN(minPaise)) query = query.gte("price_paise", minPaise);
  }
  if (params.maxPrice) {
    const maxPaise = Math.round(parseFloat(params.maxPrice) * 100);
    if (!isNaN(maxPaise)) query = query.lte("price_paise", maxPaise);
  }

  switch (params.sort) {
    case "price_asc":
      query = query.order("price_paise", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price_paise", { ascending: false });
      break;
    case "sales":
      query = query.order("purchase_count", { ascending: false });
      break;
    case "popular":
      query = query.order("view_count", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data: ideas, count } = await query.range(offset, offset + PAGE_SIZE - 1);
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);
  const totalCount = count ?? 0;

  const mappedIdeas = (ideas ?? []).map((idea) => ({
    ...idea,
    seller: Array.isArray(idea.seller) ? idea.seller[0] : idea.seller,
  }));

  // If no category/classification filter, show the landing browse view
  const isLanding = !params.category && !params.classification;

  return (
    <Suspense>
      <MarketplaceContent
        ideas={mappedIdeas as any}
        categories={categoryList}
        classifications={classificationList}
        currentPage={page}
        totalPages={totalPages}
        totalCount={totalCount}
        isLanding={isLanding}
        activeCategory={params.category ?? ""}
        activeClassification={params.classification ?? ""}
        activeSort={params.sort ?? "newest"}
        activeView={params.view ?? "grid"}
      />
    </Suspense>
  );
}
