// ============================================================
// ADMIN SIDEBAR
// Role-aware navigation. Super admins see user management;
// editors don't see delete-only sections.
// ============================================================

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Building2, GraduationCap, Mic2,
  Users, ClipboardList, Activity, Upload, Settings,
  ChevronLeft, ChevronRight, MapPin,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types/database";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: UserRole[];  // If undefined, visible to all authenticated users
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/mosques", label: "Mosques", icon: Building2 },
  { href: "/admin/institutes", label: "Institutes", icon: GraduationCap },
  { href: "/admin/speakers", label: "Speakers", icon: Mic2 },
  {
    href: "/admin/submissions",
    label: "Submissions",
    icon: ClipboardList,
    roles: ["super_admin", "admin"],
  },
  {
    href: "/admin/locations",
    label: "Locations",
    icon: MapPin,
    roles: ["super_admin", "admin"],
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: Users,
    roles: ["super_admin", "admin"],
  },
  {
    href: "/admin/import",
    label: "Bulk Import",
    icon: Upload,
    roles: ["super_admin", "admin"],
  },
  {
    href: "/admin/activity-logs",
    label: "Activity Logs",
    icon: Activity,
    roles: ["super_admin", "admin"],
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: Settings,
    roles: ["super_admin"],
  },
];

interface AdminSidebarProps {
  roles: string[];
}

export function AdminSidebar({ roles }: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  // Filter nav items the current user has access to
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.some((r) => roles.includes(r))
  );

  return (
    <aside
      className={cn(
        "flex flex-col bg-background border-r h-full transition-all duration-200",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-4 border-b h-16">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <span className="text-white text-sm">☪</span>
        </div>
        {!collapsed && (
          <span className="font-bold text-sm text-gradient">Deen Directory</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto custom-scrollbar">
        <ul className="space-y-0.5 px-2">
          {visibleItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <div className="p-2 border-t">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
    </aside>
  );
}
