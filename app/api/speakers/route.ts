// ============================================================
// API — SPEAKERS
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { SpeakerFormSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const result = SpeakerFormSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const slug = body.slug ?? slugify(result.data.name);
  const adminClient = createAdminClient();

  const { data, error } = await adminClient
    .from("speakers")
    .insert({ ...result.data, slug, created_by: user.id, updated_by: user.id })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminClient.from("activity_logs").insert({
    user_id: user.id,
    action: "created",
    entity_type: "speaker",
    entity_id: data.id,
    entity_name: data.name,
  });

  return NextResponse.json(data, { status: 201 });
}

export const runtime = 'edge';
