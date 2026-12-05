"use client";

import { useSyncExternalStore } from "react";
import { greeting } from "@/lib/format";

const subscribe = () => () => {};

export function Greeting() {
  const text = useSyncExternalStore(subscribe, () => greeting(), () => "Hello");

  return (
    <div>
      <h1 className="font-display text-h1 font-extrabold tab:text-display">
        {text}
      </h1>
      <p className="mt-1 text-muted">Pick something and press play.</p>
    </div>
  );
}
