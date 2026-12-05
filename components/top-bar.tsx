import Link from "next/link";
import { Suspense } from "react";
import { SignInLink } from "@/components/auth/sign-in-link";
import { getSession } from "@/lib/auth";
import { SearchField } from "./search-field";

export async function TopBar() {
  const session = await getSession();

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
      {session ? (
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden max-w-36 truncate text-small text-muted desk:block">
            {session.name}
          </span>
          <form action="/auth/logout" method="post">
            <button
              type="submit"
              className="min-h-11 rounded-full bg-surface-2 px-4 text-small font-bold transition-colors hover:bg-line"
            >
              Sign out
            </button>
          </form>
        </div>
      ) : (
        <SignInLink
          href="/auth/login"
          className="min-h-11 shrink-0 rounded-full bg-accent px-4 py-2 text-small font-bold text-accent-ink transition-transform active:scale-[0.97]"
        >
          Sign in
        </SignInLink>
      )}
    </header>
  );
}

export function TopBarFallback() {
  return (
    <header className="flex items-center gap-3 px-4 py-3 tab:px-8">
      <Link
        href="/"
        className="font-display text-h2 font-extrabold tab:hidden"
        aria-label="Spur Music home"
      >
        spur<span className="text-muted">.</span>music
      </Link>
      <div className="ml-auto hidden h-11 w-full max-w-md rounded-full border border-line tab:block" />
      <div className="h-11 w-20 shrink-0 rounded-full bg-surface-2" />
    </header>
  );
}
