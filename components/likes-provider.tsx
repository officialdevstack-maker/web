"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { isTyping, usePlayer } from "./player-provider";

type LikeTarget = { id: string; title: string };
type LikesApi = {
  ready: boolean;
  isLiked: (id: string) => boolean;
  toggle: (track: LikeTarget) => void;
};

const LikesContext = createContext<LikesApi | null>(null);

export function useLikes() {
  const ctx = useContext(LikesContext);
  if (!ctx) throw new Error("useLikes must be used inside <LikesProvider>");
  return ctx;
}

const PENDING_KEY = "spur:pending-like";
const PENDING_MAX_AGE_MS = 10 * 60 * 1000;
const SAVE_ERROR =
  "We couldn’t update your liked songs. Check your connection and try again.";

function stashPending(id: string) {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({ id, at: Date.now() }));
  } catch {}
}

function takePending(): string | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PENDING_KEY);
    const pending = JSON.parse(raw) as { id?: string; at?: number };
    return pending.id &&
      pending.at &&
      Date.now() - pending.at < PENDING_MAX_AGE_MS
      ? pending.id
      : null;
  } catch {
    return null;
  }
}

async function sendLike(
  trackId: string,
  liked: boolean,
): Promise<"ok" | "auth" | "error"> {
  try {
    const response = await fetch("/api/likes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId, liked }),
    });
    if (response.status === 401) return "auth";
    return response.ok ? "ok" : "error";
  } catch {
    return "error";
  }
}

export function LikesProvider({ children }: { children: ReactNode }) {
  const { current } = usePlayer();
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [ids, setIds] = useState<Set<string>>(() => new Set());
  const [prompt, setPrompt] = useState<LikeTarget | null>(null);
  const [toast, setToast] = useState<{ message: string; error: boolean } | null>(
    null,
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const notify = useCallback((message: string, error = false) => {
    clearTimeout(toastTimer.current);
    setToast({ message, error });
    if (!error) {
      toastTimer.current = setTimeout(() => setToast(null), 4000);
    }
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/likes", { cache: "no-store", signal: ctrl.signal })
      .then((response) =>
        response.ok ? response.json() : Promise.reject(new Error("likes")),
      )
      .then(async (data: { signedIn: boolean; ids: string[] }) => {
        const list = new Set(data.ids);
        const pending = takePending();
        if (data.signedIn && pending) {
          const result = await sendLike(pending, true);
          if (result === "ok") {
            list.add(pending);
            notify("Saved to Liked songs");
          } else {
            notify(SAVE_ERROR, true);
          }
        }
        setIds(list);
        setSignedIn(data.signedIn);
        setReady(true);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [notify]);

  const toggle = useCallback(
    (track: LikeTarget) => {
      if (!ready) return;
      if (!signedIn) {
        setPrompt(track);
        return;
      }
      const liked = !ids.has(track.id);
      const apply = (on: boolean) =>
        setIds((previous) => {
          const next = new Set(previous);
          if (on) next.add(track.id);
          else next.delete(track.id);
          return next;
        });
      apply(liked);
      void sendLike(track.id, liked).then((result) => {
        if (result === "ok") {
          notify(liked ? "Saved to Liked songs" : "Removed from Liked songs");
          return;
        }
        apply(!liked);
        if (result === "auth") {
          setSignedIn(false);
          setPrompt(track);
        } else {
          notify(SAVE_ERROR, true);
        }
      });
    },
    [ready, signedIn, ids, notify],
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTyping(event.target)
      ) {
        return;
      }
      if (event.key.toLowerCase() === "l" && current) toggle(current);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, toggle]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (prompt && !dialog.open) dialog.showModal();
    else if (!prompt && dialog.open) dialog.close();
  }, [prompt]);

  const api = useMemo<LikesApi>(
    () => ({ ready, isLiked: (id) => ids.has(id), toggle }),
    [ready, ids, toggle],
  );

  return (
    <LikesContext.Provider value={api}>
      {children}

      <dialog
        ref={dialogRef}
        aria-labelledby="like-prompt-title"
        onClose={() => setPrompt(null)}
        className="m-auto w-[min(440px,calc(100vw-32px))] rounded-lg border border-line bg-surface-2 p-6 text-left text-text shadow-[0_12px_32px_rgba(0,0,0,.45)] backdrop:bg-black/60"
      >
        <h2 id="like-prompt-title" className="font-display text-h2 font-bold">
          Sign in to save songs
        </h2>
        <p className="mt-2 text-muted">
          {prompt
            ? `Sign in with Spur Accounts to save “${prompt.title}” to your liked songs.`
            : "Sign in with Spur Accounts to save songs and build playlists."}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setPrompt(null)}
            className="h-11 rounded-md bg-surface px-4 font-bold hover:bg-line"
          >
            Not now
          </button>
          <a
            href="/auth/login"
            onClick={(event) => {
              event.preventEventDefault;
              event.preventDefault();
              if (prompt) stashPending(prompt.id);
              const back =
                window.location.pathname + window.location.search;
              window.location.assign(
                `/auth/login?return_to=${encodeURIComponent(back)}`,
              );
            }}
            className="inline-flex h-11 items-center rounded-md bg-accent px-4 font-bold text-accent-ink"
          >
            Sign in
          </a>
        </div>
      </dialog>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-36 z-50 flex justify-center px-4 tab:bottom-24"
      >
        {toast && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-lg border border-line bg-surface-2 px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,.45)]">
            <span className={toast.error ? "text-danger" : ""}>
              {toast.message}
            </span>
            {toast.error && (
              <button
                onClick={() => setToast(null)}
                className="h-11 px-2 font-bold hover:underline"
              >
                Dismiss
              </button>
            )}
          </div>
        )}
      </div>
    </LikesContext.Provider>
  );
}
