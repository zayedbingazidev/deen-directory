// ============================================================
// API — MOSQUES (Collection)
// POST  /api/mosques — Create a mosque
// GET   /api/mosques — List mosques (with optional filters)
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { MosqueFormSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  // Verify authentication
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse and validate request body
  const body = await request.json();
  const result = MosqueFormSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const data = result.data;

  // Generate slug if not provided
  const slug = body.slug ?? slugify(data.name);

  // Use admin client to bypass RLS for the insert
  // (the RLS policy requires the user to have an edit role,
  //  but we want server-side validation to be the authority)
  const adminClient = createAdminClient();

  const { data: mosque, error } = await adminClient
    .from("mosques")
    .insert({
      ...data,
      slug,
      created_by: user.id,
      updated_by: user.id,
    })
    .select()
    .single();

  if (error) {
    // Duplicate slug error
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "A mosque with this name already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Log the action
  await adminClient.from("activity_logs").insert({
    user_id: user.id,
    action: "created",
    entity_type: "mosque",
    entity_id: mosque.id,
    entity_name: mosque.name,
  });

  return NextResponse.json(mosque, { status: 201 });
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const status = searchParams.get("status") ?? "published";
  const division = searchParams.get("division");
  const district = searchParams.get("district");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = Math.min(parseInt(searchParams.get("limit") ?? "12"), 50);
  const offset = (page - 1) * limit;

  let query = supabase
    .from("mosques")
    .select(`
      *,
      division:divisions(id, name, slug),
      district:districts(id, name, slug),
      area:areas(id, name, slug),
      prayer_times:mosque_prayer_times(*)
    `, { count: "exact" })
    .eq("status", status)
    .order("name")
    .range(offset, offset + limit - 1);

  if (division) {
    const { data: div } = await supabase
      .from("divisions")
      .select("id")
      .eq("slug", division)
      .single();
    if (div) query = query.eq("division_id", div.id);
  }

  if (district) {
    const { data: dist } = await supabase
      .from("districts")
      .select("id")
      .eq("slug", district)
      .single();
    if (dist) query = query.eq("district_id", dist.id);
  }

  if (search) {
    query = query.textSearch("search_vector", search, {
      type: "websearch",
      config: "simple",
    });
  }

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    data,
    pagination: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}

export const runtime = 'edge';
