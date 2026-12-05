"use server";

import { updateTag } from "next/cache";
import { saveArtist, type ArtistField } from "@/lib/data/admin";
import { CATALOGUE_TAG } from "@/lib/data/cache-tags";

export type ArtistFormState = {
  errors?: Partial<Record<ArtistField, string>>;
  message?: string;
  values?: Record<string, string>;
  ok?: { message: string };
};

export async function saveArtistAction(
  _prev: ArtistFormState,
  fd: FormData,
): Promise<ArtistFormState> {
  const s = (key: string) => String(fd.get(key) ?? "").trim();
  const values = {
    name: s("name"),
    bio: s("bio"),
  };
  const res = await saveArtist({
    id: s("id") || undefined,
    name: values.name,
    bio: values.bio,
    imageUrl: s("imageUrl"),
    verified: fd.get("verified") === "true",
  });

  if (!res.ok) {
    return { errors: res.errors, message: res.message, values };
  }

  updateTag(CATALOGUE_TAG);
  return {
    ok: {
      message: res.created ? "Artist added" : "Artist changes saved",
    },
  };
}
