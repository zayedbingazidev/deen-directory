import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function getCallerRoles(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .in("role", ["admin", "super_admin"]);
  return data?.map((r: { role: string }) => r.role) ?? [];
}

async function getTargetRoles(supabase: Awaited<ReturnType<typeof createClient>>, targetId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", targetId);
  return data?.map((r: { role: string }) => r.role) ?? [];
}

// PUT /api/admin/users/[id] — update name / email
export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id: targetId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const callerRoles = await getCallerRoles(supabase, user.id);
  if (!callerRoles.length) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const isSuperAdmin = callerRoles.includes("super_admin");
  const targetRoles = await getTargetRoles(supabase, targetId);
  const targetIsSuperAdmin = targetRoles.includes("super_admin");

  // Admin cannot edit super admins
  if (!isSuperAdmin && targetIsSuperAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { full_name, email, password } = body;
  const admin = createAdminClient();

  // Update profile name/email if provided
  if (full_name !== undefined || email !== undefined) {
    const profileUpdate: Record<string, string | null> = {};
    if (full_name !== undefined) profileUpdate.full_name = full_name || null;
    if (email) profileUpdate.email = email;

    const { error: profileError } = await admin
      .from("profiles")
      .update(profileUpdate)
      .eq("id", targetId);

    if (profileError) return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  // Update auth record (email and/or password)
  const authUpdate: { email?: string; password?: string } = {};
  if (email) authUpdate.email = email;
  if (password !== undefined && password !== null && password !== "") {
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }
    authUpdate.password = password;
  }

  if (Object.keys(authUpdate).length > 0) {
    const { error: authError } = await admin.auth.admin.updateUserById(targetId, authUpdate);
    if (authError) return NextResponse.json({ error: authError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

// DELETE /api/admin/users/[id] — delete user
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id: targetId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Can't delete yourself
  if (user.id === targetId) {
    return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
  }

  const callerRoles = await getCallerRoles(supabase, user.id);
  if (!callerRoles.length) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const isSuperAdmin = callerRoles.includes("super_admin");
  const targetRoles = await getTargetRoles(supabase, targetId);
  const targetIsSuperAdmin = targetRoles.includes("super_admin");

  // Admin cannot delete super admins
  if (!isSuperAdmin && targetIsSuperAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(targetId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}

export const runtime = 'edge';
