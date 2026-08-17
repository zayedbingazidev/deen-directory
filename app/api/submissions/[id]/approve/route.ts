import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify the user has an admin/editor role
  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const allowedRoles = ["super_admin", "admin", "editor"];
  const userRoles = roles?.map((r: { role: string }) => r.role) ?? [];
  if (!userRoles.some((r) => allowedRoles.includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Fetch the submission
  const { data: submission, error: fetchError } = await supabase
    .from("submissions")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !submission) {
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  }

  if (submission.status !== "pending" && submission.status !== "rejected") {
    return NextResponse.json({ error: "Submission cannot be approved in its current state" }, { status: 409 });
  }

  // Caller may pass edited proposed_data in the request body; otherwise use stored data
  const body = await request.json().catch(() => ({}));
  const proposed_data: Record<string, unknown> = body.proposed_data ?? submission.proposed_data;
  const reviewer_notes: string | null = body.reviewer_notes ?? null;

  const admin = createAdminClient();
  const { entity_type } = submission;

  // Map entity_type → table name
  const TABLE_MAP: Record<string, string> = {
    mosque: "mosques",
    institute: "institutes",
    speaker: "speakers",
  };

  const table = TABLE_MAP[entity_type];
  let newRecordId: string | null = null;

  if (table) {
    const name = String(proposed_data.name ?? "");
    const insertPayload: Record<string, unknown> = {
      ...proposed_data,
      slug: slugify(name),
      status: "draft",
      // Remove helper fields not meant for DB
      submitter_notes: undefined,
      expertise_text: undefined,
    };

    // Handle speaker expertise_text → tags array
    if (entity_type === "speaker" && proposed_data.expertise_text) {
      insertPayload.tags = String(proposed_data.expertise_text)
        .split(",")
        .map((t: string) => t.trim())
        .filter(Boolean);
    }

    // Clean up undefined keys
    Object.keys(insertPayload).forEach((k) => {
      if (insertPayload[k] === undefined) delete insertPayload[k];
    });

    const { data: newRecord, error: insertError } = await admin
      .from(table)
      .insert(insertPayload)
      .select("id")
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    newRecordId = newRecord?.id ?? null;
  }

  // Mark submission as approved
  const { error: updateError } = await supabase
    .from("submissions")
    .update({
      status: "approved",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      reviewer_notes,
      entity_id: newRecordId,
    })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  const EDIT_PATHS: Record<string, string> = {
    mosque: `/admin/mosques/${newRecordId}`,
    institute: `/admin/institutes/${newRecordId}`,
    speaker: `/admin/speakers/${newRecordId}`,
  };

  return NextResponse.json({
    success: true,
    record_id: newRecordId,
    edit_path: newRecordId ? (EDIT_PATHS[entity_type] ?? "/admin/submissions") : "/admin/submissions",
  });
}

export const runtime = 'edge';
