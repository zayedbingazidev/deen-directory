// ============================================================
// MOSQUE DIRECTORY PAGE
// Server-rendered listing with URL-based filtering.
// Filters (division, district, search) come from resolvedParams.
// ============================================================

import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { DirectoryFilters } from "@/components/common/DirectoryFilters";
import { MosqueGrid } from "@/components/mosques/MosqueGrid";
import { PaginationControls } from "@/components/common/PaginationControls";

export const runtime = 'edge';

export const metadata: Metadata = {
  title: "Mosques in Bangladesh",
  description:
    "Browse all mosques across Bangladesh. Filter by division, district, and area.",
};

interface PageProps {
  searchParams: Promise<{
    division?: string;
    district?: string;
    area?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function MosquesPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();
  const page = parseInt(resolvedParams.page ?? "1");
  const limit = 12;

  // Resolve division filter to a UUID for the DB query
  let divisionId: string | undefined;
  let districtId: string | undefined;

  if (resolvedParams.division) {
    const { data } = await supabase
      .from("divisions")
      .select("id")
      .eq("slug", resolvedParams.division)
      .single();
    divisionId = data?.id;
  }

  if (resolvedParams.district) {
    const { data } = await supabase
      .from("districts")
      .select("id")
      .eq("slug", resolvedParams.district)
      .single();
    districtId = data?.id;
  }

  // Total count for pagination
  let countQuery = supabase
    .from("mosques")
    .select("*", { count: "exact", head: true })
    .eq("status", "published");

  if (divisionId) countQuery = countQuery.eq("division_id", divisionId);
  if (districtId) countQuery = countQuery.eq("district_id", districtId);
  if (resolvedParams.search) {
    countQuery = countQuery.textSearch("search_vector", resolvedParams.search, {
      type: "websearch",
      config: "simple",
    });
  }

  const { count } = await countQuery;
  const totalPages = Math.ceil((count ?? 0) / limit);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Mosques in Bangladesh</h1>
        <p className="text-muted-foreground">
          {count
            ? `${count} mosque${count !== 1 ? "s" : ""} found`
            : "Browse all registered mosques"}
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8">
        <Suspense>
          <DirectoryFilters
            currentDivision={resolvedParams.division}
            currentDistrict={resolvedParams.district}
            currentSearch={resolvedParams.search}
          />
        </Suspense>
      </div>

      {/* Results */}
      <Suspense
        key={`${resolvedParams.division}-${resolvedParams.district}-${resolvedParams.search}-${page}`}
        fallback={<MosqueGridLoading />}
      >
        <MosqueGrid
          limit={limit}
          status="published"
          divisionId={divisionId}
          districtId={districtId}
          search={resolvedParams.search}
        />
      </Suspense>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10">
          <PaginationControls
            currentPage={page}
            totalPages={totalPages}
            baseUrl="/mosques"
            searchParams={resolvedParams}
          />
        </div>
      )}
    </div>
  );
}

function MosqueGridLoading() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card overflow-hidden">
          <div className="skeleton h-48 w-full" />
          <div className="p-5 space-y-3">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
