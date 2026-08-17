import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { timeAgo } from "@/lib/utils";
import { SubmissionPreview } from "@/components/admin/SubmissionPreview";

export const runtime = 'edge';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SubmissionDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/admin/submissions");

  const { data: submission, error } = await supabase
    .from("submissions")
    .select(`
      *,
      submitter:profiles!submitted_by(full_name, email),
      reviewer:profiles!reviewed_by(full_name)
    `)
    .eq("id", id)
    .single();

  if (error || !submission) notFound();

  const proposed = (submission.proposed_data ?? {}) as Record<string, string>;

  const statusVariant =
    submission.status === "approved" ? "default" :
    submission.status === "rejected" ? "destructive" :
    "secondary";

  return (
    <div className="max-w-2xl space-y-6">
      <Link
        href="/admin/submissions"
        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Back to submissions
      </Link>

      <div>
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="secondary" className="capitalize">{submission.entity_type}</Badge>
          <Badge variant={statusVariant} className="capitalize">
            {submission.status.replace("_", " ")}
          </Badge>
        </div>
        <h1 className="text-2xl font-bold">{proposed.name ?? "Unnamed submission"}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Submitted by{" "}
          {submission.submitter?.full_name ?? submission.submitter?.email ?? "Anonymous"}
          {" · "}
          {timeAgo(submission.created_at)}
        </p>
        {submission.reviewer && submission.reviewed_at && (
          <p className="text-sm text-muted-foreground mt-0.5">
            Reviewed by {submission.reviewer.full_name} · {timeAgo(submission.reviewed_at)}
          </p>
        )}
        {submission.reviewer_notes && (
          <div className="mt-3 p-3 rounded-lg bg-muted text-sm">
            <span className="font-medium">Reviewer notes: </span>
            {submission.reviewer_notes}
          </div>
        )}
      </div>

      <SubmissionPreview
        submissionId={id}
        entityType={submission.entity_type}
        data={proposed}
        status={submission.status}
      />
    </div>
  );
}
