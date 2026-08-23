// ============================================================
// INSTITUTE FORM — Create or edit an institute.
// ============================================================

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InstituteFormSchema, type InstituteFormValues } from "@/lib/validations";
import { toast } from "@/lib/hooks/use-toast";
import { slugify } from "@/lib/utils";
import { useDivisions, useDistricts, useAreas } from "@/lib/hooks/use-locations";
import type { Institute } from "@/lib/types/database";

export function InstituteForm({ institute }: { institute?: Partial<Institute> }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } =
    useForm<InstituteFormValues>({
      resolver: zodResolver(InstituteFormSchema),
      defaultValues: {
        name: institute?.name ?? "",
        name_bn: institute?.name_bn ?? "",
        description: institute?.description ?? "",
        institute_type: institute?.institute_type ?? "other",
        division_id: institute?.division_id ?? undefined,
        district_id: institute?.district_id ?? undefined,
        area_id: institute?.area_id ?? undefined,
        address: institute?.address ?? "",
        latitude: institute?.latitude ?? undefined,
        longitude: institute?.longitude ?? undefined,
        phone: institute?.phone ?? "",
        email: institute?.email ?? "",
        website: institute?.website ?? "",
        facebook: institute?.facebook ?? "",
        instagram: (institute as Record<string, unknown>)?.instagram as string ?? "",
        twitter: (institute as Record<string, unknown>)?.twitter as string ?? "",
        youtube: (institute as Record<string, unknown>)?.youtube as string ?? "",
        cover_image_url: institute?.cover_image_url ?? "",
        status: institute?.status ?? "draft",
      },
    });

  const selectedDivisionId = watch("division_id");
  const selectedDistrictId = watch("district_id");
  const selectedAreaId = watch("area_id");

  const { divisions } = useDivisions();
  const { districts } = useDistricts(divisions.find((d) => d.id === selectedDivisionId)?.slug);
  const { areas } = useAreas(districts.find((d) => d.id === selectedDistrictId)?.slug);

  const onSubmit = async (values: InstituteFormValues) => {
    setIsSubmitting(true);
    try {
      const slug = institute?.slug ?? slugify(values.name);
      const method = institute?.id ? "PUT" : "POST";
      const res = await fetch(
        institute?.id ? `/api/institutes/${institute.id}` : "/api/institutes",
        {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, slug }),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to save");
      }

      toast({ title: institute?.id ? "Institute updated" : "Institute created" });
      router.push("/admin/institutes");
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
        <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name <span className="text-destructive">*</span></label>
              <Input {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Bengali Name</label>
              <Input {...register("name_bn")} className="text-bengali" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Type</label>
              <select {...register("institute_type")}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
                <option value="madrasah">Madrasah</option>
                <option value="university">University</option>
                <option value="hifz_center">Hifz Center</option>
                <option value="language_school">Language School</option>
                <option value="online">Online</option>
                <option value="dawah_center">Dawah Center</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <select {...register("status")}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Description</label>
            <textarea {...register("description")} rows={4}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Cover Image URL</label>
            <Input
              type="url"
              {...register("cover_image_url")}
              placeholder="https://example.com/institute-image.jpg"
            />
            <p className="text-xs text-muted-foreground">Paste a direct link to an image (JPEG, PNG, WebP)</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Location</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Division</label>
              <select {...register("division_id")}
                value={selectedDivisionId ?? ""}
                onChange={(e) => { setValue("division_id", e.target.value || undefined); setValue("district_id", undefined); setValue("area_id", undefined); }}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
                <option value="">Select division</option>
                {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">District</label>
              <select {...register("district_id")}
                value={selectedDistrictId ?? ""}
                disabled={!selectedDivisionId}
                onChange={(e) => { setValue("district_id", e.target.value || undefined); setValue("area_id", undefined); }}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm disabled:opacity-50">
                <option value="">Select district</option>
                {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Area</label>
              <select {...register("area_id")}
                value={selectedAreaId ?? ""}
                disabled={!selectedDistrictId}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm disabled:opacity-50">
                <option value="">Select area</option>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Full Address</label>
            <Input {...register("address")} placeholder="House, Road, Area" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Latitude</label>
              <Input type="number" step="any" {...register("latitude", { valueAsNumber: true })} placeholder="23.7276" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Longitude</label>
              <Input type="number" step="any" {...register("longitude", { valueAsNumber: true })} placeholder="90.3972" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Find coordinates at{" "}
            <a href="https://www.latlong.net/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">latlong.net</a>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Contact & Links</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Phone</label>
            <Input {...register("phone")} placeholder="+880 1XXX-XXXXXX" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Email</label>
            <Input type="email" {...register("email")} placeholder="info@institute.org" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Website</label>
            <Input type="url" {...register("website")} placeholder="https://..." />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Facebook Page</label>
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
            <label className="text-sm font-medium">YouTube Channel</label>
            <Input type="url" {...register("youtube")} placeholder="https://youtube.com/..." />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          {institute?.id ? "Save Changes" : "Create Institute"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
