// ============================================================
// SEARCH RESULTS PAGE
// Full-page search results with instant search updates.
// ============================================================

import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SearchResultsClient } from "@/components/search/SearchResultsClient";

export const runtime = 'edge';

interface PageProps {
  searchParams: Promise<{ q?: string; type?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q
      ? `Search results for "${q}"`
      : "Search the Directory",
  };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q?.trim() ?? "";
  const type = resolvedParams.type;

  let results: {
    type: "mosque" | "institute" | "speaker"; id: string; name: string;
    name_bn: string | null; subtitle: string; href: string;
  }[] = [];

  if (q.length >= 2) {
    const supabase = await createClient();

    const [mosques, institutes, speakers] = await Promise.all([
      supabase
        .from("mosques")
        .select("id, name, name_bn, slug, district:districts(name, slug), division:divisions(name, slug)")
        .eq("status", "published")
        .textSearch("search_vector", q, { type: "websearch", config: "simple" })
        .limit(20),
      supabase
        .from("institutes")
        .select("id, name, name_bn, slug, district:districts(name, slug), division:divisions(name, slug)")
        .eq("status", "published")
        .textSearch("search_vector", q, { type: "websearch", config: "simple" })
        .limit(20),
      supabase
        .from("speakers")
        .select("id, name, name_bn, slug, expertise, photo_url")
        .eq("status", "published")
        .textSearch("search_vector", q, { type: "websearch", config: "simple" })
        .limit(20),
    ]);

    // Combine results — keep original data for rich display
    results = [
      ...(mosques.data ?? []).map((m) => {
        const district = Array.isArray(m.district) ? m.district[0] : m.district;
        const division = Array.isArray(m.division) ? m.division[0] : m.division;
        return {
          type: "mosque" as const,
          id: m.id,
          name: m.name,
          name_bn: m.name_bn,
          subtitle: [district?.name, division?.name].filter(Boolean).join(", "),
          href: `/mosques/${division?.slug ?? "bangladesh"}/${district?.slug ?? "unknown"}/${m.slug}`,
        };
      }),
      ...(institutes.data ?? []).map((i) => {
        const district = Array.isArray(i.district) ? i.district[0] : i.district;
        const division = Array.isArray(i.division) ? i.division[0] : i.division;
        return {
          type: "institute" as const,
          id: i.id,
          name: i.name,
          name_bn: i.name_bn,
          subtitle: [district?.name, division?.name].filter(Boolean).join(", "),
          href: `/institutes/${division?.slug ?? "bangladesh"}/${district?.slug ?? "unknown"}/${i.slug}`,
        };
      }),
      ...(speakers.data ?? []).map((s) => ({
        type: "speaker" as const,
        id: s.id,
        name: s.name,
        name_bn: s.name_bn,
        subtitle: s.expertise?.[0] ?? "Speaker",
        href: `/speakers/${s.slug}`,
      })),
    ];
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold mb-6">
        {q ? `Search results for "${q}"` : "Search"}
      </h1>

      <Suspense>
        <SearchResultsClient
          initialQuery={q}
          initialResults={results}
          initialType={type}
        />
      </Suspense>
    </div>
  );
}
