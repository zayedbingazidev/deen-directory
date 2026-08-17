// ============================================================
// SPEAKER DIRECTORY PAGE
// ============================================================

import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getSpeakerUrl } from "@/lib/utils";
import type { Speaker } from "@/lib/types/database";

export const runtime = 'edge';

export const metadata: Metadata = {
  title: "Islamic Speakers & Khateebs in Bangladesh",
  description: "Find Islamic scholars, speakers, and khateebs across Bangladesh.",
};

interface PageProps {
  searchParams: Promise<{ search?: string; expertise?: string }>;
}

export default async function SpeakersPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("speakers")
    .select("id, name, name_bn, slug, photo_url, expertise, organisations, bio")
    .eq("status", "published")
    .order("name");

  if (resolvedParams.search) {
    query = query.textSearch("search_vector", resolvedParams.search, {
      type: "websearch",
      config: "simple",
    });
  }

  const { data: speakers, count } = await query.limit(50);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Speakers &amp; Khateebs
        </h1>
        <p className="text-muted-foreground">
          {count
            ? `${count} speakers found`
            : "Browse Islamic scholars and khateebs in Bangladesh"}
        </p>
      </div>

      {/* Search */}
      <form className="mb-8 max-w-md">
        <Input
          type="search"
          name="search"
          defaultValue={resolvedParams.search}
          placeholder="Search by name or expertise..."
        />
      </form>

      {/* Grid */}
      {!speakers?.length ? (
        <div className="text-center py-16">
          <span className="text-4xl">👤</span>
          <p className="text-muted-foreground mt-4">No speakers found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {speakers.map((speaker) => (
            <Link
              key={speaker.id}
              href={getSpeakerUrl(speaker.slug)}
              className="group flex flex-col items-center text-center gap-3"
            >
              <div className="relative w-24 h-24 rounded-full overflow-hidden bg-muted ring-2 ring-transparent group-hover:ring-primary/40 transition-all">
                {speaker.photo_url ? (
                  <Image
                    src={speaker.photo_url}
                    alt={speaker.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200">
                    <span className="text-3xl text-emerald-600 font-bold">
                      {speaker.name[0]}
                    </span>
                  </div>
                )}
              </div>
              <div>
                <p className="font-medium text-sm group-hover:text-primary transition-colors leading-tight">
                  {speaker.name}
                </p>
                {speaker.expertise?.[0] && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {speaker.expertise[0]}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
