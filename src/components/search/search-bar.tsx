"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/use-translation";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const DEBOUNCE_MS = 400;

interface SearchBarProps {
  /** Initial query value (e.g. from URL params) */
  defaultValue?: string;
  /** If true, navigates to /search page on submit. Otherwise calls onSearch. */
  navigateOnSubmit?: boolean;
  /** Callback fired after debounce with the current query */
  onSearch?: (query: string) => void;
  /** Additional CSS classes */
  className?: string;
}

export function SearchBar({
  defaultValue = "",
  navigateOnSubmit = true,
  onSearch,
  className,
}: SearchBarProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedSearch = useCallback(
    (value: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onSearch?.(value);
      }, DEBOUNCE_MS);
    },
    [onSearch]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    if (!navigateOnSubmit) {
      debouncedSearch(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    const trimmed = query.trim();
    if (!trimmed) return;
    if (navigateOnSubmit) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      onSearch?.(trimmed);
    }
  };

  const handleClear = () => {
    setQuery("");
    onSearch?.("");
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="relative flex items-center">
        <Search className="absolute left-2.5 size-4 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={handleChange}
          placeholder={t("search.placeholder")}
          className="pl-9 pr-8"
          aria-label={t("search.placeholder")}
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 size-6"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </Button>
        )}
      </div>
    </form>
  );
}
