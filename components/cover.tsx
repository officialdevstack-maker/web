import { coverGradient, coverInitials } from "@/lib/cover";
import type { TrackView } from "@/lib/types";

export function Cover({
  track,
  className = "",
}: {
  track: Pick<TrackView, "title" | "coverUrl" | "artist">;
  className?: string;
}) {
  const alt = `Cover for ${track.title} by ${track.artist.name}`;

  if (track.coverUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={track.coverUrl}
        alt={alt}
        loading="lazy"
        className={`aspect-square object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      style={{ background: coverGradient(track.title) }}
      className={`relative aspect-square overflow-hidden ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute bottom-2 left-2 font-display text-h3 font-extrabold text-white/90"
      >
        {coverInitials(track.title)}
      </span>
    </div>
  );
}
