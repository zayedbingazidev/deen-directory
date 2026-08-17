// ============================================================
// API — MOSQUE (Individual)
// GET    /api/mosques/[id] — Fetch a single mosque
// PUT    /api/mosques/[id] — Update a mosque
// DELETE /api/mosques/[id] — Delete a mosque
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { MosqueFormSchema } from "@/lib/validations";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("mosques")
    .select(`
      *,
      division:divisions(*),
      district:districts(*),
      area:areas(*),
      prayer_times:mosque_prayer_times(*),
      jummah_times:mosque_jummah_times(*),
      photos(*)
    `)
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (Array.isArray(data.jummah_times)) {
    data.jummah_times.sort((a: { slot: number }, b: { slot: number }) => a.slot - b.slot);
  }
  if (Array.isArray(data.photos)) {
    data.photos.sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order);
  }

  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = MosqueFormSchema.partial().safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();

  const { data, error } = await adminClient
    .from("mosques")
    .update({ ...result.data, updated_by: user.id })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminClient.from("activity_logs").insert({
    user_id: user.id,
    action: "updated",
    entity_type: "mosque",
    entity_id: id,
    entity_name: data.name,
  });

  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminClient = createAdminClient();

  const { data: mosque } = await adminClient
    .from("mosques")
    .select("name")
    .eq("id", id)
    .single();

  const { error } = await adminClient
    .from("mosques")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await adminClient.from("activity_logs").insert({
    user_id: user.id,
    action: "deleted",
    entity_type: "mosque",
    entity_id: id,
    entity_name: mosque?.name ?? "Unknown",
  });

  return NextResponse.json({ success: true });
}

export const runtime = 'edge';
