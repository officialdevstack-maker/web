"use client";

import { createContext, useCallback, useContext, useState } from "react";

type Toast = { id: number; message: string; error: boolean };
type Notify = (message: string, opts?: { error?: boolean }) => void;

const ToastContext = createContext<Notify>(() => {});
export const useToast = () => useContext(ToastContext);

let nextId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback(
    (id: number) => setToasts((t) => t.filter((x) => x.id !== id)),
    [],
  );

  const notify = useCallback<Notify>(
    (message, opts) => {
      const id = ++nextId;
      const error = Boolean(opts?.error);
      setToasts((t) => [...t, { id, message, error }]);
      if (!error) setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-3 rounded-lg border border-line bg-surface-2 px-4 py-3 shadow-[0_12px_32px_rgba(0,0,0,.45)]"
          >
            <span className={t.error ? "text-danger" : ""}>{t.message}</span>
            {t.error && (
              <button
                onClick={() => dismiss(t.id)}
                className="h-11 px-2 font-bold hover:underline"
              >
                Dismiss
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
