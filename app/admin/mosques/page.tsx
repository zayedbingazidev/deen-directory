// ============================================================
// ADMIN — MOSQUE LIST
// Paginated table with search, filter, and quick actions.
// ============================================================

import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Pencil, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AdminTableSearch } from "@/components/admin/AdminTableSearch";
import { DeleteMosqueButton } from "@/components/admin/DeleteMosqueButton";
import { getStatusBadge, getMosqueUrl, timeAgo } from "@/lib/utils";

export const runtime = 'edge';

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}

const PAGE_SIZE = 20;

export default async function AdminMosquesPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();
  const page = parseInt(resolvedParams.page ?? "1");
  const offset = (page - 1) * PAGE_SIZE;

  let query = supabase
    .from("mosques")
    .select(`
      id, name, name_bn, slug, status, created_at,
      district:districts(name, slug),
      division:divisions(name, slug)
    `, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1);

  if (resolvedParams.status) query = query.eq("status", resolvedParams.status);
  if (resolvedParams.search) {
    query = query.textSearch("search_vector", resolvedParams.search, {
      type: "websearch",
      config: "simple",
    });
  }

  const { data: mosques, count, error } = await query;

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mosques</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {count ?? 0} total mosques
          </p>
        </div>
        <Link href="/admin/mosques/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Mosque
          </Button>
        </Link>
      </div>

      {/* Search + filters */}
      <AdminTableSearch
        placeholder="Search mosques..."
        statusOptions={[
          { value: "published", label: "Published" },
          { value: "draft", label: "Draft" },
          { value: "pending_review", label: "Pending Review" },
          { value: "archived", label: "Archived" },
        ]}
      />

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {error && (
            <div className="p-6 text-center text-destructive text-sm">
              Error loading mosques: {error.message}
            </div>
          )}
          {!error && (!mosques || mosques.length === 0) && (
            <div className="p-12 text-center">
              <span className="text-4xl">🕌</span>
              <p className="text-muted-foreground mt-3">No mosques found.</p>
              <Link href="/admin/mosques/new" className="mt-4 inline-block">
                <Button size="sm">Add your first mosque</Button>
              </Link>
            </div>
          )}

          {mosques && mosques.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Name</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground hidden md:table-cell">Location</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground hidden lg:table-cell">Added</th>
                    <th className="px-5 py-3 font-medium text-muted-foreground text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {mosques.map((mosque) => {
                    const badge = getStatusBadge(mosque.status);
                    const district = Array.isArray(mosque.district) ? mosque.district[0] : mosque.district;
                    const division = Array.isArray(mosque.division) ? mosque.division[0] : mosque.division;
                    const viewUrl = getMosqueUrl(
                      division?.slug ?? "bd",
                      district?.slug ?? "unknown",
                      mosque.slug
                    );
                    return (
                      <tr key={mosque.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-4">
                          <div>
                            <p className="font-medium">{mosque.name}</p>
                            {mosque.name_bn && (
                              <p className="text-xs text-muted-foreground text-bengali">
                                {mosque.name_bn}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell text-muted-foreground">
                          {[district?.name, division?.name]
                            .filter(Boolean)
                            .join(", ") || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <Badge variant={badge.variant} className="text-xs">
                            {badge.label}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 hidden lg:table-cell text-muted-foreground">
                          {timeAgo(mosque.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 justify-end">
                            <Link href={viewUrl} target="_blank">
                              <Button variant="ghost" size="icon" title="View">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Link href={`/admin/mosques/${mosque.id}`}>
                              <Button variant="ghost" size="icon" title="Edit">
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </Link>
                            <DeleteMosqueButton
                              id={mosque.id}
                              name={mosque.name}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/admin/mosques?page=${p}${resolvedParams.search ? `&search=${resolvedParams.search}` : ""}${resolvedParams.status ? `&status=${resolvedParams.status}` : ""}`}
            >
              <Button
                variant={p === page ? "default" : "outline"}
                size="icon"
              >
                {p}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
