// ============================================================
// HOMEPAGE
// Server Component — fetches statistics from Supabase at
// request time. No client-side JS required for initial render.
// ============================================================

import { Suspense } from "react";
import Link from "next/link";
import { MapPin, Users, GraduationCap, ArrowRight, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HomepageSearch } from "@/components/search/HomepageSearch";
import { StatsBar } from "@/components/common/StatsBar";
import { MosqueGrid } from "@/components/mosques/MosqueGrid";
import { SpeakerGrid } from "@/components/speakers/SpeakerGrid";
import type { DirectoryStats } from "@/lib/types/database";

export const runtime = 'edge';

// Fetch live counts from the database
async function getStats(): Promise<DirectoryStats> {
  const supabase = await createClient();

  const [
    { count: mosques },
    { count: institutes },
    { count: speakers },
  ] = await Promise.all([
    supabase.from("mosques").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("institutes").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("speakers").select("*", { count: "exact", head: true }).eq("status", "published"),
  ]);

  return {
    mosques: mosques ?? 0,
    institutes: institutes ?? 0,
    speakers: speakers ?? 0,
  };
}

async function getDivisionStats() {
  const supabase = await createClient();

  const [{ data: divisions }, { data: mosques }] = await Promise.all([
    supabase.from("divisions").select("id, name, slug").order("name"),
    supabase.from("mosques").select("division_id").eq("status", "published"),
  ]);

  const countMap: Record<string, number> = {};
  for (const m of mosques ?? []) {
    if (m.division_id) countMap[m.division_id] = (countMap[m.division_id] ?? 0) + 1;
  }

  return (divisions ?? []).map((div) => ({
    ...div,
    mosque_count: countMap[div.id] ?? 0,
  }));
}

export default async function Homepage() {
  const [stats, divisionStats] = await Promise.all([getStats(), getDivisionStats()]);

  return (
    <div>
      {/* ============================================================
          HERO SECTION
          ============================================================ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white">
        {/* Decorative background pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl mx-auto text-center">
            {/* Tagline */}
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm mb-6">
              <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              <span>Bangladesh&apos;s Most Comprehensive Islamic Directory</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-6">
              Find Mosques, Institutes
              <span className="block text-emerald-300 mt-1">
                & Speakers Near You
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg text-emerald-100 mb-10 max-w-xl mx-auto">
              Discover Islamic resources across all 64 districts of Bangladesh.
              Search in English, Bengali, or Arabic.
            </p>

            {/* Search */}
            <Suspense>
              <HomepageSearch />
            </Suspense>

            {/* Quick links */}
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {[
                "Mosques in Dhaka",
                "Mosques in Chittagong",
                "Hifz Centers",
                "Islamic Speakers",
              ].map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="text-xs bg-white/10 hover:bg-white/20 rounded-full px-3 py-1 transition-colors"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
          >
            <path
              d="M0 48h1440V24C1200 48 960 0 720 0S240 48 0 24v24z"
              fill="hsl(var(--background))"
            />
          </svg>
        </div>
      </section>

      {/* ============================================================
          STATISTICS BAR
          ============================================================ */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <StatsBar stats={stats} />
        </div>
      </section>

      {/* ============================================================
          MOSQUES SECTION
          ============================================================ */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Mosques
              </h2>
              <p className="text-muted-foreground mt-1">
                Find masjids across Bangladesh
              </p>
            </div>
            <Link href="/mosques">
              <Button variant="outline" className="gap-2">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <Suspense fallback={<MosqueGridSkeleton />}>
            <MosqueGrid limit={6} status="published" />
          </Suspense>
        </div>
      </section>

      {/* ============================================================
          INSTITUTES SECTION
          ============================================================ */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Islamic Institutes
              </h2>
              <p className="text-muted-foreground mt-1">
                Madrasahs, universities, and hifz centers
              </p>
            </div>
            <Link href="/institutes">
              <Button variant="outline" className="gap-2">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Institute quick-filter cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { type: "madrasah", label: "Madrasahs" },
              { type: "hifz_center", label: "Hifz Centers" },
              { type: "university", label: "Universities" },
              { type: "online", label: "Online" },
            ].map(({ type, label }) => (
              <Link key={type} href={`/institutes?type=${type}`}>
                <Card className="card-hover cursor-pointer">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <GraduationCap className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-medium text-sm">{label}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SPEAKERS SECTION
          ============================================================ */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Speakers &amp; Khateebs
              </h2>
              <p className="text-muted-foreground mt-1">
                Find scholars and speakers giving lectures near you
              </p>
            </div>
            <Link href="/speakers">
              <Button variant="outline" className="gap-2">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <Suspense fallback={<SpeakerGridSkeleton />}>
            <SpeakerGrid limit={6} status="published" />
          </Suspense>
        </div>
      </section>

      {/* ============================================================
          BROWSE BY DIVISION
          ============================================================ */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              Browse by Division
            </h2>
            <p className="text-muted-foreground">
              Explore Islamic resources in every division of Bangladesh
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {divisionStats.map((division) => (
              <Link
                key={division.slug}
                href={`/mosques?division=${division.slug}`}
              >
                <Card className="card-hover cursor-pointer overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold">{division.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {division.mosque_count} {division.mosque_count === 1 ? "mosque" : "mosques"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          CTA — CONTRIBUTE
          ============================================================ */}
      <section className="py-16 bg-emerald-950 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Users className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">
            Know a Mosque Not Listed?
          </h2>
          <p className="text-emerald-200 mb-8 max-w-md mx-auto">
            Help us build the most complete Islamic directory in Bangladesh.
            Anyone can submit a mosque, institute, or speaker for review.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/contribute">
              <Button
                size="lg"
                className="bg-emerald-500 hover:bg-emerald-400 text-white border-0"
              >
                Add a Mosque
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// Skeleton loaders shown while data loads
function MosqueGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card overflow-hidden">
          <div className="skeleton h-48 w-full" />
          <div className="p-5 space-y-3">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SpeakerGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-3">
          <div className="skeleton w-20 h-20 rounded-full" />
          <div className="skeleton h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
