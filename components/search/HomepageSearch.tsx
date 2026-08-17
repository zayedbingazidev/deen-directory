// ============================================================
// HOMEPAGE SEARCH
// Client component — handles instant search input with
// debounce and navigates to the search results page.
// ============================================================

"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HomepageSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      className="flex flex-col sm:flex-row gap-2 max-w-xl mx-auto"
    >
      <div className="relative flex-1">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search mosques, institutes, speakers..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-12 text-base bg-white text-foreground border-0 shadow-lg rounded-xl focus-visible:ring-emerald-400"
          aria-label="Search"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-12 px-6 rounded-xl shadow-lg bg-emerald-500 hover:bg-emerald-400 text-white border-0"
      >
        Search
      </Button>
    </form>
  );
}
