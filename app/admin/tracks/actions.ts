"use server";

import { updateTag } from "next/cache";
import { removeTrack, saveTrack, type SaveIntent } from "@/lib/data/admin";
import { CATALOGUE_TAG } from "@/lib/data/cache-tags";
import type { FormState } from "@/lib/track-form-state";

function refresh() {
  updateTag(CATALOGUE_TAG);
}

export async function saveTrackAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const raw = s("intent");
  const intent: SaveIntent = raw === "publish" ? "publish" : raw === "save" ? "save" : "draft";

  const values = Object.fromEntries(
    ["title", "artistId", "albumId", "genreId", "releaseDate", "rightsNotes"].map((k) => [k, s(k)]),
  );

  const res = await saveTrack(
    {
      id: s("id") || undefined,
      ...(values as Record<string, string> as {
        title: string;
        artistId: string;
        albumId: string;
        genreId: string;
        releaseDate: string;
        rightsNotes: string;
      }),
      audioUrl: s("audioUrl"),
      coverUrl: s("coverUrl"),
      durationSec: Number(s("durationSec")) || 0,
    },
    intent,
  );

  if (!res.ok) {
    return { errors: res.errors, message: res.message, values };
  }

  refresh();

  if (intent === "publish") {
    return { ok: { message: "Track published", redirect: "/admin/tracks" } };
  }
  if (res.created) {
    return { ok: { message: "Draft saved", redirect: `/admin/tracks/${res.track.id}` } };
  }
  if (intent === "draft") {
    return { ok: { message: res.wasPublished ? "Track unpublished" : "Draft saved" } };
  }
  return { ok: { message: "Changes saved" } };
}

export async function deleteTrackAction(id: string) {
  const removed = await removeTrack(id);
  if (!removed) return { ok: false as const };
  refresh();
  return { ok: true as const };
}
