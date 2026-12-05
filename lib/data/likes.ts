import "server-only";
import { sql } from "../db";
import type { TrackView } from "../types";
import { mapTrack, selectView, type TrackRow } from "./index";

export async function getLikedIds(userId: string): Promise<string[]> {
  const rows = await sql<{ trackId: string }[]>`
    select l.track_id from likes l
    join tracks t on t.id = l.track_id
    where l.user_id = ${userId} and t.status = 'published'`;
  return rows.map((row) => row.trackId);
}

export async function listLikedTracks(userId: string): Promise<TrackView[]> {
  const rows = await sql<TrackRow[]>`
    ${selectView()}
    join likes l on l.track_id = t.id
    where l.user_id = ${userId} and t.status = 'published'
    order by l.created_at desc`;
  return rows.map(mapTrack);
}

export async function setLiked(
  userId: string,
  trackId: string,
  liked: boolean,
): Promise<boolean> {
  if (!liked) {
    await sql`delete from likes where user_id = ${userId} and track_id = ${trackId}`;
    return true;
  }
  const inserted = await sql`
    insert into likes (user_id, track_id)
    select ${userId}::text, t.id from tracks t
    where t.id = ${trackId} and t.status = 'published'
    on conflict do nothing
    returning track_id`;
  if (inserted.length > 0) return true;
  const existing = await sql`
    select l.track_id
    from likes l
    join tracks t on t.id = l.track_id
    where l.user_id = ${userId} and l.track_id = ${trackId}
      and t.status = 'published'`;
  return existing.length > 0;
}
