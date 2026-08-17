import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

export async function GET() {
  const supabase = await createClient();

  const [
    { count: mosques },
    { count: institutes },
    { count: speakers },
  ] = await Promise.all([
    supabase.from("mosques").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("institutes").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("speakers").select("*", { count: "exact", head: true }).eq("status", "published"),
  ]);

  return NextResponse.json({
    mosques: mosques ?? 0,
    institutes: institutes ?? 0,
    speakers: speakers ?? 0,
  });
}

export const runtime = 'edge';
