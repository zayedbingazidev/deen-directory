"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Loader2, MapPin, Phone, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/hooks/use-toast";

interface Props {
  submissionId: string;
  entityType: string;
  data: Record<string, string>;
  status: string;
}

function Field({ label, value }: { label: string; value: string | undefined }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-0.5">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  );
}

function LinkField({ label, value }: { label: string; value: string | undefined }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-0.5">{label}</p>
      <a href={value} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline truncate block">
        {value}
      </a>
    </div>
  );
}

export function SubmissionPreview({ submissionId, entityType, data, status }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const isPending = status === "pending";
  const isRejected = status === "rejected";

  const handleSaveAsDraft = async () => {
    setLoading("draft");
    try {
      const res = await fetch(`/api/submissions/${submissionId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposed_data: data }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed");
      }
      const result = await res.json();
      toast({ title: "Saved as draft", description: "Continue editing from the entity page." });
      router.push(result.edit_path ?? "/admin/submissions");
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
      setLoading(null);
    }
  };

  const handleReject = async () => {
    setLoading("reject");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(null); return; }

    const { error } = await supabase
      .from("submissions")
      .update({ status: "rejected", reviewed_by: user.id, reviewed_at: new Date().toISOString() })
      .eq("id", submissionId);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Submission rejected" });
      router.push("/admin/submissions");
      router.refresh();
    }
    setLoading(null);
  };

  const hasContact = data.phone || data.email || data.website || data.facebook || data.twitter || data.youtube;

  return (
    <div className="space-y-5">
      {/* Basic info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field label="Name" value={data.name} />
          <Field label="Bengali name" value={data.name_bn} />
          {entityType === "mosque" && <Field label="Arabic name" value={data.name_ar} />}
          {entityType === "institute" && <Field label="Institute type" value={data.institute_type} />}
          {entityType === "speaker" && <Field label="Expertise" value={data.expertise_text} />}
          <Field
            label={entityType === "speaker" ? "Biography" : "Description"}
            value={entityType === "speaker" ? data.bio : data.description}
          />
        </CardContent>
      </Card>

      {/* Location */}
      {entityType !== "speaker" && (data.address || data.latitude || data.longitude) && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Address" value={data.address} />
            {(data.latitude || data.longitude) && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Latitude" value={data.latitude} />
                <Field label="Longitude" value={data.longitude} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Contact & Links */}
      {hasContact && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Contact & Links
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Field label="Phone" value={data.phone} />
            <Field label="Email" value={data.email} />
            <LinkField label="Website" value={data.website} />
            <LinkField label="Facebook" value={data.facebook} />
            <LinkField label="Twitter / X" value={data.twitter} />
            <LinkField label="YouTube" value={data.youtube} />
          </CardContent>
        </Card>
      )}

      {/* Submitter notes */}
      {data.submitter_notes && (
        <Card className="border-dashed">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
              Submitter notes
            </p>
            <p className="text-sm italic text-muted-foreground">&ldquo;{data.submitter_notes}&rdquo;</p>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      {(isPending || isRejected) && (
        <div className="flex gap-3 pt-1">
          <Button
            onClick={handleSaveAsDraft}
            disabled={!!loading || !data.name}
            className="gap-2"
          >
            {loading === "draft" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            {isRejected ? "Move to Draft" : "Save as Draft"}
          </Button>

          {isPending && (
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!!loading}
              className="gap-2"
            >
              {loading === "reject" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              Reject
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
