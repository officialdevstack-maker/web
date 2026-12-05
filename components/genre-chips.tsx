"use client";

import type { Genre } from "@/lib/types";

export function GenreChips({
  genres,
  selected,
  onSelect,
}: {
  genres: Genre[];
  selected: string;
  onSelect: (slug: string) => void;
}) {
  const items = [{ id: "all", name: "All", slug: "all" }, ...genres];

  return (
    <div
      role="group"
      aria-label="Filter by genre"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 tab:mx-0 tab:px-0"
    >
      {items.map((g) => {
        const on = selected === g.slug;
        return (
          <button
            key={g.id}
            onClick={() => onSelect(g.slug)}
            aria-pressed={on}
            className={`h-11 shrink-0 rounded-full px-4 text-body font-bold transition-colors duration-[120ms] ${
              on
                ? "bg-accent text-accent-ink"
                : "bg-surface-2 text-text hover:bg-line"
            }`}
          >
            {g.name}
          </button>
        );
      })}
    </div>
  );
}
