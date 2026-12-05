"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveArtistAction, type ArtistFormState } from "@/app/admin/artists/actions";
import type { Artist } from "@/lib/types";
import { FileUpload } from "./file-upload";
import { useToast } from "./toast";

const input =
  "h-11 w-full rounded-sm border border-line bg-bg px-3 text-body aria-[invalid=true]:border-danger";

export function ArtistPanel({ artist }: { artist?: Artist & { imageKey?: string | null } }) {
  const ref = useRef<HTMLDialogElement>(null);
  const toast = useToast();
  const [state, action, pending] = useActionState<ArtistFormState, FormData>(saveArtistAction, {});
  const [uploading, setUploading] = useState(false);
  const v = (key: "name" | "bio") =>
    state.values?.[key] ?? (artist?.[key] ? String(artist[key]) : "");

  useEffect(() => {
    if (!state.ok) return;
    toast(state.ok.message);
    ref.current?.close();
  }, [state, toast]);

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="inline-flex h-11 items-center rounded-md bg-accent px-4 font-bold text-accent-ink"
      >
        {artist ? "Edit" : "Add artist"}
      </button>

      <dialog
        ref={ref}
        aria-labelledby={artist ? `artist-panel-title-${artist.id}` : "add-artist-panel-title"}
        className="m-0 ml-auto h-dvh max-h-none w-[min(440px,100vw)] max-w-none border-l border-line bg-surface-2 p-6 text-text backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id={artist ? `artist-panel-title-${artist.id}` : "add-artist-panel-title"}
            className="font-display text-h2 font-bold"
          >
            {artist ? "Edit artist" : "Add artist"}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Close"
            className="h-11 rounded-md px-3 text-muted hover:text-text"
          >
            Close
          </button>
        </div>

        <form action={action} noValidate className="mt-6 space-y-4">
          {artist && <input type="hidden" name="id" value={artist.id} />}
          {state.message && <p role="alert" className="text-danger">{state.message}</p>}

          <div>
            <label htmlFor="artist-name" className="block text-small font-medium">Name</label>
            <input
              id="artist-name"
              name="name"
              defaultValue={v("name")}
              maxLength={120}
              aria-invalid={Boolean(state.errors?.name)}
              aria-describedby={state.errors?.name ? "artist-name-error" : undefined}
              className={`${input} mt-1`}
            />
            {state.errors?.name && (
              <p id="artist-name-error" role="alert" className="mt-1 text-small text-danger">
                {state.errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="artist-bio" className="block text-small font-medium">Bio</label>
            <textarea
              id="artist-bio"
              name="bio"
              defaultValue={v("bio")}
              maxLength={500}
              rows={5}
              aria-invalid={Boolean(state.errors?.bio)}
              aria-describedby={state.errors?.bio ? "artist-bio-error" : undefined}
              className={`${input} mt-1 h-auto py-2`}
            />
            {state.errors?.bio && (
              <p id="artist-bio-error" role="alert" className="mt-1 text-small text-danger">
                {state.errors.bio}
              </p>
            )}
          </div>

          <FileUpload
            kind="cover"
            label="Artist image"
            name="imageUrl"
            initialUrl={artist?.imageUrl ?? ""}
            initialKey={artist?.imageKey ?? ""}
            error={state.errors?.image}
            onBusyChange={(_, busy) => setUploading(busy)}
          />

          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              name="verified"
              value="true"
              defaultChecked={artist?.verified ?? false}
              className="size-5 accent-[var(--accent)]"
            />
            <span className="text-body">Verified artist</span>
          </label>

          {uploading && (
            <p className="text-small text-muted">Wait for the upload to finish before saving.</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="h-11 rounded-md bg-surface px-4 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending || uploading}
              className="h-11 rounded-md bg-accent px-4 font-bold text-accent-ink disabled:opacity-40"
            >
              {pending ? "Saving…" : artist ? "Save changes" : "Add artist"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
