// ============================================================
// ADMIN — SETTINGS
// Super admin only. Platform configuration.
// ============================================================

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const runtime = 'edge';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "super_admin");

  if (!roles?.length) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Super Admin access required.</p>
      </div>
    );
  }

  // Fetch system stats
  const [
    { count: totalUsers },
    { count: totalMosques },
    { count: publishedMosques },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("mosques").select("*", { count: "exact", head: true }),
    supabase.from("mosques").select("*", { count: "exact", head: true }).eq("status", "published"),
  ]);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Platform configuration</p>
      </div>

      {/* System Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">System Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "Total Users", value: totalUsers ?? 0 },
            { label: "Total Mosques", value: totalMosques ?? 0 },
            { label: "Published Mosques", value: publishedMosques ?? 0 },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <Badge variant="secondary">{value}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Environment */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Environment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "Supabase URL", value: process.env.NEXT_PUBLIC_SUPABASE_URL ? "✓ Configured" : "✗ Missing" },
            { label: "Mapbox Token", value: process.env.NEXT_PUBLIC_MAPBOX_TOKEN ? "✓ Configured" : "✗ Missing" },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className={`text-sm font-medium ${value.startsWith("✓") ? "text-emerald-600" : "text-destructive"}`}>
                {value}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="border-dashed">
        <CardContent className="p-5">
          <p className="text-sm font-medium mb-2">
            To run database migrations:
          </p>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Install Supabase CLI: <code className="text-xs bg-muted px-1 rounded">npm install -g supabase</code></li>
            <li>Link your project: <code className="text-xs bg-muted px-1 rounded">supabase link --project-ref YOUR_REF</code></li>
            <li>Push migrations: <code className="text-xs bg-muted px-1 rounded">supabase db push</code></li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
