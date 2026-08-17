"use client";

import { useEffect, useState, useCallback } from "react";
import { Pencil, Trash2, Plus, Check, X, Loader2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/lib/hooks/use-toast";
import { cn } from "@/lib/utils";

type LocationType = "division" | "district" | "area";

interface LocationItem {
  id: string;
  name: string;
  name_bn: string;
  slug: string;
}

interface PanelProps {
  type: LocationType;
  title: string;
  items: LocationItem[];
  loading: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  parentId?: string | null;
  onCreated: (item: LocationItem) => void;
  onUpdated: (item: LocationItem) => void;
  onDeleted: (id: string) => void;
  disabled?: boolean;
  disabledMsg?: string;
}

function LocationPanel({
  type, title, items, loading, selectedId, onSelect,
  parentId, onCreated, onUpdated, onDeleted, disabled, disabledMsg,
}: PanelProps) {
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editNameBn, setEditNameBn] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newNameBn, setNewNameBn] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const startEdit = (item: LocationItem) => {
    setEditId(item.id);
    setEditName(item.name);
    setEditNameBn(item.name_bn);
    setAdding(false);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditName("");
    setEditNameBn("");
  };

  const saveEdit = async (id: string) => {
    if (!editName.trim()) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/locations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name: editName, name_bn: editNameBn }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update");
      onUpdated(data);
      setEditId(null);
      toast({ title: `${title} updated` });
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setSavingId(null);
    }
  };

  const saveNew = async () => {
    if (!newName.trim()) return;
    setSavingId("new");
    try {
      const res = await fetch("/api/admin/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name: newName, name_bn: newNameBn, parent_id: parentId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create");
      onCreated(data);
      setNewName("");
      setNewNameBn("");
      setAdding(false);
      toast({ title: `${title} added` });
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setSavingId(null);
    }
  };

  const deleteItem = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/locations/${id}?type=${type}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to delete");
      onDeleted(id);
      setConfirmDeleteId(null);
      toast({ title: `${title} deleted` });
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Card className="flex flex-col min-h-0">
      <CardHeader className="pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          {!disabled && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1"
              onClick={() => { setAdding(true); setEditId(null); }}
            >
              <Plus className="h-3 w-3" />
              Add
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-y-auto">
        {disabled ? (
          <p className="px-4 py-6 text-xs text-muted-foreground text-center">{disabledMsg}</p>
        ) : loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li
                key={item.id}
                className={cn(
                  "px-4 py-2.5 transition-colors",
                  selectedId === item.id ? "bg-primary/8" : "hover:bg-muted/40",
                  editId === item.id && "bg-muted/60"
                )}
              >
                {editId === item.id ? (
                  <div className="space-y-1.5">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="English name"
                      className="h-7 text-xs"
                      autoFocus
                    />
                    <Input
                      value={editNameBn}
                      onChange={(e) => setEditNameBn(e.target.value)}
                      placeholder="Bengali name"
                      className="h-7 text-xs"
                    />
                    <div className="flex gap-1.5 pt-0.5">
                      <Button size="sm" className="h-6 text-xs px-2 gap-1" onClick={() => saveEdit(item.id)} disabled={savingId === item.id}>
                        {savingId === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                        Save
                      </Button>
                      <Button size="sm" variant="outline" className="h-6 text-xs px-2" onClick={cancelEdit}>
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ) : confirmDeleteId === item.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-destructive font-medium flex-1">Delete &ldquo;{item.name}&rdquo;?</span>
                    <Button size="sm" variant="destructive" className="h-6 text-xs px-2" onClick={() => deleteItem(item.id)} disabled={deletingId === item.id}>
                      {deletingId === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : "Yes"}
                    </Button>
                    <Button size="sm" variant="outline" className="h-6 text-xs px-2" onClick={() => setConfirmDeleteId(null)}>No</Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="flex-1 text-left"
                      onClick={() => onSelect(item.id)}
                    >
                      <p className="text-sm font-medium leading-tight">{item.name}</p>
                      {item.name_bn && item.name_bn !== item.name && (
                        <p className="text-xs text-muted-foreground">{item.name_bn}</p>
                      )}
                    </button>
                    {selectedId === item.id && type !== "area" && (
                      <ChevronRight className="h-3.5 w-3.5 text-primary shrink-0" />
                    )}
                    <div className="flex gap-0.5 shrink-0">
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => startEdit(item)}>
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setConfirmDeleteId(item.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}

            {items.length === 0 && !adding && (
              <li className="px-4 py-6 text-xs text-muted-foreground text-center">No {title.toLowerCase()} yet</li>
            )}
          </ul>
        )}

        {adding && (
          <div className="px-4 py-3 border-t space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">New {title}</p>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="English name *"
              className="h-7 text-xs"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && saveNew()}
            />
            <Input
              value={newNameBn}
              onChange={(e) => setNewNameBn(e.target.value)}
              placeholder="Bengali name"
              className="h-7 text-xs"
            />
            <div className="flex gap-1.5 pt-0.5">
              <Button size="sm" className="h-6 text-xs px-2 gap-1" onClick={saveNew} disabled={savingId === "new" || !newName.trim()}>
                {savingId === "new" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                Add
              </Button>
              <Button size="sm" variant="outline" className="h-6 text-xs px-2" onClick={() => { setAdding(false); setNewName(""); setNewNameBn(""); }}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function LocationsManager() {
  const [divisions, setDivisions] = useState<LocationItem[]>([]);
  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [areas, setAreas] = useState<LocationItem[]>([]);
  const [selectedDivision, setSelectedDivision] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [loadingDiv, setLoadingDiv] = useState(true);
  const [loadingDist, setLoadingDist] = useState(false);
  const [loadingArea, setLoadingArea] = useState(false);

  const fetchDivisions = useCallback(async () => {
    setLoadingDiv(true);
    const res = await fetch("/api/admin/locations?type=division");
    const data = await res.json();
    setDivisions(data ?? []);
    setLoadingDiv(false);
  }, []);

  const fetchDistricts = useCallback(async (divisionId: string) => {
    setLoadingDist(true);
    const res = await fetch(`/api/admin/locations?type=district&parent_id=${divisionId}`);
    const data = await res.json();
    setDistricts(data ?? []);
    setLoadingDist(false);
  }, []);

  const fetchAreas = useCallback(async (districtId: string) => {
    setLoadingArea(true);
    const res = await fetch(`/api/admin/locations?type=area&parent_id=${districtId}`);
    const data = await res.json();
    setAreas(data ?? []);
    setLoadingArea(false);
  }, []);

  useEffect(() => { fetchDivisions(); }, [fetchDivisions]);

  const selectDivision = (id: string) => {
    setSelectedDivision(id);
    setSelectedDistrict(null);
    setDistricts([]);
    setAreas([]);
    fetchDistricts(id);
  };

  const selectDistrict = (id: string) => {
    setSelectedDistrict(id);
    setAreas([]);
    fetchAreas(id);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[600px]">
      <LocationPanel
        type="division"
        title="Divisions"
        items={divisions}
        loading={loadingDiv}
        selectedId={selectedDivision}
        onSelect={selectDivision}
        onCreated={(item) => setDivisions((prev) => [...prev, item].sort((a, b) => a.name.localeCompare(b.name)))}
        onUpdated={(item) => setDivisions((prev) => prev.map((d) => d.id === item.id ? item : d))}
        onDeleted={(id) => {
          setDivisions((prev) => prev.filter((d) => d.id !== id));
          if (selectedDivision === id) { setSelectedDivision(null); setDistricts([]); setAreas([]); }
        }}
      />

      <LocationPanel
        type="district"
        title="Districts"
        items={districts}
        loading={loadingDist}
        selectedId={selectedDistrict}
        onSelect={selectDistrict}
        parentId={selectedDivision}
        onCreated={(item) => setDistricts((prev) => [...prev, item].sort((a, b) => a.name.localeCompare(b.name)))}
        onUpdated={(item) => setDistricts((prev) => prev.map((d) => d.id === item.id ? item : d))}
        onDeleted={(id) => {
          setDistricts((prev) => prev.filter((d) => d.id !== id));
          if (selectedDistrict === id) { setSelectedDistrict(null); setAreas([]); }
        }}
        disabled={!selectedDivision}
        disabledMsg="Select a division to manage its districts"
      />

      <LocationPanel
        type="area"
        title="Areas / Thanas"
        items={areas}
        loading={loadingArea}
        selectedId={null}
        onSelect={() => {}}
        parentId={selectedDistrict}
        onCreated={(item) => setAreas((prev) => [...prev, item].sort((a, b) => a.name.localeCompare(b.name)))}
        onUpdated={(item) => setAreas((prev) => prev.map((a) => a.id === item.id ? item : a))}
        onDeleted={(id) => setAreas((prev) => prev.filter((a) => a.id !== id))}
        disabled={!selectedDistrict}
        disabledMsg="Select a district to manage its areas"
      />
    </div>
  );
}
