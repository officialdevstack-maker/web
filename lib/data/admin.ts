import "server-only";
import { requireAdmin } from "../auth";
import type { Track, TrackView } from "../types";
import { toView } from "./index";
import { albums, artists, genres, tracks } from "./seed";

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

export type TrackInput = {
  id?: string;
  title: string;
  artistId: string;
  albumId: string;
  genreId: string;
  releaseDate: string;
  rightsNotes: string;
  audioUrl: string;
  coverUrl: string;
  durationSec: number;
};

export type TrackField =
  | "title"
  | "artistId"
  | "albumId"
  | "genreId"
  | "releaseDate"
  | "audio"
  | "cover";

export type SaveIntent = "draft" | "publish" | "save";

const FILE_URL = /^\/(uploads|audio)\/[\w.-]+$/;

export async function getFormOptions() {
  await requireAdmin();
  return { artists, albums, genres };
}

export async function getAdminTrack(id: string): Promise<Track | null> {
  await requireAdmin();
  return tracks.find((t) => t.id === id) ?? null;
}

export async function saveTrack(input: TrackInput, intent: SaveIntent) {
  await requireAdmin();

  const existing = input.id ? tracks.find((t) => t.id === input.id) : undefined;
  if (input.id && !existing) {
    return { ok: false, errors: {}, message: "That track no longer exists." } as const;
  }

  const status =
    intent === "publish"
      ? "published"
      : intent === "draft"
        ? "draft"
        : (existing?.status ?? "draft");

  const errors: Partial<Record<TrackField, string>> = {};

  if (!input.title) errors.title = "Enter a title.";
  else if (input.title.length > 120) errors.title = "Keep the title under 120 characters.";

  if (!artists.some((a) => a.id === input.artistId)) errors.artistId = "Choose an artist.";
  if (!genres.some((g) => g.id === input.genreId)) errors.genreId = "Choose a genre.";

  if (input.albumId) {
    const album = albums.find((a) => a.id === input.albumId);
    if (!album || album.artistId !== input.artistId) {
      errors.albumId = "Choose an album by this artist, or leave it empty.";
    }
  }

  const d = new Date(`${input.releaseDate}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.releaseDate) || Number.isNaN(d.getTime())) {
    errors.releaseDate = "Enter a release date.";
  }

  if (input.audioUrl && !FILE_URL.test(input.audioUrl)) errors.audio = "Upload the audio file again.";
  else if (status === "published" && !input.audioUrl) {
    errors.audio = "Upload an audio file before publishing.";
  }
  if (input.coverUrl && !FILE_URL.test(input.coverUrl)) errors.cover = "Upload the cover again.";

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: "Fix the highlighted fields and try again." } as const;
  }

  const fields = {
    title: input.title,
    artistId: input.artistId,
    albumId: input.albumId || null,
    genreId: input.genreId,
    releaseDate: input.releaseDate,
    rightsNotes: input.rightsNotes.slice(0, 500),
    audioUrl: input.audioUrl,
    coverUrl: input.coverUrl || null,
    durationSec: Math.max(0, Math.round(input.durationSec)),
    status,
  } as const;

  if (existing) {
    const wasPublished = existing.status === "published";
    Object.assign(existing, fields);
    return { ok: true, track: existing, created: false, wasPublished } as const;
  }

  const track: Track = {
    id: `t${Date.now().toString(36)}`,
    plays: 0,
    ...fields,
  };
  tracks.push(track);
  return { ok: true, track, created: true, wasPublished: false } as const;
}

export async function removeTrack(id: string) {
  await requireAdmin();
  const i = tracks.findIndex((t) => t.id === id);
  if (i < 0) return null;
  const [removed] = tracks.splice(i, 1);
  return removed;
}
