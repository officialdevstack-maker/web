"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/tracks", label: "Tracks" },
  { href: "/admin/artists", label: "Artists" },
  { href: "/admin/genres", label: "Genres" },
  { href: "/admin/users", label: "Users" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <aside className="flex shrink-0 items-center gap-4 overflow-x-auto border-b border-line bg-surface px-4 py-2 tab:w-[200px] tab:flex-col tab:items-stretch tab:gap-0 tab:overflow-visible tab:border-b-0 tab:px-3 tab:py-0">
      <Link
        href="/admin"
        className="shrink-0 font-display text-h2 font-extrabold tab:px-3 tab:py-6"
      >
        spur<span className="text-muted">.</span>admin
      </Link>

      <nav aria-label="Admin" className="flex gap-1 tab:flex-col">
        {ITEMS.map(({ href, label }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-11 items-center rounded-md px-3 text-body font-bold ${
                active ? "bg-surface-2 text-text" : "text-muted hover:text-text"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/"
        className="ml-auto flex h-11 shrink-0 items-center rounded-md px-3 text-small text-muted hover:text-text tab:ml-0 tab:mt-auto tab:mb-4"
      >
        ← Back to player
      </Link>
    </aside>
  );
}
