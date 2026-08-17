// ============================================================
// MOSQUE CARD
// Compact card used in the directory listing and homepage.
// ============================================================

import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getMosqueUrl, truncate } from "@/lib/utils";
import type { Mosque } from "@/lib/types/database";

interface MosqueCardProps {
  mosque: Mosque;
}

export function MosqueCard({ mosque }: MosqueCardProps) {
  const href = getMosqueUrl(
    mosque.division?.slug ?? "bangladesh",
    mosque.district?.slug ?? "unknown",
    mosque.slug
  );

  return (
    <Link href={href} className="group block">
      <article className="rounded-xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
        {/* Cover Image */}
        <div className="relative h-48 bg-muted overflow-hidden">
          {mosque.cover_image_url ? (
            <Image
              src={mosque.cover_image_url}
              alt={mosque.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            // Placeholder when no image available
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100">
              <span className="text-4xl opacity-30">🕌</span>
            </div>
          )}
          {/* Status badge — only show if not published (admins see draft/pending) */}
          {mosque.status !== "published" && (
            <div className="absolute top-3 left-3">
              <Badge variant="secondary" className="text-xs">
                {mosque.status.replace("_", " ")}
              </Badge>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-5">
          {/* Mosque name */}
          <h3 className="font-semibold text-base leading-snug mb-1 group-hover:text-primary transition-colors">
            {mosque.name}
          </h3>

          {/* Bengali name */}
          {mosque.name_bn && (
            <p className="text-sm text-muted-foreground text-bengali mb-2">
              {mosque.name_bn}
            </p>
          )}

          {/* Location */}
          {(mosque.area || mosque.district) && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>
                {[mosque.area?.name, mosque.district?.name]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </div>
          )}

          {/* Prayer times preview — show Fajr if available */}
          {mosque.prayer_times?.fajr && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
              <Clock className="h-3 w-3 shrink-0" />
              <span>Fajr: {mosque.prayer_times.fajr}</span>
            </div>
          )}

          {/* Description excerpt */}
          {mosque.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {truncate(mosque.description, 100)}
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}
