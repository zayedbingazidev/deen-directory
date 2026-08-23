// ============================================================
// SPEAKER FORM — Create or edit a speaker profile.
// ============================================================

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SpeakerFormSchema, type SpeakerFormValues } from "@/lib/validations";
import { toast } from "@/lib/hooks/use-toast";
import { slugify } from "@/lib/utils";
import type { Speaker } from "@/lib/types/database";

interface SpeakerFormProps {
  speaker?: Partial<Speaker>;
}

export function SpeakerForm({ speaker }: SpeakerFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expertiseInput, setExpertiseInput] = useState("");
  const [orgInput, setOrgInput] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SpeakerFormValues>({
    resolver: zodResolver(SpeakerFormSchema),
    defaultValues: {
      name: speaker?.name ?? "",
      name_bn: speaker?.name_bn ?? "",
      name_ar: speaker?.name_ar ?? "",
      bio: speaker?.bio ?? "",
      expertise: speaker?.expertise ?? [],
      organisations: speaker?.organisations ?? [],
      phone: (speaker as Record<string, unknown>)?.phone as string ?? "",
      email: (speaker as Record<string, unknown>)?.email as string ?? "",
      website: speaker?.website ?? "",
      facebook: speaker?.facebook ?? "",
      instagram: (speaker as Record<string, unknown>)?.instagram as string ?? "",
      twitter: (speaker as Record<string, unknown>)?.twitter as string ?? "",
      youtube: speaker?.youtube ?? "",
      photo_url: speaker?.photo_url ?? "",
      status: speaker?.status ?? "draft",
    },
  });

  const expertise = watch("expertise") ?? [];
  const organisations = watch("organisations") ?? [];

  const addExpertise = () => {
    const trimmed = expertiseInput.trim();
    if (trimmed && !expertise.includes(trimmed)) {
      setValue("expertise", [...expertise, trimmed]);
      setExpertiseInput("");
    }
  };

  const removeExpertise = (item: string) => {
    setValue("expertise", expertise.filter((e) => e !== item));
  };

  const addOrg = () => {
    const trimmed = orgInput.trim();
    if (trimmed && !organisations.includes(trimmed)) {
      setValue("organisations", [...organisations, trimmed]);
      setOrgInput("");
    }
  };

  const removeOrg = (item: string) => {
    setValue("organisations", organisations.filter((o) => o !== item));
  };

  const onSubmit = async (values: SpeakerFormValues) => {
    setIsSubmitting(true);
    try {
      const slug = speaker?.slug ?? slugify(values.name);
      const method = speaker?.id ? "PUT" : "POST";
      const url = speaker?.id
        ? `/api/speakers/${speaker.id}`
        : "/api/speakers";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, slug }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to save");
      }

      toast({ title: speaker?.id ? "Speaker updated" : "Speaker created" });
      router.push("/admin/speakers");
      router.refresh();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Name <span className="text-destructive">*</span>
              </label>
              <Input {...register("name")} placeholder="Sheikh Muhammad Example" />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Bengali Name</label>
              <Input {...register("name_bn")} className="text-bengali" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Arabic Name</label>
              <Input {...register("name_ar")} dir="rtl" className="text-arabic" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <select
                {...register("status")}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Biography</label>
            <textarea
              {...register("bio")}
              rows={5}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Photo URL</label>
            <Input
              type="url"
              {...register("photo_url")}
              placeholder="https://example.com/speaker-photo.jpg"
            />
            <p className="text-xs text-muted-foreground">Paste a direct link to the speaker&apos;s photo</p>
          </div>
        </CardContent>
      </Card>

      {/* Expertise Tags */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Areas of Expertise</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={expertiseInput}
              onChange={(e) => setExpertiseInput(e.target.value)}
              placeholder="e.g. Tafseer, Fiqh, Hadith"
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addExpertise())}
            />
            <Button type="button" variant="outline" onClick={addExpertise} size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {expertise.map((exp) => (
              <span
                key={exp}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm"
              >
                {exp}
                <button type="button" onClick={() => removeExpertise(exp)}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Organisations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Associated Organisations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={orgInput}
              onChange={(e) => setOrgInput(e.target.value)}
              placeholder="e.g. Islami Foundation Bangladesh"
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addOrg())}
            />
            <Button type="button" variant="outline" onClick={addOrg} size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {organisations.map((org) => (
              <span
                key={org}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm"
              >
                {org}
                <button type="button" onClick={() => removeOrg(org)}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contact & Links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact & Links</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Phone</label>
            <Input {...register("phone")} placeholder="+880 1XXX-XXXXXX" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Email</label>
            <Input type="email" {...register("email")} placeholder="speaker@example.com" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Website</label>
            <Input type="url" {...register("website")} placeholder="https://..." />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Facebook</label>
            <Input type="url" {...register("facebook")} placeholder="https://facebook.com/..." />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Instagram</label>
            <Input type="url" {...register("instagram")} placeholder="https://instagram.com/..." />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Twitter / X</label>
            <Input type="url" {...register("twitter")} placeholder="https://x.com/..." />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">YouTube</label>
            <Input type="url" {...register("youtube")} placeholder="https://youtube.com/..." />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          {speaker?.id ? "Save Changes" : "Create Speaker"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
