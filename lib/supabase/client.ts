// ============================================================
// SUPABASE CLIENT — Browser-side client
//
// Use this in Client Components ('use client') and browser code.
// For Server Components and API routes, use the server client.
// The browser client uses the ANON key and respects RLS.
// ============================================================

import { createBrowserClient } from '@supabase/ssr';

// Singleton pattern — one client instance per browser session
let client: ReturnType<typeof createBrowserClient> | undefined;

export function createClient() {
  if (client) return client;

  client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  return client;
}
