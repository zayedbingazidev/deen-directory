import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

type LocationType = "division" | "district" | "area";

const TABLE_MAP: Record<LocationType, string> = {
  division: "divisions",
  district: "districts",
  area: "areas",
};

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"]);
  return data?.length ? user : null;
}

interface RouteParams { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const type = body.type as LocationType;
  const { name, name_bn } = body;
  if (!TABLE_MAP[type]) return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const admin = createAdminClient();
  const { data, error } = await (admin.from(TABLE_MAP[type]) as ReturnType<typeof admin.from>)
    .update({ name: name.trim(), name_bn: name_bn?.trim() || name.trim(), slug: slugify(name.trim()) })
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const typeParam = searchParams.get("type");
  if (!typeParam || !(typeParam in TABLE_MAP)) return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  const type = typeParam as LocationType;

  const admin = createAdminClient();
  const { error } = await (admin.from(TABLE_MAP[type]) as ReturnType<typeof admin.from>)
    .delete()
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export const runtime = 'edge';
