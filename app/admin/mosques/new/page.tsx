// ============================================================
// ADD MOSQUE PAGE
// ============================================================

import { MosqueForm } from "@/components/admin/MosqueForm";

export const runtime = 'edge';

export default function NewMosquePage() {
  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Add Mosque</h1>
        <p className="text-muted-foreground mt-1">
          Add a new mosque to the directory.
        </p>
      </div>
      <MosqueForm />
    </div>
  );
}
