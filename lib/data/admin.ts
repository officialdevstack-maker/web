import "server-only";
import { requireAdmin } from "../auth";
import type { TrackView } from "../types";
import { toView } from "./index";
import { tracks } from "./seed";

export const SORT_KEYS = ["title", "artist", "genre", "status", "released", "plays"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export type AdminTrackQuery = {
  q?: string;
  genre?: string;
  status?: string;
  sort?: string;
  dir?: string;
  page?: string;
};

const PAGE_SIZE = 25;

const sortValue: Record<SortKey, (t: TrackView) => string | number> = {
  title: (t) => t.title.toLowerCase(),
  artist: (t) => t.artist.name.toLowerCase(),
  genre: (t) => t.genre.name,
  status: (t) => t.status,
  released: (t) => t.releaseDate,
  plays: (t) => t.plays,
};

export async function listAdminTracks(query: AdminTrackQuery) {
  await requireAdmin();

  const q = (query.q ?? "").trim().toLowerCase().slice(0, 100);
  const status = query.status === "draft" || query.status === "published" ? query.status : "";
  const sort: SortKey = SORT_KEYS.includes(query.sort as SortKey) ? (query.sort as SortKey) : "released";
  const dir = query.dir === "asc" ? "asc" : "desc";

  let rows = tracks.map(toView);
  if (q) {
    rows = rows.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.name.toLowerCase().includes(q) ||
        t.genre.name.toLowerCase().includes(q),
    );
  }
  if (query.genre) rows = rows.filter((t) => t.genre.slug === query.genre);
  if (status) rows = rows.filter((t) => t.status === status);

  const key = sortValue[sort];
  const sign = dir === "asc" ? 1 : -1;
  rows.sort((a, b) => {
    const x = key(a);
    const y = key(b);
    if (x < y) return -sign;
    if (x > y) return sign;
    return a.title.localeCompare(b.title);
  });

  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, parseInt(query.page ?? "1", 10) || 1));
  const start = (page - 1) * PAGE_SIZE;

  return {
    rows: rows.slice(start, start + PAGE_SIZE),
    total,
    page,
    pageCount,
    from: total === 0 ? 0 : start + 1,
    to: Math.min(total, start + PAGE_SIZE),
    sort,
    dir,
    hasAnyTracks: tracks.length > 0,
  };
}
