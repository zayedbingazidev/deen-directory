// ============================================================
// MOSQUE DETAIL PAGE
// URL: /mosques/[division]/[district]/[slug]
// Fully server-rendered for SEO. Mapbox map is client-side.
// ============================================================

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin, Phone, Mail, Globe, Clock, Facebook, Youtube, ExternalLink, AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MosqueMap } from "@/components/maps/MosqueMap";
import { PhotoGallery } from "@/components/common/PhotoGallery";
import { PRAYER_NAMES } from "@/lib/utils";

export const runtime = 'edge';

interface PageProps {
  params: Promise<{
    division: string;
    district: string;
    slug: string;
  }>;
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: mosque } = await supabase
    .from("mosques")
    .select("name, name_bn, description, cover_image_url")
    .eq("slug", slug)
    .single();

  if (!mosque) return { title: "Mosque Not Found" };

  return {
    title: mosque.name,
    description:
      mosque.description ??
      `${mosque.name} — Find prayer times, location, and information.`,
    openGraph: {
      title: mosque.name,
      description: mosque.description ?? `Information about ${mosque.name}`,
      images: mosque.cover_image_url ? [mosque.cover_image_url] : [],
    },
  };
}

export default async function MosqueDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  // Single query with all related data
  const { data: mosque, error } = await supabase
    .from("mosques")
    .select(`
      *,
      division:divisions(id, name, name_bn, slug),
      district:districts(id, name, name_bn, slug),
      area:areas(id, name, name_bn, slug),
      prayer_times:mosque_prayer_times(*),
      jummah_times:mosque_jummah_times(*),
      classes(*)
    `)
    .eq("slug", slug)
    .single();

  if (error || !mosque) notFound();

  // Photos use a polymorphic table (entity_type + entity_id) — no direct FK, must query separately
  const { data: photos } = await supabase
    .from("photos")
    .select("*")
    .eq("entity_type", "mosque")
    .eq("entity_id", mosque.id)
    .order("sort_order");

  // Sort relations that had ORDER BY in the select (not supported in JS client)
  if (Array.isArray(mosque.jummah_times)) {
    mosque.jummah_times.sort((a: { slot: number }, b: { slot: number }) => a.slot - b.slot);
  }
  if (Array.isArray(mosque.classes)) {
    mosque.classes = mosque.classes.filter((c: { status: string }) => c.status === "published");
  }

  // JSON-LD structured data for Google Search
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MosqueOrPlaceOfWorship",
    name: mosque.name,
    description: mosque.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: mosque.address,
      addressLocality: mosque.area?.name ?? mosque.district?.name,
      addressRegion: mosque.division?.name,
      addressCountry: "BD",
    },
    ...(mosque.latitude && mosque.longitude && {
      geo: {
        "@type": "GeoCoordinates",
        latitude: mosque.latitude,
        longitude: mosque.longitude,
      },
    }),
    telephone: mosque.phone,
    url: mosque.website,
  };

  return (
    <>
      {/* JSON-LD for Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen">
        {/* Draft / unpublished banner */}
        {mosque.status !== "published" && (
          <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2.5 flex items-center gap-2 text-yellow-800 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              This mosque is <strong>{mosque.status.replace("_", " ")}</strong> and not visible to the public.{" "}
              <a href={`/admin/mosques`} className="underline font-medium">Publish it from the admin panel.</a>
            </span>
          </div>
        )}

        {/* Hero Image */}
        <div className="relative h-64 md:h-96 bg-muted overflow-hidden">
          {mosque.cover_image_url ? (
            <Image
              src={mosque.cover_image_url}
              alt={mosque.name}
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100">
              <span className="text-8xl opacity-20">🕌</span>
            </div>
          )}
          {/* Gradient overlay for text legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

          {/* Name overlay */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <h1 className="text-2xl md:text-4xl font-bold drop-shadow-sm">
              {mosque.name}
            </h1>
            {mosque.name_bn && (
              <p className="text-lg text-bengali opacity-90 mt-1">
                {mosque.name_bn}
              </p>
            )}
            {mosque.name_ar && (
              <p className="text-xl text-arabic opacity-90 mt-1">
                {mosque.name_ar}
              </p>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="text-sm text-muted-foreground mb-6">
            <ol className="flex items-center gap-1.5 flex-wrap">
              <li><Link href="/mosques" className="hover:text-foreground">Mosques</Link></li>
              <li>/</li>
              {mosque.division && (
                <>
                  <li>
                    <Link
                      href={`/mosques?division=${mosque.division.slug}`}
                      className="hover:text-foreground"
                    >
                      {mosque.division.name}
                    </Link>
                  </li>
                  <li>/</li>
                </>
              )}
              {mosque.district && (
                <>
                  <li>
                    <Link
                      href={`/mosques?district=${mosque.district.slug}`}
                      className="hover:text-foreground"
                    >
                      {mosque.district.name}
                    </Link>
                  </li>
                  <li>/</li>
                </>
              )}
              <li className="text-foreground font-medium">{mosque.name}</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content — left 2/3 */}
            <div className="lg:col-span-2 space-y-8">

              {/* About */}
              {mosque.description && (
                <section>
                  <h2 className="text-xl font-semibold mb-3">About</h2>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {mosque.description}
                  </p>
                </section>
              )}

              {/* Prayer Times */}
              {mosque.prayer_times && (
                <section>
                  <h2 className="text-xl font-semibold mb-4">Prayer Times</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {PRAYER_NAMES.map(({ key, label, icon }) => {
                      const time = mosque.prayer_times?.[key as keyof typeof mosque.prayer_times];
                      const iqama = mosque.prayer_times?.[`${key}_iqama` as keyof typeof mosque.prayer_times];
                      return (
                        <Card key={key}>
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <span>{icon}</span>
                              <span className="font-medium text-sm">{label}</span>
                            </div>
                            <p className="text-lg font-bold text-primary">
                              {(time as string) || "—"}
                            </p>
                            {iqama && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Iqama: {iqama as string}
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Jummah Times */}
              {mosque.jummah_times && mosque.jummah_times.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold mb-4">
                    Jummah Prayer
                  </h2>
                  <div className="space-y-3">
                    {mosque.jummah_times.map((jummah: {
                      id: string; slot: number; time: string;
                      khateeb: string | null; language: string; notes: string | null;
                    }) => (
                      <Card key={jummah.id}>
                        <CardContent className="p-4 flex items-center justify-between">
                          <div>
                            <p className="font-semibold">
                              {jummah.slot === 1 ? "1st" : jummah.slot === 2 ? "2nd" : "3rd"} Jummah
                            </p>
                            {jummah.khateeb && (
                              <p className="text-sm text-muted-foreground">
                                Khateeb: {jummah.khateeb}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-primary">
                              {jummah.time}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {jummah.language}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {/* Classes */}
              {mosque.classes && mosque.classes.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold mb-4">
                    Classes &amp; Programs
                  </h2>
                  <div className="space-y-3">
                    {mosque.classes.map((cls: {
                      id: string; name: string; teacher: string | null;
                      schedule: string | null; language: string;
                      description: string | null;
                    }) => (
                      <Card key={cls.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-semibold">{cls.name}</p>
                              {cls.teacher && (
                                <p className="text-sm text-muted-foreground">
                                  Teacher: {cls.teacher}
                                </p>
                              )}
                              {cls.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {cls.description}
                                </p>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              {cls.schedule && (
                                <p className="text-sm font-medium">{cls.schedule}</p>
                              )}
                              <Badge variant="secondary" className="text-xs mt-1">
                                {cls.language}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {/* Photo Gallery */}
              {photos && photos.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold mb-4">Gallery</h2>
                  <PhotoGallery photos={photos} />
                </section>
              )}

              {/* Map */}
              {mosque.latitude && mosque.longitude && (
                <section>
                  <h2 className="text-xl font-semibold mb-4">Location</h2>
                  <MosqueMap
                    latitude={mosque.latitude}
                    longitude={mosque.longitude}
                    name={mosque.name}
                    address={mosque.address}
                  />
                </section>
              )}
            </div>

            {/* Sidebar — right 1/3 */}
            <div className="space-y-6">
              {/* Info Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Location */}
                  {mosque.address && (
                    <div className="flex gap-3">
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Address</p>
                        <p className="text-sm text-muted-foreground">{mosque.address}</p>
                      </div>
                    </div>
                  )}

                  {/* Phone */}
                  {mosque.phone && (
                    <div className="flex gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Phone</p>
                        <a
                          href={`tel:${mosque.phone}`}
                          className="text-sm text-primary hover:underline"
                        >
                          {mosque.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Email */}
                  {mosque.email && (
                    <div className="flex gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <a
                          href={`mailto:${mosque.email}`}
                          className="text-sm text-primary hover:underline"
                        >
                          {mosque.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Website */}
                  {mosque.website && (
                    <div className="flex gap-3">
                      <Globe className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Website</p>
                        <a
                          href={mosque.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline flex items-center gap-1"
                        >
                          Visit website
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Established */}
                  {mosque.established_year && (
                    <div className="flex gap-3">
                      <Clock className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">Established</p>
                        <p className="text-sm text-muted-foreground">
                          {mosque.established_year}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Social Links */}
              {(mosque.facebook || mosque.youtube) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Follow</CardTitle>
                  </CardHeader>
                  <CardContent className="flex gap-3">
                    {mosque.facebook && (
                      <a
                        href={mosque.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Facebook className="h-4 w-4" />
                        Facebook
                      </a>
                    )}
                    {mosque.youtube && (
                      <a
                        href={mosque.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Youtube className="h-4 w-4" />
                        YouTube
                      </a>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Suggest Edit */}
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <p className="text-sm font-medium mb-1">See an error?</p>
                  <p className="text-xs text-muted-foreground mb-3">
                    Help us keep this information accurate.
                  </p>
                  <Link
                    href={`/contribute?type=mosque&id=${mosque.id}&action=edit`}
                    className="text-xs text-primary hover:underline"
                  >
                    Suggest a correction →
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
