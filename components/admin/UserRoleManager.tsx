// ============================================================
// USER ROLE MANAGER
// Dropdown to assign/remove roles for a user.
// Only super admins can access this component.
// ============================================================

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/hooks/use-toast";
import { getRoleLabel } from "@/lib/utils";
import type { UserRole } from "@/lib/types/database";

const ASSIGNABLE_ROLES: UserRole[] = ["admin", "editor"];

interface UserRoleManagerProps {
  userId: string;
  currentRoles: string[];
  isSelf: boolean;
}

export function UserRoleManager({
  userId,
  currentRoles,
  isSelf,
}: UserRoleManagerProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const toggleRole = async (role: UserRole) => {
    setLoading(role);
    const supabase = createClient();

    const hasRole = currentRoles.includes(role);

    let error;

    if (hasRole) {
      // Remove role
      const { error: e } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .eq("role", role);
      error = e;
    } else {
      // Assign role
      const { error: e } = await supabase.from("user_roles").insert({
        user_id: userId,
        role,
      });
      error = e;
    }

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: hasRole ? `Role removed` : `Role assigned`,
        description: `${getRoleLabel(role)} ${hasRole ? "removed" : "assigned"} successfully.`,
      });
      router.refresh();
    }

    setLoading(null);
  };

  return (
    <div className="flex items-center gap-1.5 justify-end flex-wrap">
      {ASSIGNABLE_ROLES.map((role) => {
        const hasRole = currentRoles.includes(role);
        return (
          <Button
            key={role}
            size="sm"
            variant={hasRole ? "default" : "outline"}
            className="h-7 text-xs px-2.5"
            onClick={() => toggleRole(role)}
            disabled={!!loading || (isSelf && role === "admin")}
            title={hasRole ? `Remove ${role}` : `Assign ${role}`}
          >
            {loading === role ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              getRoleLabel(role)
            )}
          </Button>
        );
      })}
    </div>
  );
}
