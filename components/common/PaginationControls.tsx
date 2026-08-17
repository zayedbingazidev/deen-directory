// ============================================================
// PAGINATION CONTROLS
// URL-driven pagination. Preserves existing search params.
// ============================================================

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  searchParams?: Record<string, string | undefined>;
}

export function PaginationControls({
  currentPage,
  totalPages,
  baseUrl,
  searchParams = {},
}: PaginationControlsProps) {
  const buildUrl = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, v]) => {
      if (v && k !== "page") params.set(k, v);
    });
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return `${baseUrl}${qs ? `?${qs}` : ""}`;
  };

  // Generate page numbers with ellipsis for large ranges
  const pages: (number | "...")[] = [];
  const delta = 2; // Pages around the current page to show

  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - delta && i <= currentPage + delta)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav
      className="flex items-center justify-center gap-1"
      aria-label="Pagination"
    >
      {/* Previous */}
      <Link
        href={buildUrl(currentPage - 1)}
        aria-disabled={currentPage === 1}
        className={cn(currentPage === 1 && "pointer-events-none opacity-50")}
      >
        <Button variant="outline" size="icon" aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </Link>

      {/* Page numbers */}
      {pages.map((page, index) =>
        page === "..." ? (
          <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">
            ...
          </span>
        ) : (
          <Link key={page} href={buildUrl(page)}>
            <Button
              variant={page === currentPage ? "default" : "outline"}
              size="icon"
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
            >
              {page}
            </Button>
          </Link>
        )
      )}

      {/* Next */}
      <Link
        href={buildUrl(currentPage + 1)}
        aria-disabled={currentPage === totalPages}
        className={cn(currentPage === totalPages && "pointer-events-none opacity-50")}
      >
        <Button variant="outline" size="icon" aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </Link>
    </nav>
  );
}
