"use client";

import { useEffect, useRef, useState } from "react";

type Kind = "audio" | "cover";

const RULES = {
  audio: {
    accept: ".mp3,.aac,.m4a,audio/mpeg,audio/aac,audio/mp4",
    exts: ["mp3", "aac", "m4a"],
    max: 20 * 1024 * 1024,
    tooBig: "That file is over 20 MB. Choose a smaller audio file.",
    badType: "Choose an MP3 or AAC file.",
    drop: "Drop audio here or choose a file",
    hint: "MP3 or AAC, up to 20 MB, at least 128 kbps",
  },
  cover: {
    accept: ".jpg,.jpeg,.png,image/jpeg,image/png",
    exts: ["jpg", "jpeg", "png"],
    max: 2 * 1024 * 1024,
    tooBig: "That image is over 2 MB. Choose a smaller image.",
    badType: "Choose a JPG or PNG image.",
    drop: "Drop image here or choose a file",
    hint: "Square JPG or PNG, at least 600 by 600 px, up to 2 MB",
  },
} as const;

const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

function audioDuration(file: File) {
  return new Promise<number>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const a = new Audio();
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(a.duration);
    };
    a.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    a.src = url;
  });
}

function imageSize(file: File) {
  return new Promise<{ w: number; h: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    img.src = url;
  });
}

async function validate(file: File, kind: Kind): Promise<{ error?: string; duration?: number }> {
  const rules = RULES[kind];
  if (!(rules.exts as readonly string[]).includes(extOf(file.name))) return { error: rules.badType };
  if (file.size > rules.max) return { error: rules.tooBig };

  if (kind === "audio") {
    try {
      const duration = await audioDuration(file);
      if (!Number.isFinite(duration) || duration <= 0) throw new Error("unreadable");
      const kbps = (file.size * 8) / duration / 1000;
      if (kbps < 128) return { error: "That file is under 128 kbps. Choose a higher quality file." };
      return { duration };
    } catch {
      return { error: "We couldn’t read that audio file. Choose an MP3 or AAC file." };
    }
  }

  try {
    const { w, h } = await imageSize(file);
    if (w !== h || w < 600) return { error: "The cover must be square and at least 600 by 600 px." };
    return {};
  } catch {
    return { error: "We couldn’t read that image. Choose a JPG or PNG file." };
  }
}

type UploadResult = {
  key: string;
  publicUrl: string;
  contentType: string;
  uploadUrl: string;
};

function isUploadResult(value: unknown): value is UploadResult {
  return (
    typeof value === "object" &&
    value !== null &&
    "key" in value &&
    typeof value.key === "string" &&
    "publicUrl" in value &&
    typeof value.publicUrl === "string" &&
    "contentType" in value &&
    typeof value.contentType === "string" &&
    "uploadUrl" in value &&
    typeof value.uploadUrl === "string"
  );
}

function contentTypeFor(kind: Kind, ext: string) {
  if (kind === "audio") {
    if (ext === "mp3") return "audio/mpeg";
    if (ext === "aac") return "audio/aac";
    return "audio/mp4";
  }
  return ext === "png" ? "image/png" : "image/jpeg";
}

async function uploadFile(file: File, kind: Kind, onProgress: (pct: number) => void) {
  const ext = extOf(file.name).replace(/^jpeg$/, "jpg");
  const response = await fetch("/api/admin/upload/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind,
      ext,
      contentType: file.type || contentTypeFor(kind, ext),
      size: file.size,
    }),
  });

  let signed: unknown;
  try {
    signed = await response.json();
  } catch {
    throw new Error("The upload could not be prepared. Try again.");
  }
  if (!response.ok || !isUploadResult(signed)) {
    const error =
      typeof signed === "object" &&
      signed !== null &&
      "error" in signed &&
      typeof signed.error === "string"
        ? signed.error
        : "The upload could not be prepared. Try again.";
    throw new Error(error);
  }

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signed.uploadUrl);
    xhr.setRequestHeader("Content-Type", signed.contentType);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error("The upload failed. Try again."));
    };
    xhr.onerror = () => reject(new Error("The upload failed. Check your connection and try again."));
    xhr.send(file);
  });

  return signed;
}

export function FileUpload({
  kind,
  label,
  name,
  initialUrl,
  initialKey = "",
  initialDuration = 0,
  error,
  onBusyChange,
}: {
  kind: Kind;
  label: string;
  name: string;
  initialUrl: string;
  initialKey?: string;
  initialDuration?: number;
  error?: string;
  onBusyChange: (kind: Kind, busy: boolean) => void;
}) {
  const rules = RULES[kind];
  const [url, setUrl] = useState(initialUrl);
  const [key, setKey] = useState(initialKey || initialUrl);
  const [duration, setDuration] = useState(initialDuration);
  const [fileName, setFileName] = useState((initialKey || initialUrl).split("/").pop() ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [localError, setLocalError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const fileRef = useRef<File | null>(null);
  const durationRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploading = progress !== null;
  useEffect(() => {
    onBusyChange(kind, uploading);
  }, [uploading, kind, onBusyChange]);

  async function send() {
    const file = fileRef.current;
    if (!file) return;
    setLocalError("");
    setCanRetry(false);
    setProgress(0);
    try {
      const uploaded = await uploadFile(file, kind, setProgress);
      setKey(uploaded.key);
      setUrl(uploaded.publicUrl);
      setDuration(durationRef.current);
      setFileName(file.name);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "The upload failed. Try again.");
      setCanRetry(true);
    } finally {
      setProgress(null);
    }
  }

  async function pick(file?: File | null) {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    setLocalError("");
    setCanRetry(false);
    const check = await validate(file, kind);
    if (check.error) {
      setLocalError(check.error);
      return;
    }
    fileRef.current = file;
    durationRef.current = check.duration ?? 0;
    void send();
  }

  const shown = localError || error;
  const errorId = `${name}-error`;

  return (
    <div>
      <p className="text-small font-medium">{label}</p>
      {url && !uploading ? (
        <div className="mt-1 rounded-md border border-line bg-bg p-3">
          {kind === "cover" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="Cover preview" className="size-24 rounded-sm object-cover" />
          ) : (
            <audio controls preload="metadata" src={url} aria-label="Preview audio" className="w-full" />
          )}
          <div className="mt-2 flex items-center justify-between gap-2 text-small text-muted">
            <span className="truncate">{fileName}</span>
            <button
              type="button"
              onClick={() => {
                setUrl("");
                setKey("");
                setDuration(0);
                setFileName("");
              }}
              className="h-11 shrink-0 px-3 font-bold hover:text-text"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!uploading) void pick(e.dataTransfer.files[0]);
          }}
          className="mt-1 flex min-h-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-line bg-bg p-4 text-center focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--focus)]"
        >
          {uploading ? (
            <>
              <div role="progressbar" aria-label={`Uploading ${label.toLowerCase()}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress ?? 0} className="h-1 w-full max-w-xs overflow-hidden rounded-full bg-line">
                <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
              </div>
              <span className="tnum text-small text-muted">Uploading {progress}%</span>
            </>
          ) : (
            <>
              <span className="font-bold">{rules.drop}</span>
              <span className="text-small text-muted">{rules.hint}</span>
            </>
          )}
          <input ref={inputRef} type="file" accept={rules.accept} disabled={uploading} onChange={(e) => void pick(e.target.files?.[0])} aria-describedby={shown ? errorId : undefined} className="sr-only" />
        </label>
      )}

      {shown && (
        <p id={errorId} role="alert" className="mt-1 text-small text-danger">
          {shown}
          {canRetry && (
            <button type="button" onClick={() => void send()} className="ml-2 h-11 font-bold underline">
              Try again
            </button>
          )}
        </p>
      )}

      <input type="hidden" name={name} value={key} />
      {kind === "audio" && <input type="hidden" name="durationSec" value={duration} />}
    </div>
  );
}
