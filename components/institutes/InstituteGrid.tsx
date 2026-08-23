import { createClient } from "@/lib/supabase/server";
import { InstituteCard } from "./InstituteCard";
import type { ContentStatus, Institute } from "@/lib/types/database";

interface InstituteGridProps {
  limit?: number;
  status?: ContentStatus;
  divisionId?: string;
  districtId?: string;
  search?: string;
}

export async function InstituteGrid({
  limit = 12,
  status = "published",
  divisionId,
  districtId,
  search,
}: InstituteGridProps) {
  const supabase = await createClient();

  let query = supabase
    .from("institutes")
    .select(`
      *,
      division:divisions(id, name, slug),
      district:districts(id, name, slug),
      area:areas(id, name, slug)
    `)
    .eq("status", status)
    .order("name")
    .limit(limit);

  if (divisionId) query = query.eq("division_id", divisionId);
  if (districtId) query = query.eq("district_id", districtId);
  if (search) {
    query = query.or(
      `name.ilike.%${search}%,name_bn.ilike.%${search}%`
    );
  }

  const { data: institutes, error } = await query;

  if (error) {
    console.error("InstituteGrid fetch error:", error);
    return (
      <p className="text-center text-muted-foreground py-12">
        Unable to load institutes. Please try again.
      </p>
    );
  }

  if (!institutes || institutes.length === 0) {
    return (
      <div className="text-center py-16">
        <span className="text-5xl">🏫</span>
        <p className="text-muted-foreground mt-4">
          No institutes found. Be the first to add one!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {institutes.map((institute) => (
        <InstituteCard key={institute.id} institute={institute as Institute} />
      ))}
    </div>
  );
}
