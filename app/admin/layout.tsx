import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

export const runtime = 'edge';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login?redirect=/admin");
  }

  // Query roles directly — don't rely on the profile join so that
  // accounts created before the profile trigger still work.
  const { data: userRolesData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = userRolesData?.map((r: { role: string }) => r.role) ?? [];

  const ALLOWED_ROLES = ["super_admin", "admin", "editor"];
  if (!roles.some((r: string) => ALLOWED_ROLES.includes(r))) {
    redirect("/");
  }

  // Fetch profile for display (avatar, name). May be null for old accounts.
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const effectiveProfile = profile ?? {
    id: user.id,
    email: user.email,
    full_name: user.user_metadata?.full_name ?? user.email,
    avatar_url: user.user_metadata?.avatar_url ?? null,
    user_roles: [],
  };

  return (
    <div className="flex h-screen overflow-hidden bg-muted/20">
      <AdminSidebar roles={roles} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader user={effectiveProfile} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
