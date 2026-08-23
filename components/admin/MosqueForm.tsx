// ============================================================
// MOSQUE FORM
// Used for both creating and editing mosques.
// Submits to the API route which validates + upserts to Supabase.
// ============================================================

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MosqueFormSchema, type MosqueFormValues } from "@/lib/validations";
import { toast } from "@/lib/hooks/use-toast";
import { slugify } from "@/lib/utils";
import { useDivisions, useDistricts, useAreas } from "@/lib/hooks/use-locations";
import type { Mosque } from "@/lib/types/database";

interface MosqueFormProps {
  mosque?: Partial<Mosque> & {
    prayer_times?: Record<string, string | null>;
  };
}

export function MosqueForm({ mosque }: MosqueFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<MosqueFormValues>({
    resolver: zodResolver(MosqueFormSchema),
    defaultValues: {
      name: mosque?.name ?? "",
      name_ar: mosque?.name_ar ?? "",
      name_bn: mosque?.name_bn ?? "",
      description: mosque?.description ?? "",
      established_year: mosque?.established_year ?? undefined,
      division_id: mosque?.division_id ?? undefined,
      district_id: mosque?.district_id ?? undefined,
      area_id: mosque?.area_id ?? undefined,
      address: mosque?.address ?? "",
      latitude: mosque?.latitude ?? undefined,
      longitude: mosque?.longitude ?? undefined,
      phone: mosque?.phone ?? "",
      email: mosque?.email ?? "",
      website: mosque?.website ?? "",
      facebook: mosque?.facebook ?? "",
      instagram: (mosque as Record<string, unknown>)?.instagram as string ?? "",
      twitter: (mosque as Record<string, unknown>)?.twitter as string ?? "",
      youtube: mosque?.youtube ?? "",
      cover_image_url: mosque?.cover_image_url ?? "",
      status: mosque?.status ?? "draft",
    },
  });

  const selectedDivisionId = watch("division_id");
  const selectedDistrictId = watch("district_id");
  const selectedAreaId = watch("area_id");
  const nameValue = watch("name");

  const { divisions } = useDivisions();
  const { districts } = useDistricts(
    divisions.find((d) => d.id === selectedDivisionId)?.slug
  );
  const { areas } = useAreas(
    districts.find((d) => d.id === selectedDistrictId)?.slug
  );

  const onSubmit = async (values: MosqueFormValues) => {
    setIsSubmitting(true);

    try {
      const slug = mosque?.slug ?? slugify(values.name);
      const method = mosque?.id ? "PUT" : "POST";
      const url = mosque?.id
        ? `/api/mosques/${mosque.id}`
        : "/api/mosques";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, slug }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error ?? "Failed to save mosque");
      }

      toast({
        title: mosque?.id ? "Mosque updated" : "Mosque created",
        description: "Changes saved successfully.",
      });

      router.push("/admin/mosques");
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
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Name (English) <span className="text-destructive">*</span>
              </label>
              <Input
                {...register("name")}
                placeholder="e.g. Baitul Mukarram National Mosque"
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name (Bengali)</label>
              <Input
                {...register("name_bn")}
                placeholder="বায়তুল মুকাররম জাতীয় মসজিদ"
                className="text-bengali"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Name (Arabic)</label>
              <Input
                {...register("name_ar")}
                placeholder="بيت المكرم"
                dir="rtl"
                className="text-arabic"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Established Year</label>
              <Input
                type="number"
                {...register("established_year", { valueAsNumber: true })}
                placeholder="1968"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Description</label>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Write a description of the mosque..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Cover Image URL</label>
            <Input
              type="url"
              {...register("cover_image_url")}
              placeholder="https://example.com/mosque-image.jpg"
            />
            <p className="text-xs text-muted-foreground">Paste a direct link to an image (JPEG, PNG, WebP)</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Status</label>
            <select
              {...register("status")}
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="draft">Draft</option>
              <option value="pending_review">Pending Review</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Location
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Division</label>
              <select
                {...register("division_id")}
                value={selectedDivisionId ?? ""}
                onChange={(e) => {
                  setValue("division_id", e.target.value || undefined);
                  setValue("district_id", undefined);
                  setValue("area_id", undefined);
                }}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select division</option>
                {divisions.map((div) => (
                  <option key={div.id} value={div.id}>
                    {div.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">District</label>
              <select
                {...register("district_id")}
                value={selectedDistrictId ?? ""}
                disabled={!selectedDivisionId}
                onChange={(e) => {
                  setValue("district_id", e.target.value || undefined);
                  setValue("area_id", undefined);
                }}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                <option value="">Select district</option>
                {districts.map((dist) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Area / Thana</label>
              <select
                {...register("area_id")}
                value={selectedAreaId ?? ""}
                disabled={!selectedDistrictId}
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                <option value="">Select area</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Full Address</label>
            <Input
              {...register("address")}
              placeholder="House 1, Road 1, Motijheel, Dhaka"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Latitude</label>
              <Input
                type="number"
                step="any"
                {...register("latitude", { valueAsNumber: true })}
                placeholder="23.7276"
              />
              {errors.latitude && (
                <p className="text-xs text-destructive">{errors.latitude.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Longitude</label>
              <Input
                type="number"
                step="any"
                {...register("longitude", { valueAsNumber: true })}
                placeholder="90.3972"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Find coordinates at{" "}
            <a
              href="https://www.latlong.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              latlong.net
            </a>
          </p>
        </CardContent>
      </Card>

      {/* Contact */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Phone</label>
              <Input {...register("phone")} placeholder="+880 1XXX-XXXXXX" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <Input
                type="email"
                {...register("email")}
                placeholder="info@mosque.org"
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Website</label>
              <Input
                type="url"
                {...register("website")}
                placeholder="https://mosque.org"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Facebook Page</label>
              <Input
                type="url"
                {...register("facebook")}
                placeholder="https://facebook.com/mosquepage"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Instagram</label>
              <Input
                type="url"
                {...register("instagram")}
                placeholder="https://instagram.com/mosquepage"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Twitter / X</label>
              <Input
                type="url"
                {...register("twitter")}
                placeholder="https://x.com/handle"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">YouTube Channel</label>
              <Input
                type="url"
                {...register("youtube")}
                placeholder="https://youtube.com/@channel"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isSubmitting} className="gap-2">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {mosque?.id ? "Save Changes" : "Create Mosque"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
