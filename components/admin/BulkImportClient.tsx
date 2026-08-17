// ============================================================
// BULK IMPORT CLIENT
// Handles file selection, parsing (CSV/Excel), data preview,
// validation, and submission to the import API endpoint.
// ============================================================

"use client";

import { useState, useRef } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { Upload, FileText, AlertCircle, CheckCircle2, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/lib/hooks/use-toast";

// Expected CSV columns for each entity type
const COLUMN_TEMPLATES = {
  mosque: [
    "name", "name_bn", "name_ar", "division", "district", "area",
    "address", "latitude", "longitude", "phone", "email", "website",
    "fajr", "dhuhr", "asr", "maghrib", "isha",
  ],
  speaker: [
    "name", "name_bn", "bio", "expertise", "organisations", "facebook", "youtube",
  ],
};

type EntityType = "mosque" | "speaker";

interface ImportResult {
  total: number;
  imported: number;
  failed: number;
  errors: { row: number; field?: string; message: string }[];
}

export function BulkImportClient() {
  const [entityType, setEntityType] = useState<EntityType>("mosque");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setResult(null);

    const ext = file.name.split(".").pop()?.toLowerCase();

    if (ext === "csv") {
      // Parse CSV
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          setRows(result.data as Record<string, unknown>[]);
        },
        error: (err) => {
          toast({
            title: "CSV parse error",
            description: err.message,
            variant: "destructive",
          });
        },
      });
    } else if (ext === "xlsx" || ext === "xls") {
      // Parse Excel
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(sheet);
        setRows(json as Record<string, unknown>[]);
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast({
        title: "Unsupported file type",
        description: "Please upload a CSV or Excel (.xlsx, .xls) file.",
        variant: "destructive",
      });
    }
  };

  const handleImport = async () => {
    if (!rows.length) return;

    setIsImporting(true);
    setResult(null);

    try {
      const response = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: entityType, rows }),
      });

      const data: ImportResult = await response.json();

      if (!response.ok) {
        throw new Error((data as { error?: string }).error ?? "Import failed");
      }

      setResult(data);

      toast({
        title: `Import complete`,
        description: `${data.imported} of ${data.total} ${entityType}s imported.`,
      });
    } catch (error) {
      toast({
        title: "Import failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const downloadTemplate = () => {
    const columns = COLUMN_TEMPLATES[entityType];
    const csv = columns.join(",") + "\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${entityType}-import-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearFile = () => {
    setRows([]);
    setFileName("");
    setResult(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Choose entity type */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Step 1: Choose What to Import</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {(["mosque", "speaker"] as EntityType[]).map((type) => (
              <button
                key={type}
                onClick={() => { setEntityType(type); clearFile(); }}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors capitalize ${
                  entityType === type
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-input hover:bg-accent"
                }`}
              >
                {type}s
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Download template + upload file */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Step 2: Prepare & Upload File</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Template download */}
          <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium">Download CSV Template</p>
              <p className="text-xs text-muted-foreground">
                Use this template to format your data correctly before uploading.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadTemplate}
              className="gap-2 shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Template
            </Button>
          </div>

          {/* Column info */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">
              Required columns for {entityType} import:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {COLUMN_TEMPLATES[entityType].map((col) => (
                <Badge key={col} variant="secondary" className="text-xs font-mono">
                  {col}
                </Badge>
              ))}
            </div>
          </div>

          {/* File upload */}
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:bg-muted/30 transition-colors"
          >
            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            {fileName ? (
              <div>
                <p className="font-medium text-sm">{fileName}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {rows.length} rows loaded
                </p>
              </div>
            ) : (
              <>
                <p className="font-medium text-sm">Click to upload CSV or Excel file</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Supported: .csv, .xlsx, .xls (max 500 rows)
                </p>
              </>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="hidden"
          />
        </CardContent>
      </Card>

      {/* Step 3: Preview & import */}
      {rows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Step 3: Preview ({rows.length} rows)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Preview table — first 5 rows */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b bg-muted/50">
                    {Object.keys(rows[0]).map((col) => (
                      <th key={col} className="px-3 py-2 text-left font-medium text-muted-foreground">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.slice(0, 5).map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-3 py-2 max-w-[150px] truncate">
                          {String(val ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 5 && (
                <p className="text-xs text-muted-foreground text-center mt-2">
                  + {rows.length - 5} more rows not shown
                </p>
              )}
            </div>

            <Button
              onClick={handleImport}
              disabled={isImporting}
              className="gap-2"
            >
              {isImporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Import {rows.length} {entityType}s
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              {result.failed === 0 ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-600" />
              )}
              Import Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold">{result.total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-emerald-50">
                <p className="text-2xl font-bold text-emerald-700">{result.imported}</p>
                <p className="text-xs text-muted-foreground">Imported</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-red-50">
                <p className="text-2xl font-bold text-red-700">{result.failed}</p>
                <p className="text-xs text-muted-foreground">Failed</p>
              </div>
            </div>

            {result.errors.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Errors:</p>
                <div className="max-h-48 overflow-y-auto space-y-1.5">
                  {result.errors.map((err, i) => (
                    <div
                      key={i}
                      className="text-xs p-2 rounded bg-red-50 text-red-700"
                    >
                      Row {err.row}
                      {err.field && ` (${err.field})`}: {err.message}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
