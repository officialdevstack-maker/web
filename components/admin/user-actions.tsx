"use client";

import { useRef, useTransition } from "react";
import { setUserSuspendedAction } from "@/app/admin/users/actions";
import { useToast } from "./toast";

export function UserActions({
  id,
  name,
  suspended,
}: {
  id: string;
  name: string;
  suspended: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toast = useToast();
  const [pending, startTransition] = useTransition();

  function run(nextSuspended: boolean) {
    startTransition(async () => {
      const result = await setUserSuspendedAction(id, nextSuspended);
      dialogRef.current?.close();
      if (result.ok) {
        toast(nextSuspended ? "User suspended" : "User restored");
      } else {
        toast(result.message, { error: true });
      }
    });
  }

  if (suspended) {
    return (
      <button
        type="button"
        onClick={() => run(false)}
        disabled={pending}
        aria-label={`Restore ${name}`}
        className="h-11 rounded-md bg-surface-2 px-4 font-bold hover:bg-line disabled:opacity-40"
      >
        {pending ? "Restoring…" : "Restore"}
      </button>
    );
  }

  const titleId = `suspend-${id}-title`;
  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Suspend ${name}`}
        className="h-11 rounded-md px-3 font-bold text-danger hover:bg-surface-2"
      >
        Suspend
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-[min(440px,calc(100vw-32px))] rounded-lg border border-line bg-surface-2 p-6 text-left text-text shadow-[0_12px_32px_rgba(0,0,0,.45)] backdrop:bg-black/60"
      >
        <h2 id={titleId} className="font-display text-h2 font-bold">
          Suspend “{name}”?
        </h2>
        <p className="mt-2 text-muted">
          They’ll lose access to their account in Spur Music, but can still browse and play as a guest.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className="h-11 rounded-md bg-surface px-4 font-bold hover:bg-line"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => run(true)}
            disabled={pending}
            className="h-11 rounded-md bg-danger px-4 font-bold text-accent-ink disabled:opacity-40"
          >
            {pending ? "Suspending…" : "Suspend user"}
          </button>
        </div>
      </dialog>
    </>
  );
}
