// ============================================================
// LOGIN PAGE
// Supabase Auth — email/password + Google OAuth
// ============================================================

import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const runtime = 'edge';

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Deen Directory account.",
};

interface PageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export default async function LoginPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { redirect: to } = await searchParams;
    // Only follow internal paths that aren't /login itself
    const destination = to && to.startsWith("/") && !to.startsWith("/login") ? to : "/admin";
    redirect(destination);
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-white text-lg">☪</span>
            </div>
            <span className="text-xl font-bold text-gradient">Deen Directory</span>
          </Link>
          <h1 className="text-2xl font-bold mt-6">Welcome back</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Sign in to access your account
          </p>
        </div>

        <Suspense>
          <LoginForm />
        </Suspense>

      </div>
    </div>
  );
}
