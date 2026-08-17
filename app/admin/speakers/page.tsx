// ============================================================
// ADMIN — SPEAKER LIST
// ============================================================

import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AdminTableSearch } from "@/components/admin/AdminTableSearch";
import { getStatusBadge, timeAgo, getSpeakerUrl } from "@/lib/utils";

export const runtime = 'edge';

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string }>;
}

export default async function AdminSpeakersPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("speakers")
    .select("id, name, name_bn, slug, photo_url, expertise, status, created_at", {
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

  const { data: speakers, count } = await query.limit(50);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Speakers</h1>
          <p className="text-muted-foreground text-sm mt-1">{count ?? 0} total</p>
        </div>
        <Link href="/admin/speakers/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Add Speaker
          </Button>
        </Link>
      </div>

      <AdminTableSearch
        placeholder="Search speakers..."
        statusOptions={[
          { value: "published", label: "Published" },
          { value: "draft", label: "Draft" },
        ]}
      />

      <Card>
        <CardContent className="p-0">
          {!speakers?.length ? (
            <div className="p-12 text-center">
              <span className="text-4xl">👤</span>
              <p className="text-muted-foreground mt-3">No speakers found.</p>
            </div>
          ) : (
            <div className="divide-y">
              {speakers.map((s: {
                id: string; name: string; name_bn: string | null;
                slug: string; photo_url: string | null;
                expertise: string[]; status: string; created_at: string;
              }) => {
                const badge = getStatusBadge(s.status);
                return (
                  <div key={s.id} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors">
                    {/* Avatar */}
                    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-muted shrink-0">
                      {s.photo_url ? (
                        <Image src={s.photo_url} alt={s.name} fill className="object-cover" sizes="40px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-bold text-sm">
                          {s.name[0]}
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{s.name}</p>
                      {s.expertise?.[0] && (
                        <p className="text-xs text-muted-foreground">{s.expertise[0]}</p>
                      )}
                    </div>

                    <Badge variant={badge.variant} className="text-xs hidden sm:inline-flex">
                      {badge.label}
                    </Badge>
                    <p className="text-xs text-muted-foreground hidden lg:block w-20 text-right">
                      {timeAgo(s.created_at)}
                    </p>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <Link href={getSpeakerUrl(s.slug)} target="_blank">
                        <Button variant="ghost" size="icon" title="View">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/admin/speakers/${s.id}`}>
                        <Button variant="ghost" size="icon" title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
