// ============================================================
// ADMIN DASHBOARD
// Overview with live stats and recent activity.
// ============================================================

import { createClient } from "@/lib/supabase/server";
import {
  Building2, GraduationCap, Mic2,
  ClipboardList, TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatNumber, timeAgo } from "@/lib/utils";
import Link from "next/link";

export const runtime = 'edge';

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Fetch all stats in parallel
  const [
    { count: totalMosques },
    { count: publishedMosques },
    { count: draftMosques },
    { count: totalInstitutes },
    { count: totalSpeakers },
    { count: pendingSubmissions },
    { data: recentLogs },
  ] = await Promise.all([
    supabase.from("mosques").select("*", { count: "exact", head: true }),
    supabase.from("mosques").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("mosques").select("*", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("institutes").select("*", { count: "exact", head: true }),
    supabase.from("speakers").select("*", { count: "exact", head: true }),
    supabase.from("submissions").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase
      .from("activity_logs")
      .select("*, user:profiles(full_name, avatar_url)")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const stats = [
    {
      label: "Total Mosques",
      value: totalMosques ?? 0,
      sub: `${publishedMosques ?? 0} published, ${draftMosques ?? 0} draft`,
      icon: Building2,
      href: "/admin/mosques",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Institutes",
      value: totalInstitutes ?? 0,
      icon: GraduationCap,
      href: "/admin/institutes",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Speakers",
      value: totalSpeakers ?? 0,
      icon: Mic2,
      href: "/admin/speakers",
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Pending Submissions",
      value: pendingSubmissions ?? 0,
      icon: ClipboardList,
      href: "/admin/submissions",
      color: "text-amber-600",
      bg: "bg-amber-50",
      alert: (pendingSubmissions ?? 0) > 0,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Overview of your Deen Directory content
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, sub, icon: Icon, href, color, bg, alert }) => (
          <Link key={label} href={href}>
            <Card className="card-hover cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  {alert && (
                    <Badge variant="destructive" className="text-xs">
                      Action needed
                    </Badge>
                  )}
                </div>
                <p className="text-3xl font-bold">{formatNumber(value)}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
                {sub && (
                  <p className="text-xs text-muted-foreground mt-1">{sub}</p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { href: "/admin/mosques/new", label: "Add Mosque", icon: Building2 },
            { href: "/admin/institutes/new", label: "Add Institute", icon: GraduationCap },
            { href: "/admin/speakers/new", label: "Add Speaker", icon: Mic2 },
            { href: "/admin/import", label: "Bulk Import", icon: TrendingUp },
          ].map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <Card className="card-hover cursor-pointer">
                <CardContent className="p-4 flex items-center gap-3">
                  <Icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{label}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <Link href="/admin/activity-logs" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>

        <Card>
          <CardContent className="p-0">
            {recentLogs && recentLogs.length > 0 ? (
              <div className="divide-y">
                {recentLogs.map((log: {
                  id: string; action: string; entity_type: string | null;
                  entity_name: string | null; created_at: string;
                  user: { full_name: string | null } | null;
                }) => (
                  <div key={log.id} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">
                          {log.user?.full_name ?? "System"}
                        </span>{" "}
                        <span className="text-muted-foreground">{log.action}</span>{" "}
                        {log.entity_name && (
                          <span className="font-medium">{log.entity_name}</span>
                        )}
                        {log.entity_type && (
                          <span className="text-muted-foreground"> ({log.entity_type})</span>
                        )}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground shrink-0">
                      {timeAgo(log.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center text-muted-foreground text-sm">
                No activity yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
