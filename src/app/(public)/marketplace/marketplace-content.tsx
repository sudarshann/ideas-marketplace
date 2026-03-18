"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/use-translation";
import { IdeaCard, type IdeaCardData } from "@/components/ideas/idea-card";
import { IdeaListItem } from "@/components/ideas/idea-list-item";
import { Button } from "@/components/ui/button";
import {
  LayoutGrid,
  List,
  ChevronRight,
  Folder,
  TrendingUp,
  Sparkles,
  Briefcase,
  Rocket,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";

interface Props {
  ideas: IdeaCardData[];
  categories: { name: string; count: number }[];
  classifications: { name: string; count: number }[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  isLanding: boolean;
  activeCategory: string;
  activeClassification: string;
  activeSort: string;
  activeView: string;
}

const CLASSIFICATION_ICONS: Record<string, React.ReactNode> = {
  business: <Briefcase className="size-5" />,
  entrepreneur: <Lightbulb className="size-5" />,
  startup: <Rocket className="size-5" />,
};

const CATEGORY_COLORS = [
  "from-indigo-500/10 to-indigo-500/5 border-indigo-200 hover:border-indigo-300",
  "from-emerald-500/10 to-emerald-500/5 border-emerald-200 hover:border-emerald-300",
  "from-amber-500/10 to-amber-500/5 border-amber-200 hover:border-amber-300",
  "from-rose-500/10 to-rose-500/5 border-rose-200 hover:border-rose-300",
  "from-cyan-500/10 to-cyan-500/5 border-cyan-200 hover:border-cyan-300",
  "from-violet-500/10 to-violet-500/5 border-violet-200 hover:border-violet-300",
];


export function MarketplaceContent({
  ideas,
  categories,
  classifications,
  currentPage,
  totalPages,
  totalCount,
  isLanding,
  activeCategory,
  activeClassification,
  activeSort,
  activeView,
}: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    if (!("page" in updates)) params.delete("page");
    router.push(`/marketplace?${params.toString()}`);
  }

  function goToPage(page: number) {
    updateParams({ page: String(page) });
  }

  // Landing view — CodeCanyon-style category browse
  if (isLanding) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight">
            {t("marketplace.title")}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            {t("marketplace.subtitle")}
          </p>
        </div>

        {/* Classification cards */}
        <section className="mb-14">
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Browse by Type
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {classifications.map((cls) => (
              <Link
                key={cls.name}
                href={`/marketplace?classification=${cls.name}`}
                className="group flex cursor-pointer items-center gap-4 rounded-xl border bg-card p-5 transition-all hover:shadow-md hover:border-primary/30"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {CLASSIFICATION_ICONS[cls.name] ?? <Sparkles className="size-5" />}
                </div>
                <div className="flex-1">
                  <p className="text-base font-semibold capitalize">{cls.name}</p>
                  <p className="text-sm text-muted-foreground">{cls.count} ideas</p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </section>

        {/* Category grid */}
        <section className="mb-14">
          <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Browse by Category
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, i) => (
              <Link
                key={cat.name}
                href={`/marketplace?category=${encodeURIComponent(cat.name)}`}
                className={`group flex cursor-pointer items-center gap-4 rounded-xl border bg-gradient-to-br p-5 transition-all hover:shadow-md ${CATEGORY_COLORS[i % CATEGORY_COLORS.length]}`}
              >
                <Folder className="size-5 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-base font-semibold">{cat.name}</p>
                  <p className="text-sm text-muted-foreground">{cat.count} ideas</p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </section>

        {/* Trending ideas preview */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <TrendingUp className="mr-1.5 inline size-4" />
              Latest Ideas
            </h2>
            <Link href="/marketplace?sort=newest" className="text-base text-primary hover:underline font-medium">
              View all →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ideas.slice(0, 6).map((idea) => (
              <IdeaCard key={idea.id} idea={idea} />
            ))}
          </div>
        </section>
      </div>
    );
  }


  // Filtered listing view
  const viewMode = activeView === "list" ? "list" : "grid";

  // Group ideas by classification for auto-grouping
  const grouped = ideas.reduce<Record<string, IdeaCardData[]>>((acc, idea) => {
    const key = idea.classification;
    if (!acc[key]) acc[key] = [];
    acc[key].push(idea);
    return acc;
  }, {});

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "sales", label: "Best sellers" },
    { value: "popular", label: "Most popular" },
    { value: "price_asc", label: "Price: low to high" },
    { value: "price_desc", label: "Price: high to low" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-base text-muted-foreground">
        <Link href="/marketplace" className="hover:text-foreground transition-colors">
          Marketplace
        </Link>
        {activeCategory && (
          <>
            <ChevronRight className="size-3.5" />
            <span className="text-foreground font-medium">{activeCategory}</span>
          </>
        )}
        {activeClassification && (
          <>
            <ChevronRight className="size-3.5" />
            <span className="text-foreground font-medium capitalize">{activeClassification}</span>
          </>
        )}
      </nav>

      {/* Title + count */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">
          {activeCategory || (activeClassification ? `${activeClassification} Ideas` : t("marketplace.title"))}
        </h1>
        <p className="text-base text-muted-foreground">{totalCount} items found</p>
      </div>

      {/* Sort bar + view toggle */}
      <div className="mb-8 flex items-center justify-between rounded-xl border bg-muted/30 px-5 py-3">
        <div className="flex items-center gap-1.5">
          {/* Sub-category pills */}
          {activeCategory && classifications.length > 0 && (
            <>
              <button
                onClick={() => updateParams({ classification: "" })}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  !activeClassification
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground border"
                }`}
              >
                All
              </button>
              {classifications.map((cls) => (
                <button
                  key={cls.name}
                  onClick={() => updateParams({ classification: cls.name })}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition-colors ${
                    activeClassification === cls.name
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:text-foreground border"
                  }`}
                >
                  {cls.name}
                </button>
              ))}
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          <select
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="cursor-pointer rounded-md border bg-background px-3.5 py-2 text-base outline-none focus:ring-2 focus:ring-ring"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <div className="flex items-center rounded-md border bg-background p-0.5">
            <button
              onClick={() => updateParams({ view: "grid" })}
              className={`cursor-pointer rounded p-1.5 transition-colors ${
                viewMode === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              onClick={() => updateParams({ view: "list" })}
              className={`cursor-pointer rounded p-1.5 transition-colors ${
                viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              aria-label="List view"
            >
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>


      {/* Ideas — grouped by classification when multiple types present */}
      {ideas.length === 0 ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed">
          <p className="text-base text-muted-foreground">{t("common.noResults")}</p>
        </div>
      ) : Object.keys(grouped).length > 1 ? (
        <div className="space-y-12">
          {Object.entries(grouped).map(([classification, items]) => (
            <section key={classification}>
              <div className="mb-4 flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
                  {CLASSIFICATION_ICONS[classification] ?? <Sparkles className="size-4" />}
                </div>
                <h2 className="text-xl font-semibold capitalize">{classification}</h2>
                <span className="text-base text-muted-foreground">({items.length})</span>
              </div>
              {viewMode === "grid" ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((idea) => (
                    <IdeaCard key={idea.id} idea={idea} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {items.map((idea) => (
                    <IdeaListItem key={idea.id} idea={idea} />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ideas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {ideas.map((idea) => (
            <IdeaListItem key={idea.id} idea={idea} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1)}
            className="cursor-pointer"
          >
            Previous
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .reduce<(number | string)[]>((acc, p, i, arr) => {
              if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              typeof p === "string" ? (
                <span key={`e-${i}`} className="px-1 text-muted-foreground">…</span>
              ) : (
                <Button
                  key={p}
                  variant={p === currentPage ? "default" : "outline"}
                  size="sm"
                  onClick={() => goToPage(p)}
                  className="cursor-pointer min-w-[2.25rem]"
                >
                  {p}
                </Button>
              )
            )}
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => goToPage(currentPage + 1)}
            className="cursor-pointer"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
