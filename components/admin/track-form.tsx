"use client";

import { useRouter } from "next/navigation";
import { useActionState, useCallback, useEffect, useState } from "react";
import { saveTrackAction } from "@/app/admin/tracks/actions";
import type { Album, Artist, Genre, Track } from "@/lib/types";
import type { FormState } from "@/lib/track-form-state";
import { FileUpload } from "./file-upload";
import { StatusPill } from "./status-pill";
import { useToast } from "./toast";

const input =
  "h-11 w-full rounded-sm border border-line bg-bg px-3 text-body aria-[invalid=true]:border-danger";

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-small font-medium">{label}</label>
      <div className="mt-1">{children}</div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-small text-danger">{error}</p>
      )}
    </div>
  );
}

export function TrackForm({
  track,
  artists,
  albums,
  genres,
  defaultDate,
}: {
  track?: Track & { audioKey?: string; coverKey?: string | null };
  artists: Artist[];
  albums: Album[];
  genres: Genre[];
  defaultDate: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [state, action, pending] = useActionState<FormState, FormData>(saveTrackAction, {});
  const [busy, setBusy] = useState({ audio: false, cover: false });
  const onBusyChange = useCallback(
    (kind: "audio" | "cover", b: boolean) => setBusy((s) => (s[kind] === b ? s : { ...s, [kind]: b })),
    [],
  );

  const v = (k: keyof Track & string) =>
    state.values?.[k] ?? (track?.[k] != null ? String(track[k]) : "");

  const [artistId, setArtistId] = useState(v("artistId"));
  const errors = state.errors ?? {};
  const published = track?.status === "published";
  const disabled = pending || busy.audio || busy.cover;
  const artistAlbums = albums.filter((a) => a.artistId === artistId);

  useEffect(() => {
    if (!state.ok) return;
    toast(state.ok.message);
    if (state.ok.redirect) router.push(state.ok.redirect);
  }, [state, toast, router]);

  const primary =
    "inline-flex h-11 items-center rounded-md bg-accent px-4 font-bold text-accent-ink transition-transform duration-[120ms] active:scale-[0.97] disabled:opacity-40";
  const secondary =
    "inline-flex h-11 items-center rounded-md bg-surface-2 px-4 font-bold hover:bg-line disabled:opacity-40";

  return (
    <form action={action} noValidate>
      {track && <input type="hidden" name="id" value={track.id} />}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-h1 font-extrabold">{track ? "Edit track" : "Add track"}</h1>
          {track && <StatusPill status={track.status} />}
        </div>

        <div className="flex flex-row-reverse gap-2">
          {published ? (
            <>
              <button type="submit" name="intent" value="save" disabled={disabled} className={primary}>
                {pending ? "Saving…" : "Save changes"}
              </button>
              <button type="submit" name="intent" value="draft" disabled={disabled} className={secondary}>
                Unpublish
              </button>
            </>
          ) : (
            <>
              <button type="submit" name="intent" value="publish" disabled={disabled} className={primary}>
                {pending ? "Saving…" : "Publish"}
              </button>
              <button type="submit" name="intent" value="draft" disabled={disabled} className={secondary}>
                Save draft
              </button>
            </>
          )}
        </div>
      </div>

      {state.message && <p role="alert" className="mt-4 text-danger">{state.message}</p>}
      {(busy.audio || busy.cover) && (
        <p className="mt-4 text-small text-muted">Wait for the upload to finish before saving.</p>
      )}

      <div className="mt-6 grid gap-8 tab:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Field label="Title" id="title" error={errors.title}>
            <input id="title" name="title" defaultValue={v("title")} maxLength={120} autoComplete="off" autoFocus={!track} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "title-error" : undefined} className={input} />
          </Field>

          <Field label="Artist" id="artistId" error={errors.artistId}>
            <select id="artistId" name="artistId" value={artistId} onChange={(e) => setArtistId(e.target.value)} aria-invalid={Boolean(errors.artistId)} aria-describedby={errors.artistId ? "artistId-error" : undefined} className={input}>
              <option value="">Choose an artist</option>
              {artists.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </Field>

          <Field label="Album (optional)" id="albumId" error={errors.albumId}>
            <select key={artistId} id="albumId" name="albumId" defaultValue={artistAlbums.some((a) => a.id === v("albumId")) ? v("albumId") : ""} aria-invalid={Boolean(errors.albumId)} aria-describedby={errors.albumId ? "albumId-error" : undefined} className={input}>
              <option value="">No album</option>
              {artistAlbums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </select>
          </Field>

          <Field label="Genre" id="genreId" error={errors.genreId}>
            <select id="genreId" name="genreId" defaultValue={v("genreId")} aria-invalid={Boolean(errors.genreId)} aria-describedby={errors.genreId ? "genreId-error" : undefined} className={input}>
              <option value="">Choose a genre</option>
              {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </Field>

          <Field label="Release date" id="releaseDate" error={errors.releaseDate}>
            <input id="releaseDate" name="releaseDate" type="date" defaultValue={v("releaseDate") || defaultDate} aria-invalid={Boolean(errors.releaseDate)} aria-describedby={errors.releaseDate ? "releaseDate-error" : undefined} className={input} />
          </Field>

          <Field label="Rights notes" id="rightsNotes">
            <textarea id="rightsNotes" name="rightsNotes" defaultValue={v("rightsNotes")} rows={3} maxLength={500} placeholder="Who approved this track and under what terms" className={`${input} h-auto py-2`} />
          </Field>
        </div>

        <div className="space-y-6">
          <FileUpload kind="cover" label="Cover" name="coverUrl" initialUrl={track?.coverUrl ?? ""} initialKey={track?.coverKey ?? ""} error={errors.cover} onBusyChange={onBusyChange} />
          <FileUpload kind="audio" label="Audio" name="audioUrl" initialUrl={track?.audioUrl ?? ""} initialKey={track?.audioKey ?? ""} initialDuration={track?.durationSec ?? 0} error={errors.audio} onBusyChange={onBusyChange} />
        </div>
      </div>
    </form>
  );
}
