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
import type { TrackView } from "@/lib/types";

type PlayerApi = {
  current: TrackView | null;
  queue: TrackView[];
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  hasNext: boolean;
  playbackError: string | null;
  play: (track: TrackView, queue?: TrackView[]) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (sec: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
};

type PlayerTime = { currentTime: number; duration: number };

const PlayerContext = createContext<PlayerApi | null>(null);
const TimeContext = createContext<PlayerTime>({ currentTime: 0, duration: 0 });

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside <PlayerProvider>");
  return ctx;
}

export function usePlayerTime() {
  return useContext(TimeContext);
}

export function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)
  );
}

const PLAY_THRESHOLD_SEC = 30;
const MAX_TICK_SEC = 2.5;

async function requestPlayToken(trackId: string): Promise<string | null> {
  try {
    const res = await fetch("/api/plays/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trackId }),
    });
    if (!res.ok) return null;
    return ((await res.json()) as { token?: string }).token ?? null;
  } catch {
    return null;
  }
}

function sendPlay(token: string, listenedSec: number) {
  void fetch("/api/plays", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, listenedSec: Math.floor(listenedSec) }),
    keepalive: true,
  }).catch(() => {});
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const listen = useRef({
    session: 0,
    token: null as string | null,
    starting: false,
    reported: false,
    listened: 0,
    last: 0,
  });
  const resetListen = useCallback(() => {
    const l = listen.current;
    l.session += 1;
    l.token = null;
    l.starting = false;
    l.reported = false;
    l.listened = 0;
    l.last = 0;
  }, []);

  const [queue, setQueue] = useState<TrackView[]>([]);
  const [index, setIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(1);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const current = index >= 0 ? (queue[index] ?? null) : null;
  const currentId = current?.id;
  const audioUrl = current?.audioUrl;

  const reportPlaybackError = useCallback(() => {
    setIsPlaying(false);
    setPlaybackError(
      "Unable to play this track. Check the audio file and try again.",
    );
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    setPlaybackError(null);
    audio.src = audioUrl;
    audio.play().catch(reportPlaybackError);
  }, [currentId, audioUrl, reportPlaybackError]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.currentSrc) return;
    if (audio.paused) audio.play().catch(reportPlaybackError);
    else audio.pause();
  }, [reportPlaybackError]);

  const seek = useCallback((sec: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, sec);
    setCurrentTime(audio.currentTime);
  }, []);

  const play = useCallback(
    (track: TrackView, list?: TrackView[]) => {
      if (current?.id === track.id) {
        toggle();
        return;
      }
      let nextQueue = list && list.length > 0 ? list : [track];
      let nextIndex = nextQueue.findIndex((t) => t.id === track.id);
      if (nextIndex < 0) {
        nextQueue = [track];
        nextIndex = 0;
      }
      setQueue(nextQueue);
      setIndex(nextIndex);
    },
    [current?.id, toggle],
  );

  const next = useCallback(() => {
    setIndex((i) => (i < queue.length - 1 ? i + 1 : i));
  }, [queue.length]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.currentTime > 3 || index <= 0) {
      seek(0);
      return;
    }
    setIndex((i) => i - 1);
  }, [index, seek]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(Math.min(1, Math.max(0, v)));
    if (v > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const onControl = (e.target as HTMLElement)?.closest?.("button, a");
      if (e.code === "Space" && !onControl) {
        e.preventDefault();
        toggle();
      } else if (e.key.toLowerCase() === "n") next();
      else if (e.key.toLowerCase() === "p") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, next, prev]);

  const api = useMemo<PlayerApi>(
    () => ({
      current,
      queue,
      isPlaying,
      volume,
      muted,
      hasNext: index < queue.length - 1,
      playbackError,
      play,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
    }),
    [
      current,
      queue,
      isPlaying,
      volume,
      muted,
      index,
      playbackError,
      play,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
    ],
  );

  const time = useMemo(() => ({ currentTime, duration }), [currentTime, duration]);

  return (
    <PlayerContext.Provider value={api}>
      <TimeContext.Provider value={time}>
        {children}
        <audio
          ref={audioRef}
          preload="metadata"
          className="hidden"
          onLoadStart={() => {
            setCurrentTime(0);
            setDuration(0);
            setPlaybackError(null);
            resetListen();
          }}
          onTimeUpdate={(e) => {
            const audio = e.currentTarget;
            const l = listen.current;
            setCurrentTime(audio.currentTime);
            const delta = audio.currentTime - l.last;
            if (!audio.paused && delta > 0 && delta <= MAX_TICK_SEC) l.listened += delta;
            l.last = audio.currentTime;
            if (!l.reported && l.token && l.listened >= PLAY_THRESHOLD_SEC) {
              l.reported = true;
              sendPlay(l.token, l.listened);
            }
          }}
          onDurationChange={(e) => {
            const d = e.currentTarget.duration;
            setDuration(Number.isFinite(d) ? d : 0);
          }}
          onPlay={() => {
            setPlaybackError(null);
            setIsPlaying(true);
            const l = listen.current;
            if (current && !l.token && !l.starting && !l.reported) {
              l.starting = true;
              const session = l.session;
              void requestPlayToken(current.id).then((token) => {
                if (listen.current.session !== session) return;
                listen.current.token = token;
                listen.current.starting = false;
              });
            }
          }}
          onPause={() => setIsPlaying(false)}
          onError={reportPlaybackError}
          onEnded={() => {
            resetListen();
            if (index < queue.length - 1) setIndex(index + 1);
            else setIsPlaying(false);
          }}
        />
      </TimeContext.Provider>
    </PlayerContext.Provider>
  );
}
