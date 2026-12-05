"use client";

import type { CSSProperties } from "react";

export function Slider({
  value,
  max,
  onChange,
  label,
  valueText,
  keyStep = 5,
  className = "",
}: {
  value: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
  valueText?: string;
  keyStep?: number;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <input
      type="range"
      min={0}
      max={max || 1}
      step="any"
      value={value}
      disabled={max <= 0}
      aria-label={label}
      aria-valuetext={valueText}
      onChange={(e) => onChange(Number(e.target.value))}
      onKeyDown={(e) => {
        const dir =
          e.key === "ArrowRight" || e.key === "ArrowUp"
            ? 1
            : e.key === "ArrowLeft" || e.key === "ArrowDown"
              ? -1
              : 0;
        if (!dir) return;
        e.preventDefault();
        onChange(Math.min(max, Math.max(0, value + dir * keyStep)));
      }}
      style={{ "--pct": `${pct}%` } as CSSProperties}
      className={`slider disabled:opacity-40 ${className}`}
    />
  );
}
