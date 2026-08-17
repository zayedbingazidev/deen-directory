// ============================================================
// 404 PAGE
// ============================================================

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-8xl font-bold text-muted-foreground/20">404</p>
        <h1 className="text-2xl font-bold mt-4">Page not found</h1>
        <p className="text-muted-foreground mt-2 mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
          <Link href="/mosques">
            <Button variant="outline">Browse Mosques</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
