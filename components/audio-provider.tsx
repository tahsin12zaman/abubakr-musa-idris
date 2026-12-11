"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import type { Recitation } from "@/content/recitations";

type AudioContextValue = {
  currentRecitation: Recitation | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  playRecitation: (recitation: Recitation) => void;
  togglePlayback: () => void;
  seek: (time: number) => void;
  skip: (seconds: number) => void;
  changePlaybackRate: (rate: number) => void;
};

const AudioContext = createContext<AudioContextValue | null>(null);

type AudioProviderProps = {
  children: ReactNode;
};

export function AudioProvider({ children }: AudioProviderProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [currentRecitation, setCurrentRecitation] =
    useState<Recitation | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    function updateCurrentTime() {
      setCurrentTime(audio?.currentTime ?? 0);
    }
function updateDuration() {
  const currentAudio = audioRef.current;

  if (!currentAudio) {
    setDuration(0);
    return;
  }

  setDuration(
    Number.isFinite(currentAudio.duration)
      ? currentAudio.duration
      : 0
  );
}

    function handlePlay() {
      setIsPlaying(true);
    }

    function handlePause() {
      setIsPlaying(false);
    }

    function handleEnded() {
      setIsPlaying(false);
      setCurrentTime(0);
    }

    audio.addEventListener("timeupdate", updateCurrentTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateCurrentTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  function playRecitation(recitation: Recitation) {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    if (currentRecitation?.id === recitation.id) {
      if (audio.paused) {
        void audio.play();
      } else {
        audio.pause();
      }

      return;
    }

    setCurrentRecitation(recitation);
    setCurrentTime(0);
    setDuration(0);

    audio.src = recitation.audio;
    audio.playbackRate = playbackRate;
    audio.load();

    void audio.play();
  }

  function togglePlayback() {
    const audio = audioRef.current;

    if (!audio || !currentRecitation) {
      return;
    }

    if (audio.paused) {
      void audio.play();
    } else {
      audio.pause();
    }
  }

  function seek(time: number) {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(audio.duration)) {
      return;
    }

    audio.currentTime = Math.min(
      Math.max(time, 0),
      audio.duration
    );
  }

  function skip(seconds: number) {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(audio.duration)) {
      return;
    }

    seek(audio.currentTime + seconds);
  }

  function changePlaybackRate(rate: number) {
    const audio = audioRef.current;

    setPlaybackRate(rate);

    if (audio) {
      audio.playbackRate = rate;
    }
  }

  return (
    <AudioContext.Provider
      value={{
        currentRecitation,
        isPlaying,
        currentTime,
        duration,
        playbackRate,
        playRecitation,
        togglePlayback,
        seek,
        skip,
        changePlaybackRate,
      }}
    >
      {children}

      <audio ref={audioRef} preload="metadata" />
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