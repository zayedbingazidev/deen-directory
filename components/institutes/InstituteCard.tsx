import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getInstituteUrl, truncate } from "@/lib/utils";
import type { Institute } from "@/lib/types/database";

const TYPE_LABELS: Record<string, string> = {
  madrasah: "Madrasah",
  university: "University",
  hifz_center: "Hifz Center",
  language_school: "Language School",
  online: "Online",
  dawah_center: "Dawah Center",
  other: "Institute",
};

interface InstituteCardProps {
  institute: Institute;
}

export function InstituteCard({ institute }: InstituteCardProps) {
  const href = getInstituteUrl(
    institute.division?.slug ?? "bangladesh",
    institute.district?.slug ?? "unknown",
    institute.slug
  );

  return (
    <Link href={href} className="group block">
      <article className="rounded-xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
        {/* Cover Image */}
        <div className="relative h-48 bg-muted overflow-hidden">
          {institute.cover_image_url ? (
            <Image
              src={institute.cover_image_url}
              alt={institute.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-emerald-100">
              <span className="text-4xl opacity-30">🏫</span>
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="secondary" className="text-xs">
              {TYPE_LABELS[institute.institute_type] ?? "Institute"}
            </Badge>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5">
          <h3 className="font-semibold text-base leading-snug mb-1 group-hover:text-primary transition-colors">
            {institute.name}
          </h3>

          {institute.name_bn && (
            <p className="text-sm text-muted-foreground text-bengali mb-2">
              {institute.name_bn}
            </p>
          )}

          {(institute.area || institute.district) && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>
                {[institute.area?.name, institute.district?.name]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </div>
          )}

          {institute.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {truncate(institute.description, 100)}
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}
