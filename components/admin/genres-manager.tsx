"use client";

import { useActionState, useEffect, useTransition } from "react";
import {
  deleteGenreAction,
  saveGenreAction,
  type GenreFormState,
} from "@/app/admin/genres/actions";
import type { Genre } from "@/lib/types";
import { useToast } from "./toast";

type GenreRow = Genre & { trackCount: number };

function AddGenre() {
  const toast = useToast();
  const [state, action, pending] = useActionState<GenreFormState, FormData>(
    saveGenreAction,
    {},
  );

  useEffect(() => {
    if (state.ok) toast(state.ok.message);
  }, [state, toast]);

  return (
    <form action={action} noValidate className="mt-6 flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <label htmlFor="new-genre" className="block text-small font-medium">Add genre</label>
        <input
          id="new-genre"
          name="name"
          placeholder="Genre name"
          aria-invalid={Boolean(state.message)}
          aria-describedby={state.message ? "new-genre-error" : undefined}
          className="mt-1 h-11 w-full rounded-sm border border-line bg-bg px-3 text-body"
        />
        {state.message && (
          <p id="new-genre-error" role="alert" className="mt-1 text-small text-danger">
            {state.message}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-[26px] h-11 rounded-md bg-accent px-4 font-bold text-accent-ink disabled:opacity-40"
      >
        {pending ? "Adding…" : "Add genre"}
      </button>
    </form>
  );
}

function GenreItem({ genre }: { genre: GenreRow }) {
  const toast = useToast();
  const [state, action, pending] = useActionState<GenreFormState, FormData>(
    saveGenreAction,
    {},
  );
  const [deleting, startDelete] = useTransition();

  useEffect(() => {
    if (state.ok) toast(state.ok.message);
  }, [state, toast]);

  function remove() {
    startDelete(async () => {
      const res = await deleteGenreAction(genre.id);
      if (res.ok) toast("Genre deleted");
      else toast(res.message, { error: true });
    });
  }

  return (
    <li className="grid gap-3 border-b border-line py-4 tab:grid-cols-[1fr_100px_160px] tab:items-start">
      <form action={action} noValidate className="min-w-0">
        <input type="hidden" name="id" value={genre.id} />
        <label htmlFor={`genre-${genre.id}`} className="sr-only">
          Genre name
        </label>
        <input
          id={`genre-${genre.id}`}
          name="name"
          defaultValue={genre.name}
          maxLength={60}
          className="h-11 w-full rounded-sm border border-line bg-bg px-3 font-bold"
        />
        {state.message && (
          <p role="alert" className="mt-1 text-small text-danger">{state.message}</p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="mt-2 h-11 rounded-md px-3 text-small font-bold hover:bg-surface-2 disabled:opacity-40"
        >
          {pending ? "Saving…" : "Rename"}
        </button>
      </form>

      <p className="tnum pt-3 text-small text-muted">
        {genre.trackCount} {genre.trackCount === 1 ? "track" : "tracks"}
      </p>

      <div className="tab:text-right">
        <button
          type="button"
          onClick={remove}
          disabled={genre.trackCount > 0 || deleting}
          title={genre.trackCount > 0 ? `Move or delete its ${genre.trackCount} tracks first.` : "Delete genre"}
          className="h-11 rounded-md px-3 font-bold text-danger hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {deleting ? "Deleting…" : "Delete"}
        </button>
        {genre.trackCount > 0 && (
          <p className="mt-1 text-small text-muted">
            Move or delete its {genre.trackCount} {genre.trackCount === 1 ? "track" : "tracks"} first.
          </p>
        )}
      </div>
    </li>
  );
}

export function GenresManager({ genres }: { genres: GenreRow[] }) {
  return (
    <>
      <AddGenre />
      {genres.length === 0 ? (
        <p className="py-12 text-muted">No genres yet.</p>
      ) : (
        <ul className="mt-6" aria-label="Genres">
          {genres.map((genre) => (
            <GenreItem key={genre.id} genre={genre} />
          ))}
        </ul>
      )}
    </>
  );
}
