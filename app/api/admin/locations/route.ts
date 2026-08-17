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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const typeParam = searchParams.get("type");
  const parentId = searchParams.get("parent_id");

  if (!typeParam || !(typeParam in TABLE_MAP)) return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  const type = typeParam as LocationType;

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (supabase.from(TABLE_MAP[type]) as any).select("*").order("name");

  if (type === "district" && parentId) query = query.eq("division_id", parentId);
  if (type === "area" && parentId) query = query.eq("district_id", parentId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(request: NextRequest) {
  const user = await requireAdmin();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const type = body.type as LocationType;
  const { name, name_bn, parent_id } = body;
  if (!TABLE_MAP[type]) return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const admin = createAdminClient();
  const slug = slugify(name.trim());

  const payload: Record<string, unknown> = {
    name: name.trim(),
    name_bn: name_bn?.trim() || name.trim(),
    slug,
  };
  if (type === "district") payload.division_id = parent_id;
  if (type === "area") payload.district_id = parent_id;

  const { data, error } = await (admin.from(TABLE_MAP[type]) as ReturnType<typeof admin.from>)
    .insert(payload)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

export const runtime = 'edge';
