import type { Artist, Genre, Track, TrackView } from "../types";
import { albums, artists, genres, tracks } from "./seed";

const byId = <T extends { id: string }>(list: T[]) =>
  new Map(list.map((item) => [item.id, item]));

const artistMap = byId(artists);
const genreMap = byId(genres);
const albumMap = byId(albums);

export function toView(track: Track): TrackView {
  const artist = artistMap.get(track.artistId);
  const genre = genreMap.get(track.genreId);

  if (!artist || !genre) {
    throw new Error(`Missing artist or genre for track "${track.id}"`);
  }

  return {
    ...track,
    artist,
    genre,
    album: track.albumId ? (albumMap.get(track.albumId) ?? null) : null,
  };
}

/** Listeners only ever see Published tracks (M6). */
const published = () => tracks.filter((t) => t.status === "published");

export async function getGenres(): Promise<Genre[]> {
  return genres;
}

export async function getTrending(limit = 12): Promise<TrackView[]> {
  return published()
    .sort((a, b) => b.plays - a.plays)
    .slice(0, limit)
    .map(toView);
}

export async function getShelfByGenre(slug: string): Promise<TrackView[]> {
  const genre = genres.find((g) => g.slug === slug);
  if (!genre) return [];
  return published()
    .filter((t) => t.genreId === genre.id)
    .sort((a, b) => b.plays - a.plays)
    .map(toView);
}

export async function getTrack(id: string): Promise<TrackView | null> {
  const track = published().find((t) => t.id === id);
  return track ? toView(track) : null;
}

export async function getArtist(id: string): Promise<Artist | null> {
  return artistMap.get(id) ?? null;
}

/** One query matches title, artist and genre (S1). */
export async function searchTracks(query: string): Promise<TrackView[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return published()
    .map(toView)
    .filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.name.toLowerCase().includes(q) ||
        t.genre.name.toLowerCase().includes(q),
    );
}

/** Artists matching a name, only those with at least one published track. */
export async function searchArtists(query: string): Promise<Artist[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const withSongs = new Set(published().map((t) => t.artistId));
  return artists.filter(
    (a) => withSongs.has(a.id) && a.name.toLowerCase().includes(q),
  );
}
