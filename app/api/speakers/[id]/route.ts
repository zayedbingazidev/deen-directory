import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { SpeakerFormSchema } from "@/lib/validations";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const result = SpeakerFormSchema.partial().safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from("speakers")
    .update({ ...result.data, updated_by: user.id })
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await adminClient.from("activity_logs").insert({
    user_id: user.id,
    action: "updated",
    entity_type: "speaker",
    entity_id: id,
    entity_name: data.name,
  });

  return NextResponse.json(data);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const adminClient = createAdminClient();
  const { data: speaker } = await adminClient
    .from("speakers")
    .select("name")
    .eq("id", id)
    .single();

  const { error } = await adminClient.from("speakers").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await adminClient.from("activity_logs").insert({
    user_id: user.id,
    action: "deleted",
    entity_type: "speaker",
    entity_id: id,
    entity_name: speaker?.name ?? "Unknown",
  });

  return NextResponse.json({ success: true });
}

export const runtime = 'edge';
