// ============================================================
// ADMIN — BULK IMPORT PAGE
// Supports CSV and Excel file uploads.
// Previews data before importing.
// ============================================================

import { BulkImportClient } from "@/components/admin/BulkImportClient";

export const runtime = 'edge';

export default function ImportPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bulk Import</h1>
        <p className="text-muted-foreground mt-1">
          Import mosques, institutes, or speakers from CSV or Excel files.
          All imports start as &quot;Draft&quot; status for review.
        </p>
      </div>
      <BulkImportClient />
    </div>
  );
}
