import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { InstituteForm } from "@/components/admin/InstituteForm";

export const runtime = 'edge';

export default async function EditInstitutePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: institute, error } = await supabase
    .from("institutes")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !institute) notFound();

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Edit Institute</h1>
        <p className="text-muted-foreground mt-1">{institute.name}</p>
      </div>
      <InstituteForm institute={institute} />
    </div>
  );
}
