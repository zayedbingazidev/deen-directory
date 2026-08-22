// ============================================================
// SPEAKER GRID
// Server Component — renders speaker cards in a responsive grid.
// ============================================================

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { getSpeakerUrl } from "@/lib/utils";
import type { ContentStatus, Speaker } from "@/lib/types/database";

interface SpeakerGridProps {
  limit?: number;
  status?: ContentStatus;
}

export async function SpeakerGrid({
  limit = 12,
  status = "published",
}: SpeakerGridProps) {
  const supabase = await createClient();

  const { data: speakers, error } = await supabase
    .from("speakers")
    .select("id, name, name_bn, slug, photo_url, expertise, organisations")
    .eq("status", status)
    .order("name")
    .limit(limit);

  if (error || !speakers?.length) {
    return (
      <div className="text-center py-12">
        <span className="text-4xl">👤</span>
        <p className="text-muted-foreground mt-3 text-sm">
          No speakers listed yet.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
      {speakers.map((speaker) => (
        <Link
          key={speaker.id}
          href={getSpeakerUrl(speaker.slug)}
          className="group flex flex-col items-center text-center gap-2"
        >
          {/* Avatar */}
          <div className="relative w-20 h-20 rounded-full overflow-hidden bg-muted ring-2 ring-transparent group-hover:ring-primary/30 transition-all">
            {speaker.photo_url ? (
              <Image
                src={speaker.photo_url}
                alt={speaker.name}
                fill
                className="object-contain"
                sizes="80px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200">
                <span className="text-2xl text-emerald-600">
                  {speaker.name[0]}
                </span>
              </div>
            )}
          </div>

          {/* Name */}
          <p className="text-sm font-medium leading-tight group-hover:text-primary transition-colors">
            {speaker.name}
          </p>

          {/* Top expertise tag */}
          {speaker.expertise?.[0] && (
            <p className="text-xs text-muted-foreground">
              {speaker.expertise[0]}
            </p>
          )}
        </Link>
      ))}
    </div>
  );
}
