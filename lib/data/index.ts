import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sql } from "../db";
import { publicUrl } from "../storage-url";
import type { Album, Artist, Genre, Track, TrackView } from "../types";
import { CATALOGUE_TAG } from "./cache-tags";

type ArtistRow = Omit<Artist, "imageUrl"> & { imageKey: string | null };
type AlbumRow = Omit<Album, "coverUrl"> & { coverKey: string | null };
export type TrackRow = Omit<Track, "audioUrl" | "coverUrl"> & {
  audioKey: string;
  coverKey: string | null;
  artist: ArtistRow;
  genre: Genre;
  album: AlbumRow | null;
};

export const selectView = () => sql`
  select
    t.id, t.title, t.artist_id, t.album_id, t.genre_id, t.audio_key, t.cover_key,
    t.duration_sec, t.release_date::text as release_date, t.rights_notes, t.status, t.plays,
    jsonb_build_object(
      'id', a.id,
      'name', a.name,
      'bio', a.bio,
      'imageKey', a.image_key,
      'verified', a.verified
    ) as artist,
    jsonb_build_object('id', g.id, 'name', g.name, 'slug', g.slug) as genre,
    case when al.id is null then null else
      jsonb_build_object(
        'id', al.id,
        'title', al.title,
        'artistId', al.artist_id,
        'year', al.year,
        'coverKey', al.cover_key
      )
    end as album
  from tracks t
  join artists a on a.id = t.artist_id
  join genres g on g.id = t.genre_id
  left join albums al on al.id = t.album_id
`;

export function mapArtist({ imageKey, ...artist }: ArtistRow): Artist {
  return { ...artist, imageUrl: publicUrl(imageKey) };
}

export function mapTrack(row: TrackRow): TrackView {
  const {
    audioKey,
    coverKey,
    artist: artistRow,
    album: albumRow,
    ...track
  } = row;

  const artist = mapArtist(artistRow);
  const album: Album | null = albumRow
    ? {
        id: albumRow.id,
        title: albumRow.title,
        artistId: albumRow.artistId,
        year: albumRow.year,
        coverUrl: publicUrl(albumRow.coverKey),
      }
    : null;

  return {
    ...track,
    audioUrl: publicUrl(audioKey) ?? "",
    coverUrl: publicUrl(coverKey),
    artist,
    album,
  };
}

const escapeLike = (value: string) => value.replace(/[!%_]/g, (char) => `!${char}`);

export async function getGenres(): Promise<Genre[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOGUE_TAG);

  return sql<Genre[]>`select id, name, slug from genres order by created_at, id`;
}

export async function getTrending(limit = 12): Promise<TrackView[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOGUE_TAG);

  const safeLimit = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 12;
  const rows = await sql<TrackRow[]>`
    ${selectView()}
    where t.status = 'published'
    order by t.plays desc, t.title
    limit ${safeLimit}
  `;
  return rows.map(mapTrack);
}

export async function getShelfByGenre(slug: string): Promise<TrackView[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOGUE_TAG);

  const rows = await sql<TrackRow[]>`
    ${selectView()}
    where t.status = 'published' and g.slug = ${slug}
    order by t.plays desc, t.title
  `;
  return rows.map(mapTrack);
}

export async function getTrack(id: string): Promise<TrackView | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOGUE_TAG);

  const rows = await sql<TrackRow[]>`
    ${selectView()}
    where t.status = 'published' and t.id = ${id}
    limit 1
  `;
  return rows[0] ? mapTrack(rows[0]) : null;
}

export async function getTracksByIds(ids: string[]): Promise<TrackView[]> {
  if (ids.length === 0) return [];
  const rows = await sql<TrackRow[]>`
    ${selectView()}
    where t.status = 'published' and t.id in ${sql(ids)}
  `;
  const byId = new Map(rows.map((row) => [row.id, mapTrack(row)]));
  return ids.flatMap((id) => {
    const track = byId.get(id);
    return track ? [track] : [];
  });
}

export async function getArtist(id: string): Promise<Artist | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOGUE_TAG);

  const rows = await sql<ArtistRow[]>`
    select id, name, bio, image_key as "imageKey", verified
    from artists
    where id = ${id}
    limit 1
  `;
  const artist = rows[0];
  return artist ? mapArtist(artist) : null;
}

export async function searchTracks(query: string): Promise<TrackView[]> {
  const q = query.trim();
  if (!q) return [];

  const pattern = `%${escapeLike(q)}%`;
  const rows = await sql<TrackRow[]>`
    ${selectView()}
    where t.status = 'published'
      and (
        t.title ilike ${pattern} escape '!'
        or a.name ilike ${pattern} escape '!'
        or g.name ilike ${pattern} escape '!'
      )
    order by t.plays desc, t.title
    limit 30
  `;
  return rows.map(mapTrack);
}

export async function searchArtists(query: string): Promise<Artist[]> {
  const q = query.trim();
  if (!q) return [];

  const rows = await sql<ArtistRow[]>`
    select a.id, a.name, a.bio, a.image_key as "imageKey", a.verified
    from artists a
    where a.name ilike ${`%${escapeLike(q)}%`} escape '!'
      and exists (
        select 1 from tracks t
        where t.artist_id = a.id and t.status = 'published'
      )
    order by a.name
  `;
  return rows.map(mapArtist);
}
