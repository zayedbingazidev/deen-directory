// ============================================================
// INSTITUTE DETAIL PAGE
// ============================================================

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail, Globe, Facebook, ExternalLink, AlertTriangle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MosqueMap } from "@/components/maps/MosqueMap";
import { PhotoGallery } from "@/components/common/PhotoGallery";

export const runtime = 'edge';

interface PageProps {
  params: Promise<{ division: string; district: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("institutes")
    .select("name, description")
    .eq("slug", slug)
    .single();
  if (!data) return { title: "Not Found" };
  return {
    title: data.name,
    description: data.description ?? `Information about ${data.name}`,
  };
}

export default async function InstituteDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: institute, error } = await supabase
    .from("institutes")
    .select(`
      *,
      division:divisions(id, name, slug),
      district:districts(id, name, slug),
      area:areas(id, name, slug),
      programs:institute_programs(*)
    `)
    .eq("slug", slug)
    .single();

  if (error || !institute) notFound();

  const { data: photos } = await supabase
    .from("photos")
    .select("*")
    .eq("entity_type", "institute")
    .eq("entity_id", institute.id)
    .order("sort_order");

  const INSTITUTE_TYPE_LABELS: Record<string, string> = {
    madrasah: "Madrasah", university: "University", hifz_center: "Hifz Center",
    language_school: "Language School", online: "Online", other: "Other",
  };

  return (
    <div className="min-h-screen">
        {institute.status !== "published" && (
          <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2.5 flex items-center gap-2 text-yellow-800 text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              This institute is <strong>{institute.status.replace("_", " ")}</strong> and not visible to the public.{" "}
              <a href="/admin/institutes" className="underline font-medium">Publish it from the admin panel.</a>
            </span>
          </div>
        )}
      {/* Hero */}
      <div className="relative h-64 md:h-80 bg-muted overflow-hidden">
        {institute.cover_image_url ? (
          <Image
            src={institute.cover_image_url}
            alt={institute.name}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
            <span className="text-8xl opacity-20">🏫</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-6 left-6">
          <Badge variant="secondary" className="text-xs bg-white/90 mb-2">
            {INSTITUTE_TYPE_LABELS[institute.institute_type]}
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold text-white">{institute.name}</h1>
          {institute.name_bn && (
            <p className="text-bengali text-white/90 mt-1">{institute.name_bn}</p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-muted-foreground mb-6">
          <Link href="/institutes" className="hover:text-foreground">Institutes</Link>
          {institute.division && (
            <><span className="mx-1.5">/</span>
            <Link href={`/institutes?division=${institute.division.slug}`} className="hover:text-foreground">
              {institute.division.name}
            </Link></>
          )}
          <span className="mx-1.5">/</span>
          <span className="text-foreground font-medium">{institute.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2 space-y-8">
            {institute.description && (
              <section>
                <h2 className="text-xl font-semibold mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {institute.description}
                </p>
              </section>
            )}

            {/* Programs */}
            {institute.programs?.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold mb-4">Programs & Courses</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {institute.programs.map((prog: {
                    id: string; name: string; description: string | null;
                    duration: string | null; language: string | null;
                  }) => (
                    <Card key={prog.id}>
                      <CardContent className="p-4">
                        <p className="font-semibold text-sm">{prog.name}</p>
                        {prog.duration && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Duration: {prog.duration}
                          </p>
                        )}
                        {prog.language && (
                          <Badge variant="secondary" className="text-xs mt-2">
                            {prog.language}
                          </Badge>
                        )}
                        {prog.description && (
                          <p className="text-xs text-muted-foreground mt-2">
                            {prog.description}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {photos && photos.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold mb-4">Gallery</h2>
                <PhotoGallery photos={photos} />
              </section>
            )}

            {institute.latitude && institute.longitude && (
              <section>
                <h2 className="text-xl font-semibold mb-4">Location</h2>
                <MosqueMap
                  latitude={institute.latitude}
                  longitude={institute.longitude}
                  name={institute.name}
                  address={institute.address}
                />
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Contact</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {institute.address && (
                  <div className="flex gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Address</p>
                      <p className="text-sm text-muted-foreground">{institute.address}</p>
                    </div>
                  </div>
                )}
                {institute.phone && (
                  <div className="flex gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Phone</p>
                      <a href={`tel:${institute.phone}`} className="text-sm text-primary hover:underline">
                        {institute.phone}
                      </a>
                    </div>
                  </div>
                )}
                {institute.email && (
                  <div className="flex gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <a href={`mailto:${institute.email}`} className="text-sm text-primary hover:underline">
                        {institute.email}
                      </a>
                    </div>
                  </div>
                )}
                {institute.website && (
                  <div className="flex gap-3">
                    <Globe className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <a
                      href={institute.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      Visit website
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
