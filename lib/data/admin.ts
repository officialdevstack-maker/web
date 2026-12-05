import "server-only";
import { requireAdmin } from "../auth";
import { sql } from "../db";
import { headObject, isObjectNotFound } from "../storage";
import { publicUrl } from "../storage-url";
import type { Album, Artist, Genre, TrackStatus, TrackView } from "../types";
import { getGenres, mapArtist, mapTrack, selectView, type TrackRow } from "./index";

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

const orderExpr = (key: SortKey) => {
  switch (key) {
    case "title":
      return sql`lower(t.title)`;
    case "artist":
      return sql`lower(a.name)`;
    case "genre":
      return sql`g.name`;
    case "status":
      return sql`t.status`;
    case "released":
      return sql`t.release_date`;
    case "plays":
      return sql`t.plays`;
  }
};

const escapeLike = (value: string) => value.replace(/[!%_]/g, (char) => `!${char}`);

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export async function listAdminTracks(query: AdminTrackQuery) {
  await requireAdmin();

  const q = (query.q ?? "").trim().slice(0, 100);
  const status = query.status === "draft" || query.status === "published" ? query.status : "";
  const sort: SortKey = SORT_KEYS.includes(query.sort as SortKey)
    ? (query.sort as SortKey)
    : "released";
  const dir = query.dir === "asc" ? "asc" : "desc";

  const filters = [sql`true`];
  if (q) {
    const like = `%${escapeLike(q)}%`;
    filters.push(
      sql`(
        t.title ilike ${like} escape '!'
        or a.name ilike ${like} escape '!'
        or g.name ilike ${like} escape '!'
      )`,
    );
  }
  if (query.genre) filters.push(sql`g.slug = ${query.genre}`);
  if (status) filters.push(sql`t.status = ${status}`);
  const where = filters
    .slice(1)
    .reduce((condition, filter) => sql`${condition} and ${filter}`, filters[0]);

  const [count] = await sql<{ total: number }[]>`
    select count(*)::int as total
    from tracks t
    join artists a on a.id = t.artist_id
    join genres g on g.id = t.genre_id
    where ${where}
  `;
  const [trackPresence] = await sql<{ hasAnyTracks: boolean }[]>`
    select exists(select 1 from tracks) as "hasAnyTracks"
  `;

  const total = count.total;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pageCount, Math.max(1, parseInt(query.page ?? "1", 10) || 1));
  const start = (page - 1) * PAGE_SIZE;
  const direction = dir === "asc" ? sql`asc` : sql`desc`;

  const rows = await sql<TrackRow[]>`
    ${selectView()}
    where ${where}
    order by ${orderExpr(sort)} ${direction}, t.title
    limit ${PAGE_SIZE} offset ${start}
  `;

  return {
    rows: rows.map(mapTrack),
    total,
    page,
    pageCount,
    from: total === 0 ? 0 : start + 1,
    to: Math.min(total, start + PAGE_SIZE),
    sort,
    dir,
    hasAnyTracks: trackPresence.hasAnyTracks,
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

const AUDIO_KEY = /^(audio)\/[\w-]+\.(mp3|aac|m4a)$/;
const IMAGE_KEY = /^covers\/[\w-]+\.(jpg|png)$/;

async function validateUploadedObject(key: string, kind: "audio" | "image") {
  if (process.env.NODE_ENV !== "production" && /^audio\/sample-\d+\.mp3$/.test(key)) {
    return undefined;
  }

  let object: Awaited<ReturnType<typeof headObject>>;
  try {
    object = await headObject(key);
  } catch (error) {
    if (isObjectNotFound(error)) return "Upload the file again.";
    throw error;
  }

  const maxSize = kind === "audio" ? 20 * 1024 * 1024 : 2 * 1024 * 1024;
  if (object.size === undefined || object.size < 1 || object.size > maxSize) {
    return kind === "audio"
      ? "The audio file is invalid or exceeds 20 MB. Upload it again."
      : "The image is invalid or exceeds 2 MB. Upload it again.";
  }

  const expectedType = kind === "audio"
    ? key.endsWith(".mp3")
      ? "audio/mpeg"
      : key.endsWith(".aac")
        ? "audio/aac"
        : "audio/mp4"
    : key.endsWith(".png")
      ? "image/png"
      : "image/jpeg";
  if (object.contentType !== expectedType) return "The uploaded file type does not match its extension.";
  return undefined;
}

export async function getFormOptions() {
  await requireAdmin();
  const [artistRows, albumRows, genres] = await Promise.all([
    sql<(Omit<Artist, "imageUrl"> & { imageKey: string | null })[]>`
      select id, name, bio, image_key as "imageKey", verified
      from artists
      order by name
    `,
    sql<(Omit<Album, "coverUrl"> & { coverKey: string | null })[]>`
      select id, title, artist_id, year, cover_key as "coverKey"
      from albums
      order by title
    `,
    getGenres(),
  ]);
  return {
    artists: artistRows.map(mapArtist),
    albums: albumRows.map((album) => ({
      id: album.id,
      title: album.title,
      artistId: album.artistId,
      year: album.year,
      coverUrl: publicUrl(album.coverKey),
    })),
    genres,
  };
}

export async function getAdminTrack(
  id: string,
): Promise<(TrackView & { audioKey: string; coverKey: string | null }) | null> {
  await requireAdmin();
  const rows = await sql<TrackRow[]>`${selectView()} where t.id = ${id} limit 1`;
  const row = rows[0];
  return row ? { ...mapTrack(row), audioKey: row.audioKey, coverKey: row.coverKey } : null;
}

export async function saveTrack(input: TrackInput, intent: SaveIntent) {
  await requireAdmin();

  const [existing] = input.id
    ? await sql<{ status: TrackStatus }[]>`select status from tracks where id = ${input.id}`
    : [];
  if (input.id && !existing) {
    return { ok: false, errors: {}, message: "That track no longer exists." } as const;
  }

  const status: TrackStatus =
    intent === "publish"
      ? "published"
      : intent === "draft"
        ? "draft"
        : (existing?.status ?? "draft");
  const errors: Partial<Record<TrackField, string>> = {};

  if (!input.title) errors.title = "Enter a title.";
  else if (input.title.length > 120) errors.title = "Keep the title under 120 characters.";

  const [artistRows, genreRows, albumRows] = await Promise.all([
    sql`select 1 from artists where id = ${input.artistId}`,
    sql`select 1 from genres where id = ${input.genreId}`,
    input.albumId
      ? sql<{ artistId: string }[]>`select artist_id from albums where id = ${input.albumId}`
      : Promise.resolve(null),
  ]);
  if (artistRows.length === 0) errors.artistId = "Choose an artist.";
  if (genreRows.length === 0) errors.genreId = "Choose a genre.";
  if (
    input.albumId &&
    (!albumRows || albumRows.length === 0 || albumRows[0].artistId !== input.artistId)
  ) {
    errors.albumId = "Choose an album by this artist, or leave it empty.";
  }

  const date = new Date(`${input.releaseDate}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.releaseDate) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== input.releaseDate
  ) {
    errors.releaseDate = "Enter a release date.";
  }

  if (input.audioUrl && !AUDIO_KEY.test(input.audioUrl)) errors.audio = "Upload the audio file again.";
  else if (status === "published" && !input.audioUrl) {
    errors.audio = "Upload an audio file before publishing.";
  }
  if (input.coverUrl && !IMAGE_KEY.test(input.coverUrl)) errors.cover = "Upload the cover again.";

  if (input.audioUrl && AUDIO_KEY.test(input.audioUrl)) {
    const error = await validateUploadedObject(input.audioUrl, "audio");
    if (error) errors.audio = error;
  }
  if (input.coverUrl && IMAGE_KEY.test(input.coverUrl)) {
    const error = await validateUploadedObject(input.coverUrl, "image");
    if (error) errors.cover = error;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: "Fix the highlighted fields and try again." } as const;
  }

  const albumId = input.albumId || null;
  const audioKey = input.audioUrl;
  const coverKey = input.coverUrl || null;
  const rightsNotes = input.rightsNotes.slice(0, 500);
  const durationSec = Number.isFinite(input.durationSec)
    ? Math.max(0, Math.round(input.durationSec))
    : 0;

  if (existing && input.id) {
    await sql`
      update tracks set
        title = ${input.title},
        artist_id = ${input.artistId},
        album_id = ${albumId},
        genre_id = ${input.genreId},
        release_date = ${input.releaseDate},
        rights_notes = ${rightsNotes},
        audio_key = ${audioKey},
        cover_key = ${coverKey},
        duration_sec = ${durationSec},
        status = ${status},
        updated_at = now()
      where id = ${input.id}
    `;
    return {
      ok: true,
      track: { id: input.id },
      created: false,
      wasPublished: existing.status === "published",
    } as const;
  }

  const [track] = await sql<{ id: string }[]>`
    insert into tracks (
      title, artist_id, album_id, genre_id, release_date, rights_notes,
      audio_key, cover_key, duration_sec, status
    )
    values (
      ${input.title}, ${input.artistId}, ${albumId}, ${input.genreId}, ${input.releaseDate},
      ${rightsNotes}, ${audioKey}, ${coverKey}, ${durationSec}, ${status}
    )
    returning id
  `;
  return { ok: true, track: { id: track.id }, created: true, wasPublished: false } as const;
}

export async function removeTrack(id: string) {
  await requireAdmin();
  const [removed] = await sql<{ id: string; title: string }[]>`
    delete from tracks where id = ${id} returning id, title
  `;
  return removed ?? null;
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
  const rows = await sql<
    (Omit<Artist, "imageUrl"> & { imageKey: string | null; trackCount: number })[]
  >`
    select a.id, a.name, a.bio, a.image_key as "imageKey", a.verified,
           count(t.id)::int as "trackCount"
    from artists a
    left join tracks t on t.artist_id = a.id
    group by a.id
    order by a.name
  `;
  return rows.map(({ trackCount, ...artist }) => ({
    ...mapArtist(artist),
    imageKey: artist.imageKey,
    trackCount,
  }));
}

export async function saveArtist(input: ArtistInput) {
  await requireAdmin();

  if (input.id) {
    const existing = await sql`select 1 from artists where id = ${input.id}`;
    if (existing.length === 0) {
      return { ok: false, errors: {}, message: "That artist no longer exists." } as const;
    }
  }

  const errors: Partial<Record<ArtistField, string>> = {};
  const name = input.name.trim();
  const bio = input.bio.trim();
  if (!name) errors.name = "Enter a name.";
  else if (name.length > 120) errors.name = "Keep the name under 120 characters.";
  if (input.bio.length > 500) errors.bio = "Keep the bio under 500 characters.";
  if (input.imageUrl && !IMAGE_KEY.test(input.imageUrl)) {
    errors.image = "Upload the image again.";
  }

  if (input.imageUrl && IMAGE_KEY.test(input.imageUrl)) {
    const error = await validateUploadedObject(input.imageUrl, "image");
    if (error) errors.image = error;
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: "Fix the highlighted fields and try again." } as const;
  }

  const imageKey = input.imageUrl || null;
  if (input.id) {
    await sql`
      update artists set
        name = ${name},
        bio = ${bio},
        image_key = ${imageKey},
        verified = ${input.verified},
        verified_at = case
          when ${input.verified} and not verified then now()
          when not ${input.verified} then null
          else verified_at
        end
      where id = ${input.id}
    `;
    return { ok: true, created: false } as const;
  }

  await sql`
    insert into artists (name, bio, image_key, verified, verified_at)
    values (
      ${name},
      ${bio},
      ${imageKey},
      ${input.verified},
      case when ${input.verified} then now() else null end
    )
  `;
  return { ok: true, created: true } as const;
}

export async function listAdminGenres() {
  await requireAdmin();
  return sql<(Genre & { trackCount: number })[]>`
    select g.id, g.name, g.slug, count(t.id)::int as "trackCount"
    from genres g
    left join tracks t on t.genre_id = g.id
    group by g.id
    order by g.created_at, g.id
  `;
}

function genreSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function uniqueSlug(name: string, excludeId?: string) {
  const base = genreSlug(name);
  if (!base) return "";
  const rows = await sql<{ slug: string }[]>`
    select slug from genres where id <> ${excludeId ?? ""}
  `;
  const taken = new Set(rows.map((row) => row.slug));
  let slug = base;
  let suffix = 2;
  while (taken.has(slug)) slug = `${base}-${suffix++}`;
  return slug;
}

export async function saveGenre(input: { id?: string; name: string }) {
  await requireAdmin();
  const name = input.name.trim();
  if (!name) return { ok: false, message: "Enter a genre name." } as const;
  if (name.length > 60) {
    return { ok: false, message: "Keep the genre name under 60 characters." } as const;
  }

  const duplicate = await sql`
    select 1 from genres
    where lower(name) = lower(${name}) and id <> ${input.id ?? ""}
  `;
  if (duplicate.length > 0) {
    return { ok: false, message: "A genre with that name already exists." } as const;
  }

  const slug = await uniqueSlug(name, input.id);
  if (!slug) return { ok: false, message: "Enter a genre name." } as const;

  try {
    if (input.id) {
      const [genre] = await sql<Genre[]>`
        update genres set name = ${name}, slug = ${slug}
        where id = ${input.id}
        returning id, name, slug
      `;
      if (!genre) return { ok: false, message: "That genre no longer exists." } as const;
      return { ok: true, genre } as const;
    }

    const [genre] = await sql<Genre[]>`
      insert into genres (name, slug)
      values (${name}, ${slug})
      returning id, name, slug
    `;
    return { ok: true, genre } as const;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { ok: false, message: "A genre with that name already exists." } as const;
    }
    throw error;
  }
}

export async function removeGenre(id: string) {
  await requireAdmin();
  const [count] = await sql<{ count: number }[]>`
    select count(*)::int as count from tracks where genre_id = ${id}
  `;
  if (count.count > 0) {
    return {
      ok: false,
      message: `Move or delete ${count.count === 1 ? "its 1 track" : `its ${count.count} tracks`} first.`,
    } as const;
  }

  const [removed] = await sql<Genre[]>`
    delete from genres where id = ${id}
    returning id, name, slug
  `;
  if (!removed) return { ok: false, message: "That genre no longer exists." } as const;
  return { ok: true, genre: removed } as const;
}
