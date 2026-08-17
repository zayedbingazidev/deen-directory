// ============================================================
// EDIT MOSQUE PAGE
// ============================================================

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MosqueForm } from "@/components/admin/MosqueForm";

export const runtime = 'edge';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMosquePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: mosque, error } = await supabase
    .from("mosques")
    .select(`
      *,
      prayer_times:mosque_prayer_times(*),
      jummah_times:mosque_jummah_times(*)
    `)
    .eq("id", id)
    .single();

  if (error || !mosque) notFound();

  if (Array.isArray(mosque.jummah_times)) {
    mosque.jummah_times.sort((a: { slot: number }, b: { slot: number }) => a.slot - b.slot);
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Edit Mosque</h1>
        <p className="text-muted-foreground mt-1">{mosque.name}</p>
      </div>
      <MosqueForm mosque={mosque} />
    </div>
  );
}
