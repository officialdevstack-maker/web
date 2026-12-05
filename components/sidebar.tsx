"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActive } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[72px] shrink-0 flex-col bg-surface tab:flex desk:w-[220px]">
      <Link
        href="/"
        className="px-4 py-6 font-display text-h2 font-extrabold desk:px-6"
        aria-label="Spur Music home"
      >
        <span className="desk:hidden">s.</span>
        <span className="hidden desk:inline">
          spur<span className="text-muted">.</span>music
        </span>
      </Link>

      <nav aria-label="Main" className="flex flex-col gap-1 px-2 desk:px-3">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              aria-label={label}
              className={`flex h-11 items-center justify-center gap-3 rounded-md px-3 transition-colors duration-[120ms] desk:justify-start ${
                active
                  ? "bg-surface-2 text-text"
                  : "text-muted hover:text-text"
              }`}
            >
              <Icon filled={active} />
              <span className="hidden text-body font-bold desk:inline">
                {label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
