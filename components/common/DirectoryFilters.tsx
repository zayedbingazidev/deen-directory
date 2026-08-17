// ============================================================
// DIRECTORY FILTERS
// URL-driven filter bar for mosque/institute/speaker listings.
// Changes update the URL, triggering server re-render.
// ============================================================

"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useDivisions, useDistricts } from "@/lib/hooks/use-locations";

interface DirectoryFiltersProps {
  currentDivision?: string;
  currentDistrict?: string;
  currentSearch?: string;
}

export function DirectoryFilters({
  currentDivision,
  currentDistrict,
  currentSearch,
}: DirectoryFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { divisions } = useDivisions();
  const { districts } = useDistricts(currentDivision);

  const updateFilter = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams();

      // Preserve existing params
      if (currentDivision && key !== "division") params.set("division", currentDivision);
      if (currentDistrict && key !== "district") params.set("district", currentDistrict);
      if (currentSearch && key !== "search") params.set("search", currentSearch);

      // When changing division, clear district
      if (key === "division") {
        params.delete("district");
      }

      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }

      // Reset to page 1 on any filter change
      params.delete("page");

      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, currentDivision, currentDistrict, currentSearch]
  );

  const clearAll = () => router.push(pathname);

  const hasActiveFilters = currentDivision || currentDistrict || currentSearch;

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Search input */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          placeholder="Search by name, area..."
          defaultValue={currentSearch}
          onChange={(e) => updateFilter("search", e.target.value || null)}
          className="pl-9"
        />
      </div>

      {/* Division selector */}
      <select
        value={currentDivision ?? ""}
        onChange={(e) => updateFilter("division", e.target.value || null)}
        className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Filter by division"
      >
        <option value="">All Divisions</option>
        {divisions.map((div) => (
          <option key={div.id} value={div.slug}>
            {div.name}
          </option>
        ))}
      </select>

      {/* District selector — only shown when a division is selected */}
      {currentDivision && (
        <select
          value={currentDistrict ?? ""}
          onChange={(e) => updateFilter("district", e.target.value || null)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Filter by district"
        >
          <option value="">All Districts</option>
          {districts.map((dist) => (
            <option key={dist.id} value={dist.slug}>
              {dist.name}
            </option>
          ))}
        </select>
      )}

      {/* Clear filters */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="gap-1.5">
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      )}
    </div>
  );
}
