"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { coverGradient, coverInitials } from "@/lib/cover";
import type { Artist, TrackView } from "@/lib/types";
import { TrackRow } from "./track-row";

type Data = { tracks: TrackView[]; artists: Artist[] };
type Result = { q: string; data?: Data; error?: boolean };

function RowSkeletons() {
  return (
    <div aria-busy="true" aria-label="Loading results" className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-2 py-2">
          <div className="size-11 rounded-sm bg-surface" />
          <div className="flex-1 space-y-1">
            <div className="h-6 w-1/2 rounded-sm bg-surface" />
            <div className="h-[18px] w-1/3 rounded-sm bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchResults({ children }: { children: React.ReactNode }) {
  const q = (useSearchParams().get("q") ?? "").trim();
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!q) return;
    const ctrl = new AbortController();

    fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error("Search failed");
        return r.json() as Promise<Data>;
      })
      .then((data) => setResult({ q, data }))
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setResult({ q, error: true });
      });

    return () => ctrl.abort();
  }, [q, attempt]);

  if (!q) return <>{children}</>;

  const loading = result?.q !== q;

  if (loading && !result) return <RowSkeletons />;

  if (result?.error && !loading) {
    return (
      <div>
        <p className="text-muted">
          We couldn’t load results. Check your connection and try again.
        </p>
        <button
          onClick={() => {
            setResult(null);
            setAttempt((n) => n + 1);
          }}
          className="mt-3 h-11 rounded-md bg-surface-2 px-4 font-bold hover:bg-line"
        >
          Try again
        </button>
      </div>
    );
  }

  const data = result?.data;
  if (!data) return <RowSkeletons />;

  const empty = data.tracks.length === 0 && data.artists.length === 0;

  if (empty && !loading) {
    return (
      <div className="space-y-8">
        <p className="text-muted">
          No results for “{q}”. Try an artist or genre.
        </p>
        {children}
      </div>
    );
  }

  return (
    <div
      className={`space-y-8 transition-opacity duration-[120ms] ${loading ? "opacity-60" : ""}`}
    >
      <p role="status" className="sr-only">
        {loading
          ? "Searching"
          : `${data.tracks.length} songs and ${data.artists.length} artists found`}
      </p>

      {data.tracks.length > 0 && (
        <section aria-labelledby="songs-heading">
          <h2 id="songs-heading" className="font-display text-h2 font-bold">
            Songs
          </h2>
          <ul className="mt-2">
            {data.tracks.map((t) => (
              <li key={t.id}>
                <TrackRow track={t} queue={data.tracks} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.artists.length > 0 && (
        <section aria-labelledby="artists-heading">
          <h2 id="artists-heading" className="font-display text-h2 font-bold">
            Artists
          </h2>
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
            {data.artists.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  style={{ background: coverGradient(a.name) }}
                  className="flex size-12 shrink-0 items-center justify-center rounded-full font-display text-h3 font-extrabold text-white"
                >
                  {coverInitials(a.name)}
                </span>
                <span className="truncate text-h3 font-bold">{a.name}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
