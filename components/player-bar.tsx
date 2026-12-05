import { HeartIcon, NextIcon, PlayIcon, PrevIcon } from "./icons";

export function PlayerBar() {
  return (
    <section
      aria-label="Player"
      className="flex h-[72px] shrink-0 items-center gap-3 border-t border-line bg-surface px-4 desk:h-[84px] desk:px-6"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="size-11 shrink-0 rounded-sm bg-surface-2 desk:size-14" />
        <div className="min-w-0">
          <p className="truncate text-h3 font-bold">Nothing playing</p>
          <p className="truncate text-small text-muted">
            Pick a song to start
          </p>
        </div>
        <button
          disabled
          aria-label="Like song"
          className="hidden size-11 items-center justify-center rounded-full text-muted opacity-40 tab:flex"
        >
          <HeartIcon />
        </button>
      </div>

      <div className="flex items-center gap-1">
        <button
          disabled
          aria-label="Previous"
          className="hidden size-11 items-center justify-center rounded-full text-muted opacity-40 tab:flex"
        >
          <PrevIcon />
        </button>
        <button
          disabled
          aria-label="Play"
          className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-ink opacity-40"
        >
          <PlayIcon />
        </button>
        <button
          disabled
          aria-label="Next"
          className="flex size-11 items-center justify-center rounded-full text-muted opacity-40"
        >
          <NextIcon />
        </button>
      </div>

      <div className="hidden flex-1 tab:block" />
    </section>
  );
}
