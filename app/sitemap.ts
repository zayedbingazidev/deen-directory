// ============================================================
// SITEMAP GENERATOR
// Next.js generates /sitemap.xml from this file.
// Includes all published mosques, institutes, and speakers.
// ============================================================

import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = 'force-dynamic';
export const runtime = 'edge';

const BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://deendirectory.com.bd";

function resolveRelation<T>(val: T | T[] | null): T | null {
  if (Array.isArray(val)) return val[0] ?? null;
  return val;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createAdminClient();

  // Fetch all published entities for the sitemap
  const [{ data: mosques }, { data: institutes }, { data: speakers }] =
    await Promise.all([
      supabase
        .from("mosques")
        .select(`
          slug, updated_at,
          division:divisions(slug),
          district:districts(slug)
        `)
        .eq("status", "published"),
      supabase
        .from("institutes")
        .select(`
          slug, updated_at,
          division:divisions(slug),
          district:districts(slug)
        `)
        .eq("status", "published"),
      supabase
        .from("speakers")
        .select("slug, updated_at")
        .eq("status", "published"),
    ]);

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/mosques`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/institutes`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/speakers`, changeFrequency: "daily", priority: 0.9 },
{ url: `${BASE_URL}/search`, changeFrequency: "monthly", priority: 0.6 },
  ];

  // Mosque detail pages
  const mosquePages: MetadataRoute.Sitemap = (mosques ?? []).map((m) => {
    const division = resolveRelation(m.division);
    const district = resolveRelation(m.district);
    return {
      url: `${BASE_URL}/mosques/${division?.slug ?? "bangladesh"}/${district?.slug ?? "unknown"}/${m.slug}`,
      lastModified: new Date(m.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    };
  });

  // Institute detail pages
  const institutePages: MetadataRoute.Sitemap = (institutes ?? []).map((i) => {
    const division = resolveRelation(i.division);
    const district = resolveRelation(i.district);
    return {
      url: `${BASE_URL}/institutes/${division?.slug ?? "bangladesh"}/${district?.slug ?? "unknown"}/${i.slug}`,
      lastModified: new Date(i.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    };
  });

  // Speaker detail pages
  const speakerPages: MetadataRoute.Sitemap = (speakers ?? []).map((s) => ({
    url: `${BASE_URL}/speakers/${s.slug}`,
    lastModified: new Date(s.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    ...staticPages,
    ...mosquePages,
    ...institutePages,
    ...speakerPages,
  ];
}
