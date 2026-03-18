"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "@/hooks/use-translation";
import { SearchBar } from "@/components/search/search-bar";
import { SearchResults, type SearchResultItem } from "@/components/search/search-results";

export default function SearchContent() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const executeSearch = useCallback(async (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, limit: 20 }),
      });

      if (!res.ok) {
        setResults([]);
        return;
      }

      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      executeSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value);
      executeSearch(value);
    },
    [executeSearch]
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">{t("search.pageTitle")}</h1>

      <SearchBar
        defaultValue={initialQuery}
        navigateOnSubmit={false}
        onSearch={handleSearch}
        className="mb-6"
      />

      {query && !isLoading && results.length > 0 && (
        <p className="mb-4 text-sm text-muted-foreground">
          {t("search.resultsFor")} &ldquo;{query}&rdquo; &mdash; {results.length}{" "}
          {results.length === 1 ? "result" : "results"}
        </p>
      )}

      <SearchResults results={results} isLoading={isLoading} query={query} />
    </div>
  );
}
