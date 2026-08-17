// ============================================================
// ADMIN HEADER
// Top bar with user avatar, role badge, and sign-out button.
// ============================================================

"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { LogOut, ExternalLink, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { getRoleLabel } from "@/lib/utils";
import { toast } from "@/lib/hooks/use-toast";
import type { Profile } from "@/lib/types/database";

interface AdminHeaderProps {
  user: Profile & { user_roles?: { role: string }[] };
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast({ title: "Signed out successfully" });
    router.push("/");
    router.refresh();
  };

  const primaryRole = user.user_roles?.[0]?.role;

  return (
    <header className="h-16 border-b bg-background flex items-center justify-between px-6 shrink-0">
      {/* Page context / breadcrumb goes here via slot in future */}
      <div />

      {/* Right: user info + actions */}
      <div className="flex items-center gap-4">
        {/* View site link */}
        <Link
          href="/"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View site
        </Link>

        {/* User info */}
        <div className="flex items-center gap-3">
          {primaryRole && (
            <Badge variant="secondary" className="text-xs hidden sm:inline-flex">
              {getRoleLabel(primaryRole)}
            </Badge>
          )}

          {/* Avatar */}
          <div className="relative w-8 h-8 rounded-full overflow-hidden bg-muted">
            {user.avatar_url ? (
              <Image
                src={user.avatar_url}
                alt={user.full_name ?? "User"}
                fill
                className="object-cover"
                sizes="32px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-sm font-semibold">
                {(user.full_name ?? user.email ?? "U")[0].toUpperCase()}
              </div>
            )}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium leading-none">{user.full_name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
          </div>
        </div>

        {/* Change password */}
        <Link href="/admin/profile">
          <Button variant="ghost" size="icon" aria-label="Change password" title="Change password">
            <KeyRound className="h-4 w-4" />
          </Button>
        </Link>

        {/* Sign out */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleSignOut}
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
