// ============================================================
// STATS BAR
// Displays live counts pulled from the database.
// Pure UI component — data passed as prop from server page.
// ============================================================

import { Building2, GraduationCap, Mic2 } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import type { DirectoryStats } from "@/lib/types/database";

const STAT_ITEMS = [
  {
    key: "mosques" as const,
    label: "Mosques",
    icon: Building2,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    key: "institutes" as const,
    label: "Institutes",
    icon: GraduationCap,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    key: "speakers" as const,
    label: "Speakers",
    icon: Mic2,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

interface StatsBarProps {
  stats: DirectoryStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {STAT_ITEMS.map(({ key, label, icon: Icon, color, bg }) => (
        <div
          key={key}
          className="flex items-center gap-4 p-5 rounded-xl border bg-card"
        >
          <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
            <Icon className={`h-5 w-5 ${color}`} />
          </div>
          <div>
            <p className="text-2xl font-bold leading-none">
              {formatNumber(stats[key])}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
