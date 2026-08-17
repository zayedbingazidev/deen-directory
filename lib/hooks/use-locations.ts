// ============================================================
// LOCATION HOOKS
// Client-side hooks for fetching divisions and districts.
// Used in filter dropdowns and location pickers.
// ============================================================

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Division, District, Area } from "@/lib/types/database";

export function useDivisions() {
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("divisions")
      .select("id, name, name_bn, slug")
      .order("name")
      .then(({ data }) => {
        setDivisions((data as Division[]) ?? []);
        setLoading(false);
      });
  }, []);

  return { divisions, loading };
}

// Fetches districts for a given division slug
export function useDistricts(divisionSlug?: string) {
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!divisionSlug) {
      setDistricts([]);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    supabase
      .from("districts")
      .select("id, name, name_bn, slug, division_id, divisions!inner(slug)")
      .eq("divisions.slug", divisionSlug)
      .order("name")
      .then(({ data }) => {
        setDistricts((data as District[]) ?? []);
        setLoading(false);
      });
  }, [divisionSlug]);

  return { districts, loading };
}

// Fetches areas for a given district slug
export function useAreas(districtSlug?: string) {
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!districtSlug) {
      setAreas([]);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    supabase
      .from("areas")
      .select("id, name, name_bn, slug, district_id, districts!inner(slug)")
      .eq("districts.slug", districtSlug)
      .order("name")
      .then(({ data }) => {
        setAreas((data as Area[]) ?? []);
        setLoading(false);
      });
  }, [districtSlug]);

  return { areas, loading };
}
