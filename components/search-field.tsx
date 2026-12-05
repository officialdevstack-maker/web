"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, SearchIcon } from "./icons";

export function SearchField({ className = "" }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const q = useSearchParams().get("q") ?? "";

  const [value, setValue] = useState(q);
  const [focused, setFocused] = useState(false);
  const [prevQ, setPrevQ] = useState(q);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  if (q !== prevQ) {
    setPrevQ(q);
    if (!focused) setValue(q);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(next: string, immediate = false) {
    clearTimeout(timer.current);
    const run = () => {
      const trimmed = next.trim();
      const url = trimmed
        ? `/search?q=${encodeURIComponent(trimmed)}`
        : "/search";
      if (pathname === "/search") router.replace(url, { scroll: false });
      else router.push(url);
    };
    if (immediate) run();
    else timer.current = setTimeout(run, 200);
  }

  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        go(value, true);
      }}
    >
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted" />
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        placeholder="What do you want to hear?"
        aria-label="Search songs, artists and genres"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          setValue(e.target.value);
          go(e.target.value);
        }}
        className="h-11 w-full rounded-full border border-line bg-bg pl-10 pr-11 text-body placeholder:text-muted"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setValue("");
            go("", true);
            inputRef.current?.focus();
          }}
          className="absolute right-0 top-0 flex size-11 items-center justify-center rounded-full text-muted hover:text-text"
        >
          <CloseIcon className="size-5" />
        </button>
      )}
    </form>
  );
}
