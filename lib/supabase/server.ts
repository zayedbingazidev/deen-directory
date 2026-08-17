// ============================================================
// SUPABASE SERVER CLIENT
//
// Creates a server-side Supabase client that reads cookies from
// the incoming request. Used in:
// - Server Components (async components)
// - Route Handlers (app/api/*)
// - Server Actions
//
// Never import this in 'use client' components — use client.ts instead.
// ============================================================

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options as Parameters<typeof cookieStore.set>[2])
            );
          } catch {
            // Server Components can't set cookies — this is expected.
            // The middleware handles cookie refreshing.
          }
        },
      },
    }
  );
}

// ============================================================
// SUPABASE ADMIN CLIENT
//
// Uses the SERVICE ROLE key — bypasses ALL RLS policies.
// Only use this in trusted server-side code (API routes, scripts).
// NEVER expose the service role key on the client side.
// ============================================================

import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
