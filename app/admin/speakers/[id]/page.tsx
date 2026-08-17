import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SpeakerForm } from "@/components/admin/SpeakerForm";

export const runtime = 'edge';

export default async function EditSpeakerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: speaker, error } = await supabase
    .from("speakers")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !speaker) notFound();

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Edit Speaker</h1>
        <p className="text-muted-foreground mt-1">{speaker.name}</p>
      </div>
      <SpeakerForm speaker={speaker} />
    </div>
  );
}
