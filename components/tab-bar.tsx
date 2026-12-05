"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActive } from "./nav-items";

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="flex h-14 shrink-0 border-t border-line bg-surface tab:hidden"
    >
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-small font-medium ${
              active ? "text-text" : "text-muted"
            }`}
          >
            <Icon filled={active} className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
