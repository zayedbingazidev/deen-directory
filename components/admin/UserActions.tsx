"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, X, Check, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/hooks/use-toast";

interface Props {
  userId: string;
  currentName: string | null;
  currentEmail: string | null;
  isSelf: boolean;
  targetIsSuperAdmin: boolean;
  callerIsSuperAdmin: boolean;
}

export function UserActions({
  userId,
  currentName,
  currentEmail,
  isSelf,
  targetIsSuperAdmin,
  callerIsSuperAdmin,
}: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "edit" | "delete">("idle");
  const [name, setName] = useState(currentName ?? "");
  const [email, setEmail] = useState(currentEmail ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Admins cannot touch super admins
  const canAct = callerIsSuperAdmin || !targetIsSuperAdmin;
  if (!canAct) return null;

  const save = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: name, email, password: password || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Update failed");
      toast({ title: "User updated" });
      setMode("idle");
      router.refresh();
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const remove = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      toast({ title: "User deleted" });
      router.refresh();
    } catch (err) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Try again", variant: "destructive" });
      setMode("idle");
    } finally {
      setLoading(false);
    }
  };

  if (mode === "edit") {
    return (
      <div className="flex items-center gap-2 flex-wrap justify-end">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          className="h-8 text-xs w-32"
        />
        <Input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
          className="h-8 text-xs w-40"
        />
        <div className="relative">
          <Input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
            type={showPassword ? "text" : "password"}
            className="h-8 text-xs w-36 pr-8"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </button>
        </div>
        <Button size="icon" className="h-8 w-8" onClick={save} disabled={loading}>
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
        </Button>
        <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => { setMode("idle"); setPassword(""); }} disabled={loading}>
          <X className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  if (mode === "delete") {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-destructive font-medium">Delete this user?</span>
        <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={remove} disabled={loading}>
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Yes, delete"}
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setMode("idle")} disabled={loading}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setMode("edit")} title="Edit user">
        <Pencil className="h-3.5 w-3.5" />
      </Button>
      {!isSelf && (
        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setMode("delete")} title="Delete user">
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
