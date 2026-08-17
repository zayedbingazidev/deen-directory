import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/utils";
import { Eye } from "lucide-react";

export const runtime = 'edge';

interface PageProps {
  searchParams: Promise<{ status?: string }>;
}

const TABS = [
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
];

export default async function SubmissionsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();

  const status = resolvedParams.status === "rejected" ? "rejected" : "pending";

  const { data: submissions, error } = await supabase
    .from("submissions")
    .select(`
      id, entity_type, action, proposed_data, status, created_at,
      reviewer_notes, submitter_name, submitter_email,
      submitter:profiles!submitted_by(full_name, email)
    `)
    .eq("status", status)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Submissions</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Review contributor submissions and save them as drafts to continue editing
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {TABS.map((tab) => (
          <a
            key={tab.value}
            href={`/admin/submissions?status=${tab.value}`}
            className={`px-4 py-2 -mb-px text-sm font-medium border-b-2 transition-colors ${
              status === tab.value
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </a>
        ))}
      </div>

      {error && (
        <p className="text-destructive text-sm">Error: {error.message}</p>
      )}

      {!error && (!submissions || submissions.length === 0) && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No {status} submissions
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {submissions?.map((sub) => {
          const proposed = (sub.proposed_data ?? {}) as Record<string, string>;
          type Submitter = { full_name: string | null; email: string | null };
          const submitter = Array.isArray(sub.submitter)
            ? (sub.submitter[0] as Submitter | undefined)
            : (sub.submitter as Submitter | null);
          const submitterName =
            submitter?.full_name ??
            submitter?.email ??
            (sub.submitter_name as string | null) ??
            (sub.submitter_email as string | null) ??
            "Anonymous";

          return (
            <Card key={sub.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs capitalize">
                        {sub.entity_type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{timeAgo(sub.created_at)}</span>
                    </div>
                    <p className="font-medium truncate">
                      {proposed.name ?? "Unnamed submission"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      by {submitterName}
                    </p>
                    {sub.reviewer_notes && (
                      <p className="text-xs text-muted-foreground mt-2 italic">
                        Note: {sub.reviewer_notes}
                      </p>
                    )}
                  </div>

                  <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
                    <Link href={`/admin/submissions/${sub.id}`}>
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
