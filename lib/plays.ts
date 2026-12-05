import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { sql } from "./db";
import { CATALOGUE_TAG } from "./data/cache-tags";

export const MIN_LISTEN_SEC = 30;
const MAX_AGE_MS = 12 * 60 * 60 * 1000;
const DAILY_COUNTED_PER_TRACK = 3;

function sign(payload: string) {
  const secret = process.env.PLAYS_SECRET;
  if (!secret) throw new Error("PLAYS_SECRET is not configured.");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function issuePlayToken(trackId: string) {
  const payload = Buffer.from(
    JSON.stringify({ t: trackId, n: randomBytes(12).toString("base64url"), s: Date.now() }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readPlayToken(token: string) {
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(payload));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { t, n, s } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof t !== "string" || typeof n !== "string" || typeof s !== "number") return null;
    return { trackId: t, nonce: n, startedAt: s };
  } catch {
    return null;
  }
}

export type PlayResult = { ok: true } | { ok: false; status: number; error: string };

export async function recordPlay(
  token: string,
  claimedSec: number,
  userId: string | null,
): Promise<PlayResult> {
  let t;
  try {
    t = readPlayToken(token);
  } catch (error) {
    if (error instanceof Error && error.message === "PLAYS_SECRET is not configured.") {
      throw error;
    }
    return { ok: false, status: 400, error: "Invalid play token." };
  }
  if (!t) return { ok: false, status: 400, error: "Invalid play token." };

  const elapsedSec = (Date.now() - t.startedAt) / 1000;
  if (elapsedSec * 1000 > MAX_AGE_MS) return { ok: false, status: 400, error: "Play token expired." };
  if (claimedSec < MIN_LISTEN_SEC || elapsedSec < MIN_LISTEN_SEC - 2) {
    return { ok: false, status: 400, error: "Not enough playback." };
  }
  const listened = Math.floor(Math.min(claimedSec, elapsedSec + 2));

  const result = await sql.begin(async (tx): Promise<PlayResult> => {
    const [track] = await tx<{ status: string; verified: boolean }[]>`
      select t.status, a.verified
      from tracks t join artists a on a.id = t.artist_id
      where t.id = ${t.trackId}`;
    if (!track || track.status !== "published") {
      return { ok: false, status: 404, error: "Track not found." };
    }

    let reason: string | null = null;
    if (!userId) reason = "guest";
    else if (!track.verified) reason = "unverified_artist";
    else {
      const [{ n }] = await tx<{ n: number }[]>`
        select count(*)::int as n from plays
        where user_id = ${userId} and track_id = ${t.trackId} and counted
          and created_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'`;
      if (n >= DAILY_COUNTED_PER_TRACK) reason = "daily_limit";
    }

    const [row] = await tx`
      insert into plays (track_id, user_id, listened_sec, counted, reject_reason, session_key)
      values (${t.trackId}, ${userId}, ${listened}, ${reason === null}, ${reason}, ${t.nonce})
      on conflict (session_key) do nothing
      returning id`;
    if (row) await tx`update tracks set plays = plays + 1 where id = ${t.trackId}`;
    return { ok: true };
  });

  if (result.ok) revalidateTag(CATALOGUE_TAG, { expire: 0 });
  return result;
}
