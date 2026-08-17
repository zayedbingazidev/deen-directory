// ============================================================
// SEARCH RESULTS CLIENT
// Instant search with debounce. Updates URL without page reload.
// ============================================================

"use client";

import { useState, useEffect, useTransition, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, Building2, GraduationCap, Mic2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type ResultType = "mosque" | "institute" | "speaker";

interface SearchResult {
  type: ResultType;
  id: string;
  name: string;
  name_bn: string | null;
  subtitle: string;
  href: string;
}

const TYPE_ICONS: Record<ResultType, React.ElementType> = {
  mosque: Building2,
  institute: GraduationCap,
  speaker: Mic2,
};

const TYPE_LABELS: Record<ResultType, string> = {
  mosque: "Mosque",
  institute: "Institute",
  speaker: "Speaker",
};

interface SearchResultsClientProps {
  initialQuery: string;
  initialResults: SearchResult[];
  initialType?: string;
}

export function SearchResultsClient({
  initialQuery,
  initialResults,
  initialType,
}: SearchResultsClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState(initialResults);
  const [activeType, setActiveType] = useState<string>(initialType ?? "all");
  const [isPending, startTransition] = useTransition();
  const [isFetching, setIsFetching] = useState(false);

  // Debounced search — wait 300ms after typing stops
  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsFetching(true);
      try {
        const params = new URLSearchParams({ q: query });
        if (activeType !== "all") params.set("type", activeType);

        const res = await fetch(`/api/search?${params.toString()}`);
        const data = await res.json();
        setResults(data.results ?? []);

        // Update URL without scroll
        startTransition(() => {
          router.push(`/search?${params.toString()}`, { scroll: false });
        });
      } catch {
        // Fail silently — keep showing previous results
      } finally {
        setIsFetching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, activeType, router]);

  // Filter results by type
  const filteredResults =
    activeType === "all"
      ? results
      : results.filter((r) => r.type === activeType);

  const groupedResults = {
    mosque: filteredResults.filter((r) => r.type === "mosque"),
    institute: filteredResults.filter((r) => r.type === "institute"),
    speaker: filteredResults.filter((r) => r.type === "speaker"),
  };

  return (
    <div className="space-y-6">
      {/* Search input */}
      <div className="relative max-w-xl">
        {isFetching || isPending ? (
          <Loader2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
        ) : (
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        )}
        <Input
          type="search"
          placeholder="Search mosques, institutes, speakers..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-11 text-base"
          autoFocus
        />
      </div>

      {/* Type filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {["all", "mosque", "institute", "speaker"].map((type) => (
          <button
            key={type}
            onClick={() => setActiveType(type)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${
              activeType === type
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
            }`}
          >
            {type === "all" ? "All" : type + "s"}
          </button>
        ))}
      </div>

      {/* Results count */}
      {query.length >= 2 && (
        <p className="text-sm text-muted-foreground">
          {filteredResults.length === 0
            ? "No results found"
            : `${filteredResults.length} result${filteredResults.length !== 1 ? "s" : ""} for "${query}"`}
        </p>
      )}

      {/* Results — grouped by type */}
      {(["mosque", "institute", "speaker"] as ResultType[]).map((type) => {
        const group = groupedResults[type];
        if (!group.length) return null;

        const Icon = TYPE_ICONS[type];

        return (
          <section key={type}>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
              <Icon className="h-4 w-4" />
              {TYPE_LABELS[type]}s
              <span className="font-normal normal-case tracking-normal">
                ({group.length})
              </span>
            </h2>
            <div className="space-y-2">
              {group.map((result) => (
                <Link
                  key={result.id}
                  href={result.href}
                  className="flex items-start gap-3 p-4 rounded-xl border bg-card hover:bg-accent transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{result.name}</p>
                    {result.name_bn && (
                      <p className="text-xs text-bengali text-muted-foreground">
                        {result.name_bn}
                      </p>
                    )}
                    {result.subtitle && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {result.subtitle}
                      </p>
                    )}
                  </div>
                  <Badge variant="secondary" className="ml-auto text-xs shrink-0">
                    {TYPE_LABELS[result.type]}
                  </Badge>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      {/* Empty state when not searching */}
      {(!query || query.length < 2) && (
        <div className="text-center py-16">
          <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-40" />
          <p className="text-muted-foreground">
            Type at least 2 characters to search
          </p>
        </div>
      )}
    </div>
  );
}
