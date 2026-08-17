"use client";

import { useState } from "react";
import { Pencil, Trash2, X, Check, Loader2, Eye, EyeOff, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/lib/hooks/use-toast";
import { getRoleLabel, timeAgo, cn } from "@/lib/utils";

export type UserRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  created_at: string;
  roles: string[];
};

interface Props {
  initialUsers: UserRow[];
  currentUserId: string;
  callerIsSuperAdmin: boolean;
}

type RowMode = "idle" | "edit" | "password" | "delete";

export function UsersTable({ initialUsers, currentUserId, callerIsSuperAdmin }: Props) {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [rowMode, setRowMode] = useState<Record<string, RowMode>>({});
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [roleLoadingId, setRoleLoadingId] = useState<string | null>(null);

  const mode = (id: string): RowMode => rowMode[id] ?? "idle";
  const setMode = (id: string, m: RowMode) => setRowMode((prev) => ({ ...prev, [id]: m }));

  const startEdit = (user: UserRow) => {
    setEditName(user.full_name ?? "");
    setEditEmail(user.email ?? "");
    setMode(user.id, "edit");
  };

  const startPassword = (userId: string) => {
    setNewPassword("");
    setShowPassword(false);
    setMode(userId, "password");
  };

  const cancel = (userId: string) => {
    setMode(userId, "idle");
    setNewPassword("");
  };

  // Save name + email only
  const saveEdit = async (userId: string) => {
    setLoadingId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: editName, email: editEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Update failed");

      setUsers((prev) =>
        prev.map((u) => u.id === userId ? { ...u, full_name: editName, email: editEmail } : u)
      );
      setMode(userId, "idle");
      toast({ title: "User updated" });
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setLoadingId(null);
    }
  };

  // Save password only
  const savePassword = async (userId: string) => {
    if (!newPassword) {
      toast({ title: "Enter a password", variant: "destructive" });
      return;
    }
    if (newPassword.length < 8) {
      toast({ title: "Password too short", description: "Must be at least 8 characters.", variant: "destructive" });
      return;
    }
    setLoadingId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Password update failed");

      setMode(userId, "idle");
      setNewPassword("");
      toast({ title: "Password updated" });
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setLoadingId(null);
    }
  };

  const deleteUser = async (userId: string) => {
    setLoadingId(userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    setMode(userId, "idle");
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      toast({ title: "User deleted" });
    } catch (err) {
      setUsers(initialUsers);
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setLoadingId(null);
    }
  };

  const switchRole = async (userId: string, currentRoles: string[], newRole: "admin" | "editor") => {
    if (currentRoles.includes(newRole)) return;
    setRoleLoadingId(userId);
    setUsers((prev) =>
      prev.map((u) => u.id === userId ? { ...u, roles: [newRole] } : u)
    );
    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      for (const oldRole of currentRoles) {
        if (oldRole === "super_admin") continue;
        await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", oldRole);
      }
      const { error } = await supabase.from("user_roles").upsert(
        { user_id: userId, role: newRole, assigned_by: user.id },
        { onConflict: "user_id,role" }
      );
      if (error) throw new Error(error.message);
      toast({ title: `Role changed to ${getRoleLabel(newRole)}` });
    } catch (err) {
      setUsers(initialUsers);
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setRoleLoadingId(null);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left px-5 py-3 font-medium text-muted-foreground">User</th>
            <th className="text-left px-5 py-3 font-medium text-muted-foreground hidden md:table-cell">Joined</th>
            <th className="text-left px-5 py-3 font-medium text-muted-foreground">Role</th>
            <th className="px-5 py-3 font-medium text-muted-foreground text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const isSuperAdminTarget = user.roles.includes("super_admin");
            const canAct = callerIsSuperAdmin || !isSuperAdminTarget;
            const isLoading = loadingId === user.id;
            const isRoleLoading = roleLoadingId === user.id;
            const currentMode = mode(user.id);

            return (
              <tr
                key={user.id}
                className={cn(
                  "transition-colors",
                  currentMode === "edit" || currentMode === "password" ? "bg-muted/40" : "hover:bg-muted/20",
                  currentMode === "delete" && "bg-destructive/5"
                )}
              >
                {/* User info */}
                <td className="px-5 py-4">
                  {currentMode === "edit" ? (
                    <div className="flex flex-col gap-2 max-w-xs">
                      <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Full name" className="h-8 text-xs" autoFocus />
                      <Input value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="Email" type="email" className="h-8 text-xs" />
                    </div>
                  ) : currentMode === "password" ? (
                    <div className="flex flex-col gap-1 max-w-xs">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Set new password for <span className="text-foreground">{user.full_name ?? user.email}</span></p>
                      <div className="relative">
                        <Input
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Min 8 characters"
                          type={showPassword ? "text" : "password"}
                          className="h-8 text-xs pr-8"
                          autoFocus
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium">{user.full_name ?? "No name"}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  )}
                </td>

                {/* Joined */}
                <td className="px-5 py-4 hidden md:table-cell text-muted-foreground text-xs">
                  {timeAgo(user.created_at)}
                </td>

                {/* Role */}
                <td className="px-5 py-4">
                  {isSuperAdminTarget ? (
                    <Badge className="text-xs">Super Admin</Badge>
                  ) : canAct ? (
                    <div className="flex gap-1 rounded-lg border border-input p-0.5 w-fit">
                      {(["admin", "editor"] as const).map((role) => {
                        const active = user.roles.includes(role);
                        return (
                          <button
                            key={role}
                            type="button"
                            disabled={isRoleLoading || active}
                            onClick={() => switchRole(user.id, user.roles, role)}
                            className={cn(
                              "px-3 py-1 rounded-md text-xs font-medium transition-all",
                              active
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            )}
                          >
                            {isRoleLoading && active ? <Loader2 className="h-3 w-3 animate-spin" /> : getRoleLabel(role)}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {user.roles[0] ? getRoleLabel(user.roles[0]) : "—"}
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  {currentMode === "delete" ? (
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-xs text-destructive font-medium">Delete?</span>
                      <Button size="sm" variant="destructive" className="h-7 text-xs px-2" onClick={() => deleteUser(user.id)} disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Yes"}
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs px-2" onClick={() => cancel(user.id)}>No</Button>
                    </div>
                  ) : currentMode === "edit" ? (
                    <div className="flex items-center justify-end gap-1.5">
                      <Button size="sm" className="h-7 text-xs px-3 gap-1" onClick={() => saveEdit(user.id)} disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Save
                      </Button>
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => cancel(user.id)} disabled={isLoading}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : currentMode === "password" ? (
                    <div className="flex items-center justify-end gap-1.5">
                      <Button size="sm" className="h-7 text-xs px-3 gap-1" onClick={() => savePassword(user.id)} disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Set
                      </Button>
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => cancel(user.id)} disabled={isLoading}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : canAct ? (
                    <div className="flex items-center justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startEdit(user)} title="Edit name & email">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => startPassword(user.id)} title="Set password">
                        <KeyRound className="h-3.5 w-3.5" />
                      </Button>
                      {!isSelf && (
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setMode(user.id, "delete")} title="Delete">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {users.length === 0 && (
        <div className="py-12 text-center text-sm text-muted-foreground">No users found</div>
      )}
    </div>
  );
}
