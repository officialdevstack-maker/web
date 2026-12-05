import Link from "next/link";
import { Suspense } from "react";
import { SearchField } from "./search-field";

export function TopBar() {
  return (
    <header className="flex items-center gap-3 px-4 py-3 tab:px-8">
      <Link
        href="/"
        className="font-display text-h2 font-extrabold tab:hidden"
        aria-label="Spur Music home"
      >
        spur<span className="text-muted">.</span>music
      </Link>

      <div className="ml-auto hidden w-full max-w-md tab:block">
        <Suspense
          fallback={<div className="h-11 rounded-full border border-line" />}
        >
          <SearchField />
        </Suspense>
      </div>
    </header>
  );
}
