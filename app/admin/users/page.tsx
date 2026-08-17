import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { InviteUserForm } from "@/components/admin/InviteUserForm";
import { UsersTable, type UserRow } from "@/components/admin/UsersTable";

export const runtime = 'edge';

export default async function UsersPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: myRoles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"]);

  if (!myRoles?.length) redirect("/admin");

  const isSuperAdmin = myRoles.some((r: { role: string }) => r.role === "super_admin");

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, created_at, user_roles!user_id(role)")
    .order("created_at", { ascending: false });

  const users: UserRow[] = (profiles ?? []).map((p: {
    id: string;
    full_name: string | null;
    email: string | null;
    created_at: string;
    user_roles: { role: string }[];
  }) => ({
    id: p.id,
    full_name: p.full_name,
    email: p.email,
    created_at: p.created_at,
    roles: p.user_roles?.map((r) => r.role) ?? [],
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="text-muted-foreground mt-1">Manage user accounts and role assignments</p>
        </div>
        <InviteUserForm />
      </div>

      {error && (
        <p className="text-sm text-destructive">{error.message}</p>
      )}

      <Card>
        <CardContent className="p-0">
          <UsersTable
            initialUsers={users}
            currentUserId={user.id}
            callerIsSuperAdmin={isSuperAdmin}
          />
        </CardContent>
      </Card>
    </div>
  );
}
