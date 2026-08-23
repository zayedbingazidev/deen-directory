"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/lib/hooks/use-toast";
import { useDivisions, useDistricts, useAreas } from "@/lib/hooks/use-locations";

type EntityType = "mosque" | "institute" | "speaker";

const INSTITUTE_TYPES = [
  { value: "madrasah", label: "Madrasah" },
  { value: "hifz_center", label: "Hifz Center" },
  { value: "university", label: "University / College" },
  { value: "language_school", label: "Language School" },
  { value: "online", label: "Online Institute" },
  { value: "dawah_center", label: "Dawah Center" },
  { value: "other", label: "Other" },
];

export function ContributeForm() {
  const router = useRouter();
  const [entityType, setEntityType] = useState<EntityType>("mosque");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [areaId, setAreaId] = useState("");

  const { divisions } = useDivisions();
  const divisionSlug = divisions.find((d) => d.id === divisionId)?.slug;
  const { districts } = useDistricts(divisionSlug);
  const districtSlug = districts.find((d) => d.id === districtId)?.slug;
  const { areas } = useAreas(districtSlug);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    const form = e.currentTarget;
    const data = new FormData(form);

    const submitter_name = data.get("_submitter_name") as string;
    const submitter_email = data.get("_submitter_email") as string;

    const proposed_data: Record<string, unknown> = {};
    data.forEach((value, key) => {
      if (!key.startsWith("_") && value !== "") proposed_data[key] = value;
    });

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity_type: entityType,
          proposed_data,
          submitter_name,
          submitter_email,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Submission failed");
      }

      setSubmitted(true);
    } catch (err) {
      toast({
        title: "Failed to submit",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Submission received!</h2>
          <p className="text-muted-foreground mb-6">
            Our team will review your submission and publish it if everything looks good. Thank you for contributing!
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => setSubmitted(false)}>
              Submit another
            </Button>
            <Button onClick={() => router.push("/")}>Go home</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Your details */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <h2 className="font-semibold">Your details</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Your name <span className="text-destructive">*</span>
              </label>
              <Input name="_submitter_name" required placeholder="Full name" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Your email <span className="text-destructive">*</span>
              </label>
              <Input name="_submitter_email" type="email" required placeholder="you@example.com" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            We may follow up if we need more information. Not published publicly.
          </p>
        </CardContent>
      </Card>

      {/* Type selector */}
      <Card>
        <CardContent className="p-5">
          <p className="text-sm font-medium mb-3">What are you adding?</p>
          <div className="grid grid-cols-3 gap-2">
            {(["mosque", "institute", "speaker"] as EntityType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setEntityType(type)}
                className={`py-3 px-4 rounded-lg border text-sm font-medium capitalize transition-colors ${
                  entityType === type
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-input hover:bg-accent"
                }`}
              >
                {type === "mosque" ? "🕌 Mosque" : type === "institute" ? "🏫 Institute" : "🎤 Speaker"}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Basic info */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <h2 className="font-semibold">Basic information</h2>

          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Name <span className="text-destructive">*</span>
            </label>
            <Input
              name="name"
              required
              placeholder={
                entityType === "mosque" ? "e.g. Baitul Mukarram National Mosque" :
                entityType === "institute" ? "e.g. Darul Uloom Waqf" :
                "e.g. Sheikh Abu Bakr"
              }
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Bengali name</label>
            <Input name="name_bn" placeholder="বাংলা নাম" className="font-bengali" />
          </div>

          {entityType === "institute" && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Type <span className="text-destructive">*</span>
              </label>
              <select
                name="institute_type"
                required
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select type...</option>
                {INSTITUTE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          )}

          {entityType === "speaker" && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Areas of expertise</label>
              <Input name="expertise_text" placeholder="e.g. Tafsir, Fiqh, Arabic (comma separated)" />
              <p className="text-xs text-muted-foreground mt-1">Separate multiple topics with commas</p>
            </div>
          )}

          {entityType === "speaker" && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Photo URL</label>
              <Input name="photo_url" type="url" placeholder="https://example.com/speaker-photo.jpg" />
              <p className="text-xs text-muted-foreground mt-1">Paste a direct link to the speaker&apos;s photo</p>
            </div>
          )}

          {entityType !== "speaker" && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">Cover image URL</label>
              <Input name="cover_image_url" type="url" placeholder="https://example.com/image.jpg" />
              <p className="text-xs text-muted-foreground mt-1">Paste a direct link to an image (JPEG, PNG, WebP)</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Location (not for speakers) */}
      {entityType !== "speaker" && (
        <Card>
          <CardContent className="p-5 space-y-4">
            <h2 className="font-semibold">Location</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Division</label>
                <select
                  name="division_id"
                  value={divisionId}
                  onChange={(e) => { setDivisionId(e.target.value); setDistrictId(""); setAreaId(""); }}
                  className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Select division...</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">District</label>
                <select
                  name="district_id"
                  value={districtId}
                  onChange={(e) => { setDistrictId(e.target.value); setAreaId(""); }}
                  disabled={!divisionId}
                  className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  <option value="">Select district...</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Area / Thana</label>
                <select
                  name="area_id"
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  disabled={!districtId}
                  className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  <option value="">Select area...</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Address</label>
              <Input name="address" placeholder="Street address, area" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Latitude</label>
                <Input name="latitude" type="number" step="any" placeholder="23.7276" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Longitude</label>
                <Input name="longitude" type="number" step="any" placeholder="90.3972" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Find coordinates at{" "}
              <a href="https://www.latlong.net/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">latlong.net</a>
              {" "}(optional but helps us place it on the map)
            </p>
          </CardContent>
        </Card>
      )}

      {/* Contact & Links */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <h2 className="font-semibold">
            Contact & links{" "}
            <span className="font-normal text-muted-foreground text-sm">(optional)</span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Phone</label>
              <Input name="phone" type="tel" placeholder="+880..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <Input name="email" type="email" placeholder="contact@..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Website</label>
              <Input name="website" type="url" placeholder="https://..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Facebook page</label>
              <Input name="facebook" type="url" placeholder="https://facebook.com/..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Instagram</label>
              <Input name="instagram" type="url" placeholder="https://instagram.com/..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Twitter / X</label>
              <Input name="twitter" type="url" placeholder="https://x.com/..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">YouTube channel</label>
              <Input name="youtube" type="url" placeholder="https://youtube.com/..." />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card>
        <CardContent className="p-5">
          <label className="text-sm font-medium mb-1.5 block">
            {entityType === "speaker" ? "Biography" : "Description"}{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            name={entityType === "speaker" ? "bio" : "description"}
            rows={4}
            placeholder={entityType === "speaker" ? "Brief biography..." : "About this place..."}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
          />
        </CardContent>
      </Card>

      {/* Notes for reviewer */}
      <Card>
        <CardContent className="p-5">
          <label className="text-sm font-medium mb-1.5 block">
            Anything else to add?{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <textarea
            name="submitter_notes"
            rows={2}
            placeholder="Additional context for the reviewer..."
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
          />
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit for review
      </Button>
    </form>
  );
}
