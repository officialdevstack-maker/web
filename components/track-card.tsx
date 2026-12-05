"use client";

import { Cover } from "./cover";
import { PauseIcon, PlayIcon } from "./icons";
import { usePlayer } from "./player-provider";
import type { TrackView } from "@/lib/types";

export function TrackCard({
  track,
  queue,
}: {
  track: TrackView;
  queue: TrackView[];
}) {
  const { current, isPlaying, play } = usePlayer();
  const active = current?.id === track.id;
  const playing = active && isPlaying;

  return (
    <div className="group">
      <button
        onClick={() => play(track, queue)}
        aria-label={`${playing ? "Pause" : "Play"} ${track.title} by ${track.artist.name}`}
        className="block w-full rounded-md text-left"
      >
        <span className="relative block">
          <Cover track={track} className="w-full rounded-md" />
          <span
            aria-hidden="true"
            data-active={active}
            className="play-badge absolute bottom-2 right-2 flex size-12 items-center justify-center rounded-full bg-accent text-accent-ink"
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </span>
        </span>
        <span
          className={`mt-2 block truncate text-h3 font-bold ${active ? "text-accent" : ""}`}
        >
          {track.title}
        </span>
        <span className="block truncate text-small text-muted">
          {track.artist.name}
        </span>
      </button>
    </div>
  );
}
