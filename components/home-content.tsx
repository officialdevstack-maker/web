"use client";

import { useState } from "react";
import type { Genre, TrackView } from "@/lib/types";
import { GenreChips } from "./genre-chips";
import { Shelf } from "./shelf";

export type GenreShelf = { genre: Genre; tracks: TrackView[] };

export function HomeContent({
  genres,
  trending,
  shelves,
}: {
  genres: Genre[];
  trending: TrackView[];
  shelves: GenreShelf[];
}) {
  const [selected, setSelected] = useState("all");

  if (trending.length === 0) {
    return <p className="mt-8 text-muted">No songs yet. Check back soon.</p>;
  }

  const visible =
    selected === "all"
      ? shelves
      : shelves.filter((s) => s.genre.slug === selected);
  const selectedName = genres.find((g) => g.slug === selected)?.name;

  return (
    <>
      <div className="mt-6">
        <GenreChips
          genres={genres}
          selected={selected}
          onSelect={setSelected}
        />
      </div>

      <div className="mt-8 space-y-8">
        {selected === "all" && <Shelf title="Trending now" tracks={trending} />}
        {visible.map(({ genre, tracks }) => (
          <Shelf key={genre.id} title={genre.name} tracks={tracks} />
        ))}

        {selected !== "all" && visible.every((s) => s.tracks.length === 0) && (
          <div>
            <p className="text-muted">
              No {selectedName} songs yet. Try another genre.
            </p>
            <button
              onClick={() => setSelected("all")}
              className="mt-3 h-11 rounded-md bg-surface-2 px-4 font-bold hover:bg-line"
            >
              Show all genres
            </button>
          </div>
        )}
      </div>
    </>
  );
}
