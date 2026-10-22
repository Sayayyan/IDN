"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Live search input: filters as the user types (debounced ~350ms) by
 * replacing the `q` query param. No submit button needed. Preserves the
 * other query params (`status`, `view`); empty input clears `q` from the URL.
 */
export function ExploreSearch({
  initialQuery,
  isId,
}: {
  initialQuery: string;
  isId: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialQuery);
  /** Last value written to the URL, so the input never rewrites other params. */
  const committed = useRef(initialQuery);

  useEffect(() => {
    // The input already matches the URL: nothing to sync. This also stops a
    // pending debounced replace from rolling back an unrelated query change
    // (for example switching the Explore layout or status filter) because the
    // URL is only rewritten when the learner actually edits the field.
    if (value === committed.current) return;

    const handle = setTimeout(() => {
      const trimmed = value.trim();
      committed.current = trimmed;
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) {
        params.set("q", trimmed);
      } else {
        params.delete("q");
      }
      // Reset to page start whenever the query changes.
      params.delete("page");

      const next = params.toString();
      router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    }, 350);

    return () => clearTimeout(handle);
  }, [value, pathname, router, searchParams]);

  return (
    <div className="relative flex-1">
      <label htmlFor="explore-q" className="sr-only">
        {isId ? "Cari budaya" : "Search cultures"}
      </label>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-subtle"
      >
        <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="m13.5 13.5 3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <input
        id="explore-q"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={isId ? "Cari budaya…" : "Search cultures…"}
        autoComplete="off"
        className="h-10 w-full rounded-md border border-border bg-surface pl-9 pr-3 text-sm text-fg placeholder:text-text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
    </div>
  );
}
