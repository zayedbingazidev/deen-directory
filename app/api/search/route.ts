// ============================================================
// API — SEARCH
// GET /api/search?q=query&type=mosque|institute|speaker
//
// Powers the instant search UI.
// Returns mixed results from all entity types.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function resolveRelation<T>(val: T | T[] | null): T | null {
  if (Array.isArray(val)) return val[0] ?? null;
  return val;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const type = searchParams.get("type");  // Optional: filter by entity type
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "5"), 20);

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const supabase = await createClient();

  const searchOptions = {
    type: "websearch" as const,
    config: "simple",
  };

  // Run all searches in parallel unless a specific type is requested
  const promises = [];

  if (!type || type === "mosque") {
    promises.push(
      supabase
        .from("mosques")
        .select("id, name, name_bn, slug, district:districts(name, slug), division:divisions(name, slug)")
        .eq("status", "published")
        .textSearch("search_vector", q, searchOptions)
        .limit(limit)
        .then(({ data }) =>
          (data ?? []).map((m) => {
            const district = resolveRelation(m.district);
            const division = resolveRelation(m.division);
            return {
              type: "mosque" as const,
              id: m.id,
              name: m.name,
              name_bn: m.name_bn,
              subtitle: [district?.name, division?.name].filter(Boolean).join(", "),
              href: `/mosques/${division?.slug ?? "bangladesh"}/${district?.slug ?? "unknown"}/${m.slug}`,
            };
          })
        )
    );
  }

  if (!type || type === "institute") {
    promises.push(
      supabase
        .from("institutes")
        .select("id, name, name_bn, slug, district:districts(name, slug), division:divisions(name, slug)")
        .eq("status", "published")
        .textSearch("search_vector", q, searchOptions)
        .limit(limit)
        .then(({ data }) =>
          (data ?? []).map((i) => {
            const district = resolveRelation(i.district);
            const division = resolveRelation(i.division);
            return {
              type: "institute" as const,
              id: i.id,
              name: i.name,
              name_bn: i.name_bn,
              subtitle: [district?.name, division?.name].filter(Boolean).join(", "),
              href: `/institutes/${division?.slug ?? "bangladesh"}/${district?.slug ?? "unknown"}/${i.slug}`,
            };
          })
        )
    );
  }

  if (!type || type === "speaker") {
    promises.push(
      supabase
        .from("speakers")
        .select("id, name, name_bn, slug, expertise")
        .eq("status", "published")
        .textSearch("search_vector", q, searchOptions)
        .limit(limit)
        .then(({ data }) =>
          (data ?? []).map((s) => ({
            type: "speaker" as const,
            id: s.id,
            name: s.name,
            name_bn: s.name_bn,
            subtitle: s.expertise?.[0] ?? "Speaker",
            href: `/speakers/${s.slug}`,
          }))
        )
    );
  }

  const results = (await Promise.all(promises)).flat();

  return NextResponse.json({ results });
}

export const runtime = 'edge';
