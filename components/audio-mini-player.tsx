"use client";

import { useAudio } from "@/components/audio-provider";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
}

export function AudioMiniPlayer() {
  const {
    currentRecitation,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    togglePlayback,
    seek,
    skip,
    changePlaybackRate,
  } = useAudio();

  if (!currentRecitation) {
    return null;
  }

  return (
    <aside className="fixed bottom-4 left-4 right-24 z-40 mx-auto max-w-3xl rounded-2xl border border-white/10 bg-neutral-900/95 p-3 text-white shadow-2xl shadow-black/50 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={
            isPlaying
              ? `Pause ${currentRecitation.title}`
              : `Play ${currentRecitation.title}`
          }
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-400 font-semibold text-neutral-950 transition hover:scale-105 hover:bg-emerald-300"
        >
          {isPlaying ? "Ⅱ" : "▶"}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {currentRecitation.title}
              </p>

              <p className="text-xs text-neutral-500">
                {isPlaying ? "Now playing" : "Paused"}
              </p>
            </div>

            <span className="shrink-0 text-xs text-neutral-400">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <input
            type="range"
            min="0"
            max={Math.max(duration, 1)}
            step="0.1"
            value={currentTime}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label={`Seek through ${currentRecitation.title}`}
            className="mt-2 h-1.5 w-full cursor-pointer accent-emerald-400"
          />
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => skip(-10)}
            className="rounded-full border border-white/10 px-3 py-2 text-xs text-neutral-300 transition hover:bg-white/10"
          >
            −10s
          </button>

          <button
            type="button"
            onClick={() => skip(10)}
            className="rounded-full border border-white/10 px-3 py-2 text-xs text-neutral-300 transition hover:bg-white/10"
          >
            +10s
          </button>

          <select
            value={playbackRate}
            onChange={(event) =>
              changePlaybackRate(Number(event.target.value))
            }
            aria-label="Playback speed"
            className="rounded-full border border-white/10 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 outline-none"
          >
            <option value={0.75}>0.75×</option>
            <option value={1}>1×</option>
            <option value={1.25}>1.25×</option>
            <option value={1.5}>1.5×</option>
            <option value={2}>2×</option>
          </select>
        </div>
      </div>
    </aside>
  );
}