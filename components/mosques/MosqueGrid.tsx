// ============================================================
// MOSQUE GRID
// Server Component — fetches and renders a grid of mosque cards.
// Used on homepage (limit=6) and full directory (paginated).
// ============================================================

import { createClient } from "@/lib/supabase/server";
import { MosqueCard } from "./MosqueCard";
import type { ContentStatus, Mosque } from "@/lib/types/database";

interface MosqueGridProps {
  limit?: number;
  status?: ContentStatus;
  divisionId?: string;
  districtId?: string;
  search?: string;
}

export async function MosqueGrid({
  limit = 12,
  status = "published",
  divisionId,
  districtId,
  search,
}: MosqueGridProps) {
  const supabase = await createClient();

  let query = supabase
    .from("mosques")
    .select(`
      *,
      division:divisions(id, name, slug),
      district:districts(id, name, slug),
      area:areas(id, name, slug),
      prayer_times:mosque_prayer_times(*)
    `)
    .eq("status", status)
    .order("name")
    .limit(limit);

  if (divisionId) query = query.eq("division_id", divisionId);
  if (districtId) query = query.eq("district_id", districtId);
  if (search) {
    // Full-text search using the pre-built tsvector column
    query = query.textSearch("search_vector", search, {
      type: "websearch",
      config: "simple",
    });
  }

  const { data: mosques, error } = await query;

  if (error) {
    console.error("MosqueGrid fetch error:", error);
    return (
      <p className="text-center text-muted-foreground py-12">
        Unable to load mosques. Please try again.
      </p>
    );
  }

  if (!mosques || mosques.length === 0) {
    return (
      <div className="text-center py-16">
        <span className="text-5xl">🕌</span>
        <p className="text-muted-foreground mt-4">
          No mosques found. Be the first to add one!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {mosques.map((mosque) => (
        <MosqueCard key={mosque.id} mosque={mosque as Mosque} />
      ))}
    </div>
  );
}
