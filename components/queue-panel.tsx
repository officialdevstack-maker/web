"use client";

import { useRef } from "react";
import { Cover } from "./cover";
import { ArrowUpIcon, CloseIcon, QueueIcon } from "./icons";
import { usePlayer } from "./player-provider";

const iconBtn =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors duration-[120ms] hover:text-text disabled:opacity-40 disabled:hover:text-muted";

export function QueuePanel() {
  const p = usePlayer();
  const ref = useRef<HTMLDialogElement>(null);
  const upcoming = p.queue.slice(p.index + 1);

  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} aria-label="Queue" className={iconBtn}>
        <QueueIcon />
      </button>
      <dialog
        ref={ref}
        aria-labelledby="queue-title"
        className="sheet m-0 mt-auto max-h-[80dvh] w-full max-w-none overflow-y-auto rounded-t-lg border border-line bg-surface-2 p-4 text-left text-text shadow-[0_12px_32px_rgba(0,0,0,.45)] backdrop:bg-black/60 tab:ml-auto tab:mt-0 tab:h-dvh tab:max-h-none tab:w-[400px] tab:rounded-none tab:border-y-0 tab:border-r-0 tab:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="queue-title" className="font-display text-h2 font-bold">Queue</h2>
          <button type="button" autoFocus onClick={() => ref.current?.close()} className="h-11 rounded-md px-3 text-muted hover:text-text">
            Close
          </button>
        </div>
        {!p.current ? (
          <p className="mt-6 text-muted">Nothing playing. Pick a song to start.</p>
        ) : (
          <>
            <h3 className="mt-6 text-small font-medium text-muted">Now playing</h3>
            <div className="mt-2 flex items-center gap-3">
              <Cover track={p.current} className="size-11 shrink-0 rounded-sm" />
              <div className="min-w-0">
                <p className="truncate text-h3 font-bold text-accent">{p.current.title}</p>
                <p className="truncate text-small text-muted">{p.current.artist.name}</p>
              </div>
            </div>
            <h3 className="mt-6 text-small font-medium text-muted">Next up</h3>
            {upcoming.length === 0 ? (
              <p className="mt-2 text-muted">Nothing queued after this song.</p>
            ) : (
              <>
                <ul className="mt-2">
                  {upcoming.map((track, i) => {
                    const at = p.index + 1 + i;
                    return (
                      <li key={track.id} className="flex items-center gap-1">
                        <button type="button" onClick={() => p.playAt(at)} aria-label={`Play ${track.title} by ${track.artist.name}`} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md px-1 py-1 text-left hover:bg-surface">
                          <Cover track={track} className="size-11 shrink-0 rounded-sm" />
                          <span className="min-w-0">
                            <span className="block truncate text-h3 font-bold">{track.title}</span>
                            <span className="block truncate text-small text-muted">{track.artist.name}</span>
                          </span>
                        </button>
                        <button type="button" onClick={() => p.moveUp(at)} disabled={i === 0} aria-label={`Move ${track.title} up`} className={iconBtn}>
                          <ArrowUpIcon />
                        </button>
                        <button type="button" onClick={() => p.removeFromQueue(at)} aria-label={`Remove ${track.title} from queue`} className={iconBtn}>
                          <CloseIcon />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <button type="button" onClick={p.clearUpcoming} className="mt-4 h-11 rounded-md bg-surface px-4 font-bold hover:bg-line">
                  Clear queue
                </button>
              </>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
