"use client";

import { HeartIcon } from "./icons";
import { useLikes } from "./likes-provider";

export function LikeButton({
  track,
  className = "flex",
}: {
  track: { id: string; title: string } | null;
  className?: string;
}) {
  const { ready, isLiked, toggle } = useLikes();
  const liked = track ? isLiked(track.id) : false;

  return (
    <button
      type="button"
      disabled={!track || !ready}
      onClick={() => track && toggle(track)}
      aria-pressed={liked}
      aria-label={track ? `Like ${track.title}` : "Like song"}
      className={`${className} size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-[120ms] disabled:opacity-40 ${
        liked ? "text-text" : "text-muted hover:text-text"
      }`}
    >
      <HeartIcon filled={liked} />
    </button>
  );
}
