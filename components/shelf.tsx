import { useId } from "react";
import type { TrackView } from "@/lib/types";
import { TrackCard } from "./track-card";

export function Shelf({
  title,
  tracks,
}: {
  title: string;
  tracks: TrackView[];
}) {
  const headingId = useId();
  if (tracks.length === 0) return null;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-h2 font-bold">
        {title}
      </h2>
      <ul className="-mx-4 mt-3 flex snap-x gap-4 overflow-x-auto px-4 pb-2 tab:mx-0 tab:grid tab:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] tab:overflow-visible tab:px-0 tab:pb-0">
        {tracks.map((t) => (
          <li key={t.id} className="w-[150px] shrink-0 snap-start tab:w-auto">
            <TrackCard track={t} queue={tracks} />
          </li>
        ))}
      </ul>
    </section>
  );
}
