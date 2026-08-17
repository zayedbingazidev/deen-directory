// ============================================================
// SPEAKER DETAIL PAGE
// URL: /speakers/[slug]
// ============================================================

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Globe, Facebook, Youtube, ExternalLink,
  Building2, AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMosqueUrl } from "@/lib/utils";

export const runtime = 'edge';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("speakers")
    .select("name, bio, photo_url")
    .eq("slug", slug)
    .single();

  if (!data) return { title: "Speaker Not Found" };

  return {
    title: data.name,
    description: data.bio ?? `Learn about ${data.name}`,
    openGraph: {
      title: data.name,
      images: data.photo_url ? [data.photo_url] : [],
    },
  };
}

export default async function SpeakerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: speaker, error } = await supabase
    .from("speakers")
    .select(`
      *,
      speaker_mosques(
        mosque_id, role, is_primary,
        mosque:mosques(id, name, slug, division:divisions(slug), district:districts(slug))
      )
    `)
    .eq("slug", slug)
    .single();

  if (error || !speaker) notFound();

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {speaker.status !== "published" && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-2.5 flex items-center gap-2 text-yellow-800 text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            This speaker is <strong>{speaker.status.replace("_", " ")}</strong> and not visible to the public.{" "}
            <a href="/admin/speakers" className="underline font-medium">Publish from the admin panel.</a>
          </span>
        </div>
      )}
      {/* Breadcrumb */}
      <nav className="text-sm text-muted-foreground mb-6">
        <Link href="/speakers" className="hover:text-foreground">Speakers</Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground font-medium">{speaker.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Profile header */}
          <div className="flex items-start gap-5">
            {/* Photo */}
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden bg-muted shrink-0">
              {speaker.photo_url ? (
                <Image
                  src={speaker.photo_url}
                  alt={speaker.name}
                  fill
                  className="object-cover"
                  priority
                  sizes="144px"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200">
                  <span className="text-5xl text-emerald-600 font-bold">
                    {speaker.name[0]}
                  </span>
                </div>
              )}
            </div>

            {/* Name + meta */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
                {speaker.name}
              </h1>
              {speaker.name_bn && (
                <p className="text-lg text-bengali text-muted-foreground mt-1">
                  {speaker.name_bn}
                </p>
              )}
              {speaker.name_ar && (
                <p className="text-xl text-arabic text-muted-foreground mt-1">
                  {speaker.name_ar}
                </p>
              )}

              {/* Expertise tags */}
              {speaker.expertise?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {speaker.expertise.map((exp: string) => (
                    <Badge key={exp} variant="secondary" className="text-xs">
                      {exp}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Biography */}
          {speaker.bio && (
            <section>
              <h2 className="text-xl font-semibold mb-3">Biography</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {speaker.bio}
              </p>
            </section>
          )}

          {/* Associated Mosques */}
          {speaker.speaker_mosques?.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Associated Mosques
              </h2>
              <div className="space-y-3">
                {speaker.speaker_mosques.map((sm: {
                  mosque_id: string; role: string; is_primary: boolean;
                  mosque: { id: string; name: string; slug: string; division: { slug: string }[] | null; district: { slug: string }[] | null; }[] | null;
                }) => {
                  const mosque = Array.isArray(sm.mosque) ? sm.mosque[0] : sm.mosque;
                  if (!mosque) return null;
                  const division = Array.isArray(mosque.division) ? mosque.division[0] : mosque.division;
                  const district = Array.isArray(mosque.district) ? mosque.district[0] : mosque.district;
                  return (
                    <Link
                      key={sm.mosque_id}
                      href={getMosqueUrl(
                        division?.slug ?? "bangladesh",
                        district?.slug ?? "unknown",
                        mosque.slug
                      )}
                    >
                      <Card className="card-hover">
                        <CardContent className="p-4 flex items-center justify-between">
                          <p className="font-medium text-sm">{mosque.name}</p>
                          <div className="flex items-center gap-2">
                            {sm.is_primary && (
                              <Badge variant="default" className="text-xs">
                                Primary
                              </Badge>
                            )}
                            <Badge variant="secondary" className="text-xs">
                              {sm.role}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Organisations */}
          {speaker.organisations?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Organisations</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {speaker.organisations.map((org: string) => (
                    <li key={org} className="text-sm text-muted-foreground">
                      • {org}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Links */}
          {(speaker.website || speaker.facebook || speaker.youtube) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {speaker.website && (
                  <a
                    href={speaker.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Globe className="h-4 w-4 shrink-0" />
                    Website
                    <ExternalLink className="h-3 w-3 ml-auto" />
                  </a>
                )}
                {speaker.facebook && (
                  <a
                    href={speaker.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Facebook className="h-4 w-4 shrink-0" />
                    Facebook
                    <ExternalLink className="h-3 w-3 ml-auto" />
                  </a>
                )}
                {speaker.youtube && (
                  <a
                    href={speaker.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Youtube className="h-4 w-4 shrink-0" />
                    YouTube
                    <ExternalLink className="h-3 w-3 ml-auto" />
                  </a>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
