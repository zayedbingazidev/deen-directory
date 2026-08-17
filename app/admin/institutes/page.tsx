import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Pencil, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AdminTableSearch } from "@/components/admin/AdminTableSearch";
import { getStatusBadge, getInstituteUrl } from "@/lib/utils";

export const runtime = 'edge';

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string }>;
}

export default async function AdminInstitutesPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("institutes")
    .select("id, name, slug, institute_type, status, created_at, district:districts(name, slug), division:divisions(name, slug)", {
      count: "exact",
    })
    .order("created_at", { ascending: false });

  if (resolvedParams.status) query = query.eq("status", resolvedParams.status);
  if (resolvedParams.search) {
    query = query.textSearch("search_vector", resolvedParams.search, {
      type: "websearch",
      config: "simple",
    });
  }

  const { data: institutes, count } = await query.limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Institutes</h1>
          <p className="text-muted-foreground text-sm mt-1">{count ?? 0} total</p>
        </div>
        <Link href="/admin/institutes/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Institute
          </Button>
        </Link>
      </div>

      <AdminTableSearch
        placeholder="Search institutes..."
        statusOptions={[
          { value: "published", label: "Published" },
          { value: "draft", label: "Draft" },
        ]}
      />

      <Card>
        <CardContent className="p-0">
          {!institutes?.length ? (
            <div className="p-12 text-center">
              <span className="text-4xl">🏫</span>
              <p className="text-muted-foreground mt-3">No institutes found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Name</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground hidden md:table-cell">Type</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="px-5 py-3 text-right font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {institutes.map((inst) => {
                    const badge = getStatusBadge(inst.status);
                    const district = Array.isArray(inst.district) ? inst.district[0] : inst.district;
                    const division = Array.isArray(inst.division) ? inst.division[0] : inst.division;
                    const viewUrl = getInstituteUrl(
                      division?.slug ?? "bd",
                      district?.slug ?? "unknown",
                      inst.slug
                    );
                    return (
                      <tr key={inst.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-4">
                          <p className="font-medium">{inst.name}</p>
                          {district && (
                            <p className="text-xs text-muted-foreground">{district.name}</p>
                          )}
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <Badge variant="outline" className="text-xs capitalize">
                            {inst.institute_type.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="px-5 py-4">
                          <Badge variant={badge.variant} className="text-xs">{badge.label}</Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center gap-1 justify-end">
                            <Link href={viewUrl} target="_blank">
                              <Button variant="ghost" size="icon" title="View">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Link href={`/admin/institutes/${inst.id}`}>
                              <Button variant="ghost" size="icon" title="Edit">
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </Link>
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
    </div>
  );
}
