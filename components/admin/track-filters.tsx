"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Genre } from "@/lib/types";

const field =
  "h-11 w-full rounded-sm border border-line bg-bg px-3 text-body";

export function TrackFilters({ genres }: { genres: Genre[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const urlQ = sp.get("q") ?? "";

  const [q, setQ] = useState(urlQ);
  const [focused, setFocused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!focused) setQ(urlQ);
  }, [urlQ, focused]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    const s = next.toString();
    router.replace(s ? `/admin/tracks?${s}` : "/admin/tracks", { scroll: false });
  }

  return (
    <div className="grid gap-3 tab:grid-cols-[1fr_180px_160px]">
      <label className="block text-small font-medium">
        Search
        <input
          type="search"
          value={q}
          placeholder="Title, artist or genre"
          autoComplete="off"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            setQ(e.target.value);
            clearTimeout(timer.current);
            const value = e.target.value;
            timer.current = setTimeout(() => update({ q: value.trim() }), 200);
          }}
          className={`${field} mt-1`}
        />
      </label>

      <label className="block text-small font-medium">
        Genre
        <select
          value={sp.get("genre") ?? ""}
          onChange={(e) => update({ genre: e.target.value })}
          className={`${field} mt-1`}
        >
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.slug}>
              {g.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-small font-medium">
        Status
        <select
          value={sp.get("status") ?? ""}
          onChange={(e) => update({ status: e.target.value })}
          className={`${field} mt-1`}
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </label>
    </div>
  );
}
