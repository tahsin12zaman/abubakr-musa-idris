"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { recitations, type Recitation } from "@/content/recitations";

type AudioContextValue = {
  currentRecitation: Recitation | null;
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  sleepTimerEnd: number | null;
  sleepTimerRemaining: number;
  playRecitation: (recitation: Recitation, startAt?: number) => void;
  prepareRecitation: (recitation: Recitation, startAt?: number) => void;
  togglePlayback: () => void;
  seek: (time: number) => void;
  skip: (seconds: number) => void;
  playNext: () => void;
  playPrevious: () => void;
  closePlayer: () => void;
  changePlaybackRate: (rate: number) => void;
  setSleepTimer: (minutes: number | null) => void;
};

const AudioContext = createContext<AudioContextValue | null>(null);

type AudioProviderProps = {
  children: ReactNode;
};

export function AudioProvider({ children }: AudioProviderProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const defaultTitleRef = useRef("Abubakr Musa Idris");

  const [currentRecitation, setCurrentRecitation] =
    useState<Recitation | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [sleepTimerEnd, setSleepTimerEnd] = useState<number | null>(null);
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState(0);

  useEffect(() => {
    document.documentElement.dataset.audioPlaying = String(isPlaying);
    return () => {
      delete document.documentElement.dataset.audioPlaying;
    };
  }, [isPlaying]);

  const currentIndex = currentRecitation
    ? recitations.findIndex((item) => item.id === currentRecitation.id)
    : -1;

  function startTrack(
    recitation: Recitation,
    startAt = 0,
    shouldPlay = true,
  ) {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    setCurrentRecitation(recitation);
    setCurrentTime(startAt);
    setDuration(recitation.duration);

    audio.src = recitation.audio;
    audio.playbackRate = playbackRate;
    audio.load();

    const applyStartTime = () => {
      const safeStart = Math.min(
        Math.max(startAt, 0),
        Number.isFinite(audio.duration) ? audio.duration : recitation.duration,
      );

      audio.currentTime = safeStart;
    };

    if (audio.readyState >= 1) {
      applyStartTime();
    } else {
      audio.addEventListener("loadedmetadata", applyStartTime, { once: true });
    }

    // Start playback directly inside the user's click event. Waiting for
    // loadedmetadata first can cause browsers to reject play() as autoplay.
    if (shouldPlay) {
      void audio.play().catch(() => setIsPlaying(false));
    }
  }

  function playRecitation(recitation: Recitation, startAt?: number) {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    if (currentRecitation?.id === recitation.id) {
      if (typeof startAt === "number") {
        seek(startAt);
      }

      if (audio.paused) {
        void audio.play().catch(() => setIsPlaying(false));
      } else if (typeof startAt !== "number") {
        audio.pause();
      }

      return;
    }

    startTrack(recitation, startAt ?? 0, true);
  }

  function prepareRecitation(recitation: Recitation, startAt = 0) {
    if (currentRecitation?.id === recitation.id) {
      seek(startAt);
      return;
    }

    startTrack(recitation, startAt, false);
  }

  function togglePlayback() {
    const audio = audioRef.current;

    if (!audio || !currentRecitation) {
      return;
    }

    if (audio.paused) {
      void audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }

  function seek(time: number) {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    const trackDuration = Number.isFinite(audio.duration)
      ? audio.duration
      : duration;
    const safeTime = Math.min(Math.max(time, 0), trackDuration || 0);

    audio.currentTime = safeTime;
    setCurrentTime(safeTime);
  }

  function skip(seconds: number) {
    seek(currentTime + seconds);
  }

  function playNext() {
    if (!recitations.length) {
      return;
    }

    const nextIndex = currentIndex >= 0
      ? (currentIndex + 1) % recitations.length
      : 0;

    startTrack(recitations[nextIndex], 0, true);
  }

  function playPrevious() {
    if (currentTime > 4) {
      seek(0);
      return;
    }

    if (!recitations.length) {
      return;
    }

    const previousIndex = currentIndex > 0
      ? currentIndex - 1
      : recitations.length - 1;

    startTrack(recitations[previousIndex], 0, true);
  }

  function closePlayer() {
    const audio = audioRef.current;

    audio?.pause();

    if (audio) {
      audio.removeAttribute("src");
      audio.load();
    }

    setCurrentRecitation(null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setSleepTimerEnd(null);
    setSleepTimerRemaining(0);
  }

  function changePlaybackRate(rate: number) {
    const audio = audioRef.current;

    setPlaybackRate(rate);

    if (audio) {
      audio.playbackRate = rate;
    }
  }

  function setSleepTimer(minutes: number | null) {
    if (!minutes) {
      setSleepTimerEnd(null);
      setSleepTimerRemaining(0);
      return;
    }

    const end = Date.now() + minutes * 60_000;
    setSleepTimerEnd(end);
    setSleepTimerRemaining(minutes * 60);
  }

  useEffect(() => {
    if (!sleepTimerEnd) {
      return;
    }

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil((sleepTimerEnd - Date.now()) / 1000),
      );

      setSleepTimerRemaining(remaining);

      if (remaining === 0) {
        audioRef.current?.pause();
        setSleepTimerEnd(null);
      }
    };

    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(timer);
  }, [sleepTimerEnd]);

  useEffect(() => {
    if (!currentRecitation) {
      document.title = defaultTitleRef.current;
      return;
    }

    document.title = isPlaying
      ? `▶ ${currentRecitation.title} · Abubakr Musa Idris`
      : `${currentRecitation.title} · Abubakr Musa Idris`;
  }, [currentRecitation, isPlaying]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !currentRecitation) {
      return;
    }

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentRecitation.title,
      artist: "Abubakr Musa Idris",
      album: "Qur’an Recitations",
    });

    navigator.mediaSession.setActionHandler("play", () => {
      void audioRef.current?.play();
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      audioRef.current?.pause();
    });
    navigator.mediaSession.setActionHandler("seekbackward", (details) => {
      skip(-(details.seekOffset ?? 10));
    });
    navigator.mediaSession.setActionHandler("seekforward", (details) => {
      skip(details.seekOffset ?? 10);
    });
    navigator.mediaSession.setActionHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") {
        seek(details.seekTime);
      }
    });
    navigator.mediaSession.setActionHandler("previoustrack", playPrevious);
    navigator.mediaSession.setActionHandler("nexttrack", playNext);

    return () => {
      for (const action of [
        "play",
        "pause",
        "seekbackward",
        "seekforward",
        "seekto",
        "previoustrack",
        "nexttrack",
      ] as MediaSessionAction[]) {
        navigator.mediaSession.setActionHandler(action, null);
      }
    };
  });

  useEffect(() => {
    if (!("mediaSession" in navigator) || duration <= 0) {
      return;
    }

    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate,
        position: Math.min(currentTime, duration),
      });
    } catch {
      // Some browsers expose Media Session without position-state support.
    }
  }, [currentTime, duration, playbackRate]);

  return (
    <AudioContext.Provider
      value={{
        currentRecitation,
        currentIndex,
        isPlaying,
        currentTime,
        duration,
        playbackRate,
        sleepTimerEnd,
        sleepTimerRemaining,
        playRecitation,
        prepareRecitation,
        togglePlayback,
        seek,
        skip,
        playNext,
        playPrevious,
        closePlayer,
        changePlaybackRate,
        setSleepTimer,
      }}
    >
      {children}

      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const nextDuration = event.currentTarget.duration;
          setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
        }}
        onDurationChange={(event) => {
          const nextDuration = event.currentTarget.duration;
          setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={playNext}
      />
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);

  if (!context) {
    throw new Error("useAudio must be used inside AudioProvider.");
  }

  return context;
}
