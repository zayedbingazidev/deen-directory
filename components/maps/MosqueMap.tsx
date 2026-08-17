import { ExternalLink } from "lucide-react";

interface MosqueMapProps {
  latitude: number;
  longitude: number;
  name: string;
  address?: string | null;
}

export function MosqueMap({ latitude, longitude, name, address }: MosqueMapProps) {
  const delta = 0.008;
  const bbox = `${longitude - delta},${latitude - delta},${longitude + delta},${latitude + delta}`;
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

  return (
    <div className="space-y-2">
      <div className="h-72 rounded-xl overflow-hidden border">
        <iframe
          src={embedUrl}
          title={`Map showing location of ${name}${address ? ` — ${address}` : ""}`}
          width="100%"
          height="100%"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="border-0"
        />
      </div>
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        Open in Google Maps
      </a>
    </div>
  );
}
