"use server";

import { updateTag } from "next/cache";
import { removeGenre, saveGenre } from "@/lib/data/admin";
import { CATALOGUE_TAG } from "@/lib/data/cache-tags";

export type GenreFormState = {
  message?: string;
  ok?: { message: string };
};

export async function saveGenreAction(
  _prev: GenreFormState,
  fd: FormData,
): Promise<GenreFormState> {
  const res = await saveGenre({
    id: String(fd.get("id") ?? "") || undefined,
    name: String(fd.get("name") ?? ""),
  });
  if (!res.ok) return { message: res.message };

  updateTag(CATALOGUE_TAG);
  return { ok: { message: fd.get("id") ? "Genre renamed" : "Genre added" } };
}

export async function deleteGenreAction(id: string) {
  const res = await removeGenre(id);
  if (!res.ok) return { ok: false as const, message: res.message };

  updateTag(CATALOGUE_TAG);
  return { ok: true as const };
}
