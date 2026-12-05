import postgres from "postgres";
import { albums, artists, genres, tracks } from "../lib/data/seed";

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) throw new Error("DATABASE_URL_UNPOOLED is not configured.");

const db = postgres(url, { max: 1 });

async function seed() {
  await db.begin(async (tx) => {
    for (const genre of genres) {
      await tx`
        insert into genres (id, name, slug)
        values (${genre.id}, ${genre.name}, ${genre.slug})
        on conflict (id) do nothing
      `;
    }

    for (const artist of artists) {
      await tx`
        insert into artists (id, name, bio, image_key, verified)
        values (
          ${artist.id},
          ${artist.name},
          ${artist.bio},
          ${artist.imageUrl?.replace(/^\/+/, "") ?? null},
          ${artist.verified}
        )
        on conflict (id) do nothing
      `;
    }

    for (const album of albums) {
      await tx`
        insert into albums (id, title, artist_id, year, cover_key)
        values (
          ${album.id},
          ${album.title},
          ${album.artistId},
          ${album.year},
          ${album.coverUrl?.replace(/^\/+/, "") ?? null}
        )
        on conflict (id) do nothing
      `;
    }

    for (const track of tracks) {
      await tx`
        insert into tracks (
          id, title, artist_id, album_id, genre_id, audio_key, cover_key,
          duration_sec, release_date, rights_notes, status, plays
        )
        values (
          ${track.id},
          ${track.title},
          ${track.artistId},
          ${track.albumId},
          ${track.genreId},
          ${track.audioUrl.replace(/^\/+/, "")},
          ${track.coverUrl?.replace(/^\/+/, "") ?? null},
          ${track.durationSec},
          ${track.releaseDate},
          ${track.rightsNotes},
          ${track.status},
          ${track.plays}
        )
        on conflict (id) do nothing
      `;
    }
  });

  console.log(`Seeded ${genres.length} genres, ${artists.length} artists, ${albums.length} albums, and ${tracks.length} tracks.`);
}

seed()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => db.end());
