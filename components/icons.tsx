import type { ReactNode } from "react";

type IconProps = { filled?: boolean; className?: string };

function Svg({
  children,
  className = "size-6",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function HomeIcon({ filled, className }: IconProps) {
  return (
    <Svg className={className}>
      <path
        d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"
        fill={filled ? "currentColor" : "none"}
      />
    </Svg>
  );
}

export function SearchIcon({ filled, className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="11" cy="11" r="7" strokeWidth={filled ? 3 : 2} />
      <path d="m20 20-3.5-3.5" strokeWidth={filled ? 3 : 2} />
    </Svg>
  );
}

export function LibraryIcon({ filled, className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 4v16M10 4v16" />
      <path
        d="m15 5.5 4.5 14"
        fill={filled ? "currentColor" : "none"}
        strokeWidth={filled ? 3 : 2}
      />
    </Svg>
  );
}

export function PlayIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
    </Svg>
  );
}

export function PrevIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 5v14" />
      <path d="M19 5v14L9 12z" fill="currentColor" />
    </Svg>
  );
}

export function NextIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M18 5v14" />
      <path d="M5 5v14l10-7z" fill="currentColor" />
    </Svg>
  );
}

export function HeartIcon({ filled, className }: IconProps) {
  return (
    <Svg className={className}>
      <path
        d="M12 20s-7-4.4-9-9.2C1.6 7.4 3.7 4 7 4c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.3 0 5.4 3.4 4 6.8C19 15.6 12 20 12 20z"
        fill={filled ? "currentColor" : "none"}
      />
    </Svg>
  );
}

export function PauseIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M8 5v14M16 5v14" strokeWidth={3} />
    </Svg>
  );
}

export function VolumeIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor" />
      <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />
    </Svg>
  );
}

export function MuteIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor" />
      <path d="m17 9.5 4 5m0-5-4 5" />
    </Svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function ShuffleIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
    </Svg>
  );
}

export function RepeatIcon({ className, one }: IconProps & { one?: boolean }) {
  return (
    <Svg className={className}>
      <path d="m17 1 4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" />
      {one && <path d="m11 10.5 1.5-1V15" />}
    </Svg>
  );
}

export function QueueIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 6h13M4 12h13M4 18h7" />
      <path d="M15 15v6l5-3z" fill="currentColor" />
    </Svg>
  );
}

export function ArrowUpIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 19V5M5 12l7-7 7 7" />
    </Svg>
  );
}
