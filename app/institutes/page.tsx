// ============================================================
// INSTITUTE DIRECTORY PAGE
// ============================================================

import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DirectoryFilters } from "@/components/common/DirectoryFilters";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Institute } from "@/lib/types/database";

export const runtime = 'edge';

export const metadata: Metadata = {
  title: "Islamic Institutes & Madrasahs in Bangladesh",
  description:
    "Find madrasahs, universities, hifz centers, and Islamic schools across Bangladesh.",
};

interface PageProps {
  searchParams: Promise<{
    division?: string;
    district?: string;
    type?: string;
    search?: string;
  }>;
}

const INSTITUTE_TYPE_LABELS: Record<string, string> = {
  madrasah: "Madrasah",
  university: "University",
  hifz_center: "Hifz Center",
  language_school: "Language School",
  online: "Online",
  other: "Other",
};

export default async function InstitutesPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("institutes")
    .select(`
      id, name, name_bn, slug, description, institute_type, cover_image_url,
      division:divisions(id, name, slug),
      district:districts(id, name, slug),
      area:areas(id, name, slug)
    `)
    .eq("status", "published")
    .order("name");

  if (resolvedParams.type) {
    query = query.eq("institute_type", resolvedParams.type);
  }

  if (resolvedParams.search) {
    query = query.textSearch("search_vector", resolvedParams.search, {
      type: "websearch",
      config: "simple",
    });
  }

  const { data: institutes, count } = await query.limit(24);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Institutes &amp; Madrasahs</h1>
        <p className="text-muted-foreground">
          {count
            ? `${count} institutes found`
            : "Browse Islamic educational institutions"}
        </p>
      </div>

      {/* Type filter pills */}
      <div className="flex gap-2 flex-wrap mb-6">
        {["all", "madrasah", "hifz_center", "university", "language_school", "online"].map(
          (type) => (
            <Link
              key={type}
              href={type === "all" ? "/institutes" : `/institutes?type=${type}`}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${
                (resolvedParams.type === type) || (!resolvedParams.type && type === "all")
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
              }`}
            >
              {type === "all" ? "All" : INSTITUTE_TYPE_LABELS[type]}
            </Link>
          )
        )}
      </div>

      <div className="mb-6">
        <Suspense>
          <DirectoryFilters
            currentDivision={resolvedParams.division}
            currentDistrict={resolvedParams.district}
            currentSearch={resolvedParams.search}
          />
        </Suspense>
      </div>

      {/* Grid */}
      {!institutes?.length ? (
        <div className="text-center py-16">
          <span className="text-5xl">🏫</span>
          <p className="text-muted-foreground mt-4">No institutes found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {institutes.map((inst) => {
            const division = Array.isArray(inst.division) ? inst.division[0] : inst.division;
            const district = Array.isArray(inst.district) ? inst.district[0] : inst.district;
            const area = Array.isArray(inst.area) ? inst.area[0] : inst.area;
            return (
            <Link
              key={inst.id}
              href={`/institutes/${division?.slug ?? "bangladesh"}/${district?.slug ?? "unknown"}/${inst.slug}`}
              className="group block"
            >
              <article className="rounded-xl border bg-card overflow-hidden card-hover">
                <div className="relative h-48 bg-muted">
                  {inst.cover_image_url ? (
                    <Image
                      src={inst.cover_image_url}
                      alt={inst.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
                      <span className="text-4xl opacity-30">🏫</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <Badge variant="secondary" className="text-xs bg-white/90">
                      {INSTITUTE_TYPE_LABELS[inst.institute_type]}
                    </Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold group-hover:text-primary transition-colors">
                    {inst.name}
                  </h3>
                  {inst.name_bn && (
                    <p className="text-sm text-muted-foreground text-bengali mt-0.5">
                      {inst.name_bn}
                    </p>
                  )}
                  {(area || district) && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {[area?.name, district?.name]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
