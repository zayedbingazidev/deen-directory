import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["super_admin", "admin"]);

  if (!roles?.length) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { full_name, email, role, password } = await request.json();

  if (!email || !role || !password || !full_name) {
    return NextResponse.json({ error: "Name, email, role and password are all required" }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  const ALLOWED_ROLES = ["admin", "editor"];
  if (!ALLOWED_ROLES.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Create the auth user with password set immediately — no email needed
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name },
  });

  if (createError) {
    return NextResponse.json({ error: createError.message }, { status: 500 });
  }

  const userId = created.user.id;

  // Ensure profile row exists
  await admin.from("profiles").upsert({
    id: userId,
    email,
    full_name,
  }, { onConflict: "id" });

  // Assign role
  const { error: roleError } = await admin.from("user_roles").upsert({
    user_id: userId,
    role,
    assigned_by: user.id,
  }, { onConflict: "user_id,role" });

  if (roleError) {
    return NextResponse.json({ error: roleError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export const runtime = 'edge';
