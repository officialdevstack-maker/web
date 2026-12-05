import Link from "next/link";
import { SearchIcon } from "./icons";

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

      <form
        action="/search"
        role="search"
        className="relative ml-auto hidden w-full max-w-md tab:block"
      >
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          placeholder="What do you want to hear?"
          aria-label="Search songs, artists and genres"
          className="h-11 w-full rounded-full border border-line bg-bg pl-10 pr-4 text-body placeholder:text-muted"
        />
      </form>
    </header>
  );
}
