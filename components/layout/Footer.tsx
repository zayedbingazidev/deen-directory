// ============================================================
// SITE FOOTER
// ============================================================

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white text-sm">☪</span>
              </div>
              <span className="text-gradient">Deen Directory</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The most comprehensive Islamic directory in Bangladesh. Find mosques,
              institutes, and speakers near you.
            </p>
          </div>

          {/* Directory Links */}
          <div>
            <h3 className="font-semibold mb-3 text-sm">Directory</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                { href: "/mosques", label: "Mosques" },
                { href: "/institutes", label: "Institutes" },
                { href: "/speakers", label: "Speakers" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Browse by Division */}
          <div>
            <h3 className="font-semibold mb-3 text-sm">Browse by Division</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                "Dhaka", "Chattogram", "Rajshahi",
                "Khulna", "Barisal", "Sylhet",
              ].map((div) => (
                <li key={div}>
                  <Link
                    href={`/mosques?division=${div.toLowerCase()}`}
                    className="hover:text-foreground transition-colors"
                  >
                    {div}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h3 className="font-semibold mb-3 text-sm">Platform</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {[
                { href: "/about", label: "About" },
                { href: "/contribute", label: "Contribute" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Deen Directory Bangladesh. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built with ❤️ for the Muslim community of Bangladesh
          </p>
        </div>
      </div>
    </footer>
  );
}
