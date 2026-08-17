import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const body = await request.json();
  const { entity_type, proposed_data, submitter_name, submitter_email } = body;

  const ALLOWED_TYPES = ["mosque", "institute", "speaker", "class", "event"];
  if (!entity_type || !ALLOWED_TYPES.includes(entity_type)) {
    return NextResponse.json({ error: "Invalid entity_type" }, { status: 400 });
  }

  if (!proposed_data || typeof proposed_data !== "object" || !proposed_data.name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  if (!submitter_email) {
    return NextResponse.json({ error: "Your email is required" }, { status: 400 });
  }

  // Check if a logged-in user is submitting — link their profile if so
  const { data: { user } } = await supabase.auth.getUser();

  // Use admin client for the insert to bypass RLS (public submissions)
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("submissions")
    .insert({
      submitted_by: user?.id ?? null,
      submitter_name: submitter_name || null,
      submitter_email: submitter_email || null,
      entity_type,
      action: "create",
      status: "pending",
      proposed_data,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ id: data.id }, { status: 201 });
}

export const runtime = 'edge';
