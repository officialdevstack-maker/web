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

export type RepeatMode = "off" | "all" | "one";

type PlayerApi = {
  current: TrackView | null;
  queue: TrackView[];
  index: number;
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  hasNext: boolean;
  playbackError: string | null;
  play: (track: TrackView, queue?: TrackView[]) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (sec: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  playAt: (index: number) => void;
  removeFromQueue: (index: number) => void;
  moveUp: (index: number) => void;
  clearUpcoming: () => void;
  playNext: (track: TrackView) => void;
  addToQueue: (track: TrackView) => void;
};

type PlayerTime = { currentTime: number; duration: number };
type QueueState = { queue: TrackView[]; source: TrackView[]; index: number };
type Saved = {
  v: 1;
  ids: string[];
  index: number;
  source?: string[];
  shuffle: boolean;
  repeat: RepeatMode;
  position: number;
};

const EMPTY_QUEUE: QueueState = { queue: [], source: [], index: -1 };
const PLAY_THRESHOLD_SEC = 30;
const MAX_TICK_SEC = 2.5;
const STORE_KEY = "spur:player";
const SAVE_EVERY_MS = 5000;
const MAX_SAVED = 100;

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
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

function shuffled<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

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
  const resumeRef = useRef<{ id: string; position: number } | null>(null);
  const userStarted = useRef(false);
  const persistRef = useRef({ q: EMPTY_QUEUE, shuffle: false, repeat: "off" as RepeatMode });
  const lastSave = useRef(0);
  const lastSavedId = useRef<string | undefined>(undefined);

  const [q, setQ] = useState<QueueState>(EMPTY_QUEUE);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(1);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const { queue, index } = q;
  const current = index >= 0 ? (queue[index] ?? null) : null;
  const currentId = current?.id;
  const audioUrl = current?.audioUrl;

  const resetListen = useCallback(() => {
    const l = listen.current;
    l.session += 1;
    l.token = null;
    l.starting = false;
    l.reported = false;
    l.listened = 0;
    l.last = 0;
  }, []);

  const reportPlaybackError = useCallback(() => {
    resumeRef.current = null;
    setIsPlaying(false);
    setPlaybackError("Unable to play this track. Check the audio file and try again.");
  }, []);

  const persist = useCallback((position?: number) => {
    if (resumeRef.current) return;
    const s = persistRef.current;
    if (s.q.index < 0) return;
    const start = Math.max(0, Math.min(s.q.index, s.q.queue.length - MAX_SAVED));
    const saved: Saved = {
      v: 1,
      ids: s.q.queue.slice(start, start + MAX_SAVED).map((track) => track.id),
      index: s.q.index - start,
      source: s.shuffle ? s.q.source.slice(0, MAX_SAVED).map((track) => track.id) : undefined,
      shuffle: s.shuffle,
      repeat: s.repeat,
      position: Math.floor(position ?? audioRef.current?.currentTime ?? 0),
    };
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(saved));
    } catch {}
  }, []);

  useEffect(() => {
    persistRef.current = { q, shuffle, repeat };
    persist(lastSavedId.current === currentId ? undefined : 0);
    lastSavedId.current = currentId;
  }, [q, shuffle, repeat, currentId, persist]);

  useEffect(() => {
    const save = () => persist();
    const onHide = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", save);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [persist]);

  useEffect(() => {
    let saved: Saved;
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      saved = JSON.parse(raw) as Saved;
    } catch {
      return;
    }
    if (saved.v !== 1 || !Array.isArray(saved.ids) || typeof saved.index !== "number" || !saved.ids[saved.index]) return;

    const want = [...new Set([...saved.ids, ...(saved.source ?? [])])].slice(0, MAX_SAVED);
    const ctrl = new AbortController();
    fetch(`/api/tracks?ids=${encodeURIComponent(want.join(","))}`, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("tracks"))))
      .then(({ tracks }: { tracks: TrackView[] }) => {
        if (userStarted.current) return;
        const byId = new Map(tracks.map((track) => [track.id, track]));
        const pick = (ids: string[]) => ids.flatMap((id) => {
          const track = byId.get(id);
          return track ? [track] : [];
        });
        const restoredQueue = pick(saved.ids);
        const curId = saved.ids[saved.index];
        const restoredIndex = restoredQueue.findIndex((track) => track.id === curId);
        if (restoredIndex < 0) return;
        const restoredSource = saved.source ? pick(saved.source) : restoredQueue;
        resumeRef.current = { id: curId, position: Math.max(0, Number(saved.position) || 0) };
        setShuffle(Boolean(saved.shuffle));
        setRepeat(["off", "all", "one"].includes(saved.repeat) ? saved.repeat : "off");
        setQ({
          queue: restoredQueue,
          source: restoredSource.some((track) => track.id === curId) ? restoredSource : restoredQueue,
          index: restoredIndex,
        });
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    setPlaybackError(null);
    audio.src = audioUrl;
    const resume = resumeRef.current;
    if (resume && resume.id === currentId) {
      const onMeta = () => {
        const durationValue = audio.duration;
        audio.currentTime = Number.isFinite(durationValue) && resume.position > durationValue - 2 ? 0 : resume.position;
        setCurrentTime(audio.currentTime);
        resumeRef.current = null;
      };
      audio.addEventListener("loadedmetadata", onMeta, { once: true });
      return () => audio.removeEventListener("loadedmetadata", onMeta);
    }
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

  const play = useCallback((track: TrackView, list?: TrackView[]) => {
    userStarted.current = true;
    if (current?.id === track.id) {
      toggle();
      return;
    }
    let source = list && list.length > 0 ? list : [track];
    if (!source.some((item) => item.id === track.id)) source = [track];
    if (shuffle) {
      setQ({ source, queue: [track, ...shuffled(source.filter((item) => item.id !== track.id))], index: 0 });
    } else {
      setQ({ source, queue: source, index: source.findIndex((item) => item.id === track.id) });
    }
  }, [current?.id, shuffle, toggle]);

  const next = useCallback(() => {
    setQ((state) => {
      if (state.index < state.queue.length - 1) return { ...state, index: state.index + 1 };
      if (repeat === "all" && state.queue.length > 1) return { ...state, index: 0 };
      return state;
    });
  }, [repeat]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.currentTime > 3 || index <= 0) {
      seek(0);
      return;
    }
    setQ((state) => ({ ...state, index: state.index - 1 }));
  }, [index, seek]);

  const toggleShuffle = useCallback(() => {
    setQ((state) => {
      const cur = state.queue[state.index];
      if (!cur) return state;
      if (!shuffle) {
        return { ...state, queue: [cur, ...shuffled(state.source.filter((track) => track.id !== cur.id))], index: 0 };
      }
      return { ...state, queue: state.source, index: Math.max(0, state.source.findIndex((track) => track.id === cur.id)) };
    });
    setShuffle((on) => !on);
  }, [shuffle]);

  const cycleRepeat = useCallback(() => {
    setRepeat((mode) => (mode === "off" ? "all" : mode === "all" ? "one" : "off"));
  }, []);

  const playAt = useCallback((target: number) => {
    setQ((state) => (target >= 0 && target < state.queue.length ? { ...state, index: target } : state));
  }, []);

  const removeFromQueue = useCallback((target: number) => {
    setQ((state) => {
      if (target <= state.index || target >= state.queue.length) return state;
      const removed = state.queue[target];
      return {
        ...state,
        queue: state.queue.filter((_, i) => i !== target),
        source: state.source.filter((track) => track.id !== removed.id),
      };
    });
  }, []);

  const moveUp = useCallback((target: number) => {
    setQ((state) => {
      if (target <= state.index + 1 || target >= state.queue.length) return state;
      const queue = [...state.queue];
      [queue[target - 1], queue[target]] = [queue[target], queue[target - 1]];
      return { ...state, queue, source: shuffle ? state.source : queue };
    });
  }, [shuffle]);

  const clearUpcoming = useCallback(() => {
    setQ((state) => {
      const queue = state.queue.slice(0, state.index + 1);
      const keep = new Set(queue.map((track) => track.id));
      return { queue, source: state.source.filter((track) => keep.has(track.id)), index: state.index };
    });
  }, []);

  const insertAfterCurrent = useCallback((track: TrackView, atEnd: boolean) => {
    setQ((state) => {
      const curId = state.queue[state.index]?.id;
      if (!curId || track.id === curId) return state;
      const place = (list: TrackView[]) => {
        const base = list.filter((item) => item.id !== track.id);
        if (atEnd) return [...base, track];
        const at = base.findIndex((item) => item.id === curId);
        return [...base.slice(0, at + 1), track, ...base.slice(at + 1)];
      };
      const queue = place(state.queue);
      return { queue, source: place(state.source), index: queue.findIndex((item) => item.id === curId) };
    });
  }, []);

  const playNext = useCallback((track: TrackView) => (current ? insertAfterCurrent(track, false) : play(track)), [current, insertAfterCurrent, play]);
  const addToQueue = useCallback((track: TrackView) => (current ? insertAfterCurrent(track, true) : play(track)), [current, insertAfterCurrent, play]);
  const setVolume = useCallback((value: number) => {
    setVolumeState(Math.min(1, Math.max(0, value)));
    if (value > 0) setMuted(false);
  }, []);
  const toggleMute = useCallback(() => setMuted((on) => !on), []);

  const hasNext = index < queue.length - 1 || (repeat === "all" && queue.length > 1);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      const onControl = (event.target as HTMLElement)?.closest?.("button, a");
      if (event.code === "Space" && !onControl) {
        event.preventDefault();
        toggle();
      } else if (event.key.toLowerCase() === "n") next();
      else if (event.key.toLowerCase() === "p") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, next, prev]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    if (!current) {
      navigator.mediaSession.metadata = null;
      return;
    }
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: current.artist.name,
      album: current.album?.title ?? "",
      artwork: current.coverUrl ? [{ src: new URL(current.coverUrl, window.location.href).href }] : [],
    });
  }, [current]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !current) return;
    navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
  }, [current, isPlaying]);

  const positionSec = Math.floor(currentTime);
  useEffect(() => {
    if (!("mediaSession" in navigator) || !current || !(duration > 0)) return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        position: Math.min(positionSec, duration),
        playbackRate: 1,
      });
    } catch {}
  }, [current, duration, positionSec]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try { session.setActionHandler(action, handler); } catch {}
    };
    const audio = () => audioRef.current;
    set("play", () => { if (audio()?.currentSrc) audio()?.play().catch(reportPlaybackError); });
    set("pause", () => audio()?.pause());
    set("previoustrack", prev);
    set("nexttrack", hasNext ? next : null);
    set("seekto", (details) => { if (typeof details.seekTime === "number") seek(details.seekTime); });
    set("seekbackward", (details) => seek((audio()?.currentTime ?? 0) - (details.seekOffset ?? 10)));
    set("seekforward", (details) => seek((audio()?.currentTime ?? 0) + (details.seekOffset ?? 10)));
    return () => {
      for (const action of ["play", "pause", "previoustrack", "nexttrack", "seekto", "seekbackward", "seekforward"] as const) set(action, null);
    };
  }, [prev, next, hasNext, seek, reportPlaybackError]);

  const api = useMemo<PlayerApi>(() => ({
    current, queue, index, isPlaying, volume, muted, shuffle, repeat, hasNext, playbackError,
    play, toggle, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat,
    playAt, removeFromQueue, moveUp, clearUpcoming, playNext, addToQueue,
  }), [
    current, queue, index, isPlaying, volume, muted, shuffle, repeat, hasNext, playbackError,
    play, toggle, next, prev, seek, setVolume, toggleMute, toggleShuffle, cycleRepeat,
    playAt, removeFromQueue, moveUp, clearUpcoming, playNext, addToQueue,
  ]);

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
          onTimeUpdate={(event) => {
            const audio = event.currentTarget;
            const l = listen.current;
            setCurrentTime(audio.currentTime);
            const delta = audio.currentTime - l.last;
            if (!audio.paused && delta > 0 && delta <= MAX_TICK_SEC) l.listened += delta;
            l.last = audio.currentTime;
            if (!l.reported && l.token && l.listened >= PLAY_THRESHOLD_SEC) {
              l.reported = true;
              sendPlay(l.token, l.listened);
            }
            const now = Date.now();
            if (now - lastSave.current > SAVE_EVERY_MS) {
              lastSave.current = now;
              persist();
            }
          }}
          onDurationChange={(event) => {
            const value = event.currentTarget.duration;
            setDuration(Number.isFinite(value) ? value : 0);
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
          onPause={() => {
            setIsPlaying(false);
            persist();
          }}
          onError={reportPlaybackError}
          onEnded={(event) => {
            resetListen();
            const audio = event.currentTarget;
            if (repeat === "one" || (repeat === "all" && queue.length === 1)) {
              audio.currentTime = 0;
              audio.play().catch(reportPlaybackError);
            } else if (index < queue.length - 1) {
              setQ((state) => ({ ...state, index: state.index + 1 }));
            } else if (repeat === "all") {
              setQ((state) => ({ ...state, index: 0 }));
            } else {
              setIsPlaying(false);
            }
          }}
        />
      </TimeContext.Provider>
    </PlayerContext.Provider>
  );
}
