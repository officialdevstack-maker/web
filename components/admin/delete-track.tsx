"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { deleteTrackAction } from "@/app/admin/tracks/actions";
import { useToast } from "./toast";

export function DeleteTrack({ id, title }: { id: string; title: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  function confirm() {
    start(async () => {
      const res = await deleteTrackAction(id);
      if (res.ok) {
        ref.current?.close();
        toast("Track deleted");
        router.push("/admin/tracks");
      } else {
        ref.current?.close();
        toast("We couldn’t delete that track. Refresh the page and try again.", { error: true });
      }
    });
  }

  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="h-11 rounded-md px-4 font-bold text-danger hover:bg-surface-2">
        Delete track
      </button>

      <dialog ref={ref} aria-labelledby="delete-title" className="m-auto w-[min(440px,calc(100vw-32px))] rounded-lg border border-line bg-surface-2 p-6 text-text shadow-[0_12px_32px_rgba(0,0,0,.45)] backdrop:bg-black/60">
        <h2 id="delete-title" className="font-display text-h2 font-bold">Delete “{title}”?</h2>
        <p className="mt-2 text-muted">Listeners will no longer be able to play it.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" autoFocus onClick={() => ref.current?.close()} className="h-11 rounded-md bg-surface px-4 font-bold hover:bg-line">
            Cancel
          </button>
          <button type="button" onClick={confirm} disabled={pending} className="h-11 rounded-md bg-danger px-4 font-bold text-accent-ink disabled:opacity-40">
            {pending ? "Deleting…" : "Delete track"}
          </button>
        </div>
      </dialog>
    </>
  );
}
