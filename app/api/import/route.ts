// ============================================================
// API — BULK IMPORT
// POST /api/import
//
// Validates and imports mosques/speakers from CSV/Excel.
// Returns a detailed report of successes and failures.
// Only admins can use this endpoint.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { MosqueImportRowSchema, SpeakerImportRowSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Check that the user is an admin
  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"]);

  if (!roles || roles.length === 0) {
    return NextResponse.json({ error: "Forbidden — admin access required" }, { status: 403 });
  }

  const body = await request.json();
  const { type, rows } = body;

  if (!type || !rows || !Array.isArray(rows)) {
    return NextResponse.json(
      { error: "Invalid payload — type and rows are required" },
      { status: 400 }
    );
  }

  if (!["mosque", "speaker"].includes(type)) {
    return NextResponse.json(
      { error: "type must be 'mosque' or 'speaker'" },
      { status: 400 }
    );
  }

  if (rows.length > 500) {
    return NextResponse.json(
      { error: "Maximum 500 rows per import" },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();
  const results = {
    total: rows.length,
    imported: 0,
    failed: 0,
    errors: [] as { row: number; field?: string; message: string }[],
  };

  if (type === "mosque") {
    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 1;
      const row = rows[i];

      // Validate the row
      const validation = MosqueImportRowSchema.safeParse(row);

      if (!validation.success) {
        results.failed++;
        validation.error.errors.forEach((err) => {
          results.errors.push({
            row: rowNum,
            field: err.path.join("."),
            message: err.message,
          });
        });
        continue;
      }

      const data = validation.data;

      // Resolve division/district IDs from names
      let divisionId: string | undefined;
      let districtId: string | undefined;

      if (data.division) {
        const { data: div } = await adminClient
          .from("divisions")
          .select("id")
          .ilike("name", data.division)
          .single();
        divisionId = div?.id;
      }

      if (data.district && divisionId) {
        const { data: dist } = await adminClient
          .from("districts")
          .select("id")
          .eq("division_id", divisionId)
          .ilike("name", data.district)
          .single();
        districtId = dist?.id;
      }

      // Generate a unique slug
      let slug = slugify(data.name);
      const { data: existing } = await adminClient
        .from("mosques")
        .select("id")
        .eq("slug", slug)
        .single();

      if (existing) {
        // Append a random suffix to avoid collision
        slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      }

      // Insert the mosque
      const { error } = await adminClient.from("mosques").insert({
        name: data.name,
        name_bn: data.name_bn ?? null,
        name_ar: data.name_ar ?? null,
        slug,
        address: data.address ?? null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        website: data.website ?? null,
        division_id: divisionId ?? null,
        district_id: districtId ?? null,
        status: "draft",  // Imports start as draft for review
        created_by: user.id,
      });

      if (error) {
        results.failed++;
        results.errors.push({
          row: rowNum,
          message: error.message,
        });
        continue;
      }

      // Insert prayer times if provided
      if (data.fajr || data.dhuhr || data.asr || data.maghrib || data.isha) {
        const { data: mosque } = await adminClient
          .from("mosques")
          .select("id")
          .eq("slug", slug)
          .single();

        if (mosque) {
          await adminClient.from("mosque_prayer_times").insert({
            mosque_id: mosque.id,
            fajr: data.fajr ?? null,
            dhuhr: data.dhuhr ?? null,
            asr: data.asr ?? null,
            maghrib: data.maghrib ?? null,
            isha: data.isha ?? null,
          });
        }
      }

      results.imported++;
    }

    // Log the bulk import
    await adminClient.from("activity_logs").insert({
      user_id: user.id,
      action: "imported",
      entity_type: "mosque",
      entity_name: `${results.imported} mosques`,
      metadata: { total: results.total, failed: results.failed },
    });
  } else if (type === "speaker") {
    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 1;
      const row = rows[i];

      const validation = SpeakerImportRowSchema.safeParse(row);

      if (!validation.success) {
        results.failed++;
        validation.error.errors.forEach((err) => {
          results.errors.push({
            row: rowNum,
            field: err.path.join("."),
            message: err.message,
          });
        });
        continue;
      }

      const data = validation.data;

      let slug = slugify(data.name);
      const { data: existing } = await adminClient
        .from("speakers")
        .select("id")
        .eq("slug", slug)
        .single();

      if (existing) {
        slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      }

      const { error } = await adminClient.from("speakers").insert({
        name: data.name,
        name_bn: data.name_bn ?? null,
        slug,
        bio: data.bio ?? null,
        expertise: data.expertise
          ? data.expertise.split(",").map((s) => s.trim())
          : [],
        organisations: data.organisations
          ? data.organisations.split(",").map((s) => s.trim())
          : [],
        facebook: data.facebook ?? null,
        youtube: data.youtube ?? null,
        status: "draft",
        created_by: user.id,
      });

      if (error) {
        results.failed++;
        results.errors.push({ row: rowNum, message: error.message });
        continue;
      }

      results.imported++;
    }

    await adminClient.from("activity_logs").insert({
      user_id: user.id,
      action: "imported",
      entity_type: "speaker",
      entity_name: `${results.imported} speakers`,
      metadata: { total: results.total, failed: results.failed },
    });
  }

  return NextResponse.json(results);
}

export const runtime = 'edge';
