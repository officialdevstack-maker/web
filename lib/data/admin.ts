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

export type ArtistInput = {
  id?: string;
  name: string;
  bio: string;
  imageUrl: string;
  verified: boolean;
};

export type ArtistField = "name" | "bio" | "image";

export async function listAdminArtists() {
  await requireAdmin();
  return artists
    .map((artist) => ({
      ...artist,
      trackCount: tracks.filter((track) => track.artistId === artist.id).length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function saveArtist(input: ArtistInput) {
  await requireAdmin();

  const existing = input.id ? artists.find((artist) => artist.id === input.id) : undefined;
  if (input.id && !existing) {
    return { ok: false, errors: {}, message: "That artist no longer exists." } as const;
  }

  const errors: Partial<Record<ArtistField, string>> = {};
  if (!input.name.trim()) errors.name = "Enter a name.";
  else if (input.name.trim().length > 120) errors.name = "Keep the name under 120 characters.";
  if (input.bio.length > 500) errors.bio = "Keep the bio under 500 characters.";
  if (input.imageUrl && !/^\/(uploads|images)\/[\w.-]+$/.test(input.imageUrl)) {
    errors.image = "Upload the image again.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: "Fix the highlighted fields and try again." } as const;
  }

  const fields = {
    name: input.name.trim(),
    bio: input.bio.trim(),
    imageUrl: input.imageUrl || null,
  };

  if (existing) {
    Object.assign(existing, fields);
    return { ok: true, artist: existing, created: false } as const;
  }

  const artist = {
    id: `a${Date.now().toString(36)}`,
    ...fields,
    verified: input.verified,
  };
  artists.push(artist);
  return { ok: true, artist, created: true } as const;
}

export async function listAdminGenres() {
  await requireAdmin();
  return genres
    .map((genre) => ({
      ...genre,
      trackCount: tracks.filter((track) => track.genreId === genre.id).length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function genreSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function saveGenre(input: { id?: string; name: string }) {
  await requireAdmin();
  const name = input.name.trim();
  if (!name) return { ok: false, message: "Enter a genre name." } as const;
  if (name.length > 60) return { ok: false, message: "Keep the genre name under 60 characters." } as const;

  const duplicate = genres.some(
    (genre) => genre.id !== input.id && genre.name.toLowerCase() === name.toLowerCase(),
  );
  if (duplicate) return { ok: false, message: "A genre with that name already exists." } as const;

  if (input.id) {
    const existing = genres.find((genre) => genre.id === input.id);
    if (!existing) return { ok: false, message: "That genre no longer exists." } as const;
    existing.name = name;
    existing.slug = genreSlug(name);
    return { ok: true, genre: existing } as const;
  }

  let slug = genreSlug(name);
  if (!slug) return { ok: false, message: "Enter a genre name." } as const;
  let suffix = 2;
  while (genres.some((genre) => genre.slug === slug)) slug = `${genreSlug(name)}-${suffix++}`;

  const genre = { id: `g${Date.now().toString(36)}`, name, slug };
  genres.push(genre);
  return { ok: true, genre } as const;
}

export async function removeGenre(id: string) {
  await requireAdmin();
  const trackCount = tracks.filter((track) => track.genreId === id).length;
  if (trackCount > 0) {
    return {
      ok: false,
      message: `Move or delete ${trackCount === 1 ? "its 1 track" : `its ${trackCount} tracks`} first.`,
    } as const;
  }

  const index = genres.findIndex((genre) => genre.id === id);
  if (index < 0) return { ok: false, message: "That genre no longer exists." } as const;
  const [removed] = genres.splice(index, 1);
  return { ok: true, genre: removed } as const;
}
