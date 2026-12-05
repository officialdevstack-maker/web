"use client";

import { formatDuration } from "@/lib/format";
import type { TrackView } from "@/lib/types";
import { Cover } from "./cover";
import { LikeButton } from "./like-button";
import { usePlayer } from "./player-provider";

export function TrackRow({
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
    <div className="flex items-center rounded-md transition-colors duration-[120ms] hover:bg-surface">
      <button
        onClick={() => play(track, queue)}
        aria-label={`${playing ? "Pause" : "Play"} ${track.title} by ${track.artist.name}`}
        className="grid min-h-11 min-w-0 flex-1 grid-cols-[44px_1fr_auto] items-center gap-3 rounded-md px-2 py-2 text-left tab:grid-cols-[44px_1fr_140px_48px]"
      >
      <span className="relative block size-11">
        <Cover track={track} className="size-11 rounded-sm" />
        {active && (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center rounded-sm bg-black/55"
          >
            <span className="eq" data-playing={playing}>
              <span />
              <span />
              <span />
            </span>
          </span>
        )}
      </span>

      <span className="min-w-0">
        <span
          className={`block truncate text-h3 font-bold ${active ? "text-accent" : ""}`}
        >
          {track.title}
        </span>
        <span className="block truncate text-small text-muted">
          {track.artist.name}
        </span>
      </span>

      <span className="hidden truncate text-small text-muted tab:block">
        {track.genre.name}
      </span>
      <span className="tnum text-right text-small text-muted">
        {formatDuration(track.durationSec)}
      </span>
      </button>
      <LikeButton track={track} />
    </div>
  );
}
