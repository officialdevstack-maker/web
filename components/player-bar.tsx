"use client";

import { formatDuration } from "@/lib/format";
import { Cover } from "./cover";
import {
  HeartIcon,
  MuteIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  VolumeIcon,
} from "./icons";
import { usePlayer, usePlayerTime } from "./player-provider";
import { Slider } from "./slider";

const iconBtn =
  "flex size-11 items-center justify-center rounded-full text-muted transition-colors duration-[120ms] hover:text-text disabled:opacity-40 disabled:hover:text-muted";

export function PlayerBar() {
  const p = usePlayer();
  const { currentTime, duration } = usePlayerTime();
  const { current, isPlaying } = p;
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <section
      aria-label="Player"
      className="relative flex h-[72px] shrink-0 items-center gap-3 border-t border-line bg-surface px-4 desk:h-[84px] desk:px-6"
    >
      <p className="sr-only" aria-live="polite">
        {current ? `Now playing ${current.title} by ${current.artist.name}` : ""}
      </p>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 bg-line tab:hidden"
      >
        <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        {current ? (
          <Cover
            track={current}
            className="size-11 shrink-0 rounded-sm desk:size-14"
          />
        ) : (
          <div className="size-11 shrink-0 rounded-sm bg-surface-2 desk:size-14" />
        )}
        <div className="min-w-0">
          <p className="truncate text-h3 font-bold">
            {current ? current.title : "Nothing playing"}
          </p>
          <p
            className="truncate text-small text-muted"
            role={p.playbackError ? "status" : undefined}
          >
            {p.playbackError ??
              (current ? current.artist.name : "Pick a song to start")}
          </p>
        </div>
        <button
          disabled
          aria-label="Like song"
          className={`${iconBtn} hidden tab:flex`}
        >
          <HeartIcon />
        </button>
      </div>

      <div className="flex flex-col items-center desk:w-[min(560px,40%)]">
        <div className="flex items-center gap-1">
          <button
            onClick={p.prev}
            disabled={!current}
            aria-label="Previous"
            className={`${iconBtn} hidden tab:flex`}
          >
            <PrevIcon />
          </button>
          <button
            onClick={p.toggle}
            disabled={!current}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-ink transition-transform duration-[120ms] active:scale-[0.97] disabled:opacity-40"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            onClick={p.next}
            disabled={!p.hasNext}
            aria-label="Next"
            className={iconBtn}
          >
            <NextIcon />
          </button>
        </div>

        <div className="hidden w-full items-center gap-2 text-small text-muted desk:flex">
          <span className="tnum w-10 text-right">
            {formatDuration(currentTime)}
          </span>
          <Slider
            value={currentTime}
            max={duration}
            onChange={p.seek}
            label="Seek"
            valueText={`${formatDuration(currentTime)} of ${formatDuration(duration)}`}
          />
          <span className="tnum w-10">{formatDuration(duration)}</span>
        </div>
      </div>

      <div className="hidden flex-1 items-center justify-end gap-1 tab:flex">
        <button
          onClick={p.toggleMute}
          aria-label={p.muted ? "Unmute" : "Mute"}
          className={iconBtn}
        >
          {p.muted || p.volume === 0 ? <MuteIcon /> : <VolumeIcon />}
        </button>
        <Slider
          value={p.muted ? 0 : p.volume * 100}
          max={100}
          onChange={(v) => p.setVolume(v / 100)}
          label="Volume"
          className="hidden max-w-24 desk:block"
        />
      </div>
    </section>
  );
}
