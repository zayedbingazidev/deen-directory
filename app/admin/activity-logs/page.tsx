// ============================================================
// ADMIN — ACTIVITY LOGS
// Immutable audit trail of all admin actions.
// ============================================================

import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { timeAgo } from "@/lib/utils";

export const runtime = 'edge';

const ACTION_COLORS: Record<string, string> = {
  created: "bg-emerald-100 text-emerald-700",
  updated: "bg-blue-100 text-blue-700",
  deleted: "bg-red-100 text-red-700",
  published: "bg-purple-100 text-purple-700",
  archived: "bg-gray-100 text-gray-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
  imported: "bg-amber-100 text-amber-700",
  role_assigned: "bg-blue-100 text-blue-700",
  login: "bg-slate-100 text-slate-700",
};

export default async function ActivityLogsPage() {
  const supabase = await createClient();

  const { data: logs, error } = await supabase
    .from("activity_logs")
    .select(`
      *,
      user:profiles(full_name, email, avatar_url)
    `)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Activity Logs</h1>
        <p className="text-muted-foreground mt-1">
          Complete audit trail of all admin actions
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          {error ? (
            <div className="p-6 text-destructive text-sm">{error.message}</div>
          ) : logs && logs.length > 0 ? (
            <div className="divide-y">
              {logs.map((log: {
                id: string;
                action: string;
                entity_type: string | null;
                entity_id: string | null;
                entity_name: string | null;
                metadata: Record<string, unknown>;
                ip_address: string | null;
                created_at: string;
                user: { full_name: string | null; email: string | null } | null;
              }) => (
                <div
                  key={log.id}
                  className="flex items-start gap-4 px-5 py-4 hover:bg-muted/30 transition-colors"
                >
                  {/* Action badge */}
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                      ACTION_COLORS[log.action] ?? "bg-muted text-muted-foreground"
                    }`}
                  >
                    {log.action}
                  </span>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">
                        {log.user?.full_name ?? log.user?.email ?? "System"}
                      </span>
                      {log.entity_name && (
                        <>
                          {" "}
                          <span className="text-muted-foreground">→</span>{" "}
                          <span className="font-medium">{log.entity_name}</span>
                        </>
                      )}
                      {log.entity_type && (
                        <span className="text-muted-foreground text-xs ml-1">
                          ({log.entity_type})
                        </span>
                      )}
                    </p>

                    {/* Metadata */}
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {Object.entries(log.metadata)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(", ")}
                      </p>
                    )}
                  </div>

                  {/* Time */}
                  <p className="text-xs text-muted-foreground shrink-0">
                    {timeAgo(log.created_at)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground text-sm">
              No activity logged yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
