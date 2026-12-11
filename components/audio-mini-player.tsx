"use client";

import { AudioWaveform } from "@/components/audio-waveform";
import { useAudio } from "@/components/audio-provider";
import { recitations } from "@/content/recitations";
import { formatTime } from "@/lib/format-time";

export function AudioMiniPlayer() {
  const {
    currentRecitation,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    sleepTimerEnd,
    sleepTimerRemaining,
    togglePlayback,
    seek,
    playNext,
    playPrevious,
    closePlayer,
    changePlaybackRate,
    setSleepTimer,
  } = useAudio();

  if (!currentRecitation) {
    return null;
  }

  return (
    <aside
      aria-label="Now playing"
      className="fixed bottom-4 left-3 right-20 z-40 mx-auto max-w-4xl overflow-hidden rounded-[1.75rem] border border-white/10 bg-neutral-900/95 text-white shadow-2xl shadow-black/60 backdrop-blur-2xl sm:left-5 sm:right-24"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />

      <div className="grid items-center gap-3 p-3 sm:grid-cols-[auto_auto_minmax(0,1fr)_auto] sm:p-4">
        <div className="flex items-center justify-between gap-3 sm:contents">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={playPrevious}
              aria-label="Previous recitation"
              className="flex h-9 w-9 items-center justify-center rounded-full text-sm text-neutral-400 transition hover:bg-white/10 hover:text-white"
            >
              ◀
            </button>

            <button
              type="button"
              onClick={togglePlayback}
              aria-label={
                isPlaying
                  ? `Pause ${currentRecitation.title}`
                  : `Play ${currentRecitation.title}`
              }
              className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/15 transition hover:scale-105 hover:bg-emerald-300"
            >
              {isPlaying ? (
                <span className="flex gap-1" aria-hidden="true">
                  <span className="h-4 w-1.5 rounded-full bg-current" />
                  <span className="h-4 w-1.5 rounded-full bg-current" />
                </span>
              ) : (
                <span className="ml-0.5" aria-hidden="true">▶</span>
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Next recitation"
              className="flex h-9 w-9 items-center justify-center rounded-full text-sm text-neutral-400 transition hover:bg-white/10 hover:text-white"
            >
              ▶
            </button>
          </div>

          <button
            type="button"
            onClick={closePlayer}
            aria-label="Close audio player"
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-neutral-500 transition hover:bg-white/10 hover:text-white sm:hidden"
          >
            ×
          </button>
        </div>

        <div className="min-w-0">
          <div className="mb-1 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {currentRecitation.title}
              </p>
              <p className="text-[11px] text-neutral-500">
                {currentIndex + 1} of {recitations.length}
                {sleepTimerEnd
                  ? ` · Sleep in ${formatTime(sleepTimerRemaining)}`
                  : ""}
              </p>
            </div>

            <span className="shrink-0 font-mono text-[10px] text-neutral-500">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <AudioWaveform
            peaks={currentRecitation.waveform}
            currentTime={currentTime}
            duration={duration || currentRecitation.duration}
            isPlaying={isPlaying}
            onSeek={seek}
            label={`Seek through ${currentRecitation.title}`}
            compact
          />

          <div className="mt-2 flex items-center justify-end gap-2 sm:hidden">
            <select
              value={playbackRate}
              onChange={(event) =>
                changePlaybackRate(Number(event.target.value))
              }
              aria-label="Playback speed"
              className="rounded-full border border-white/10 bg-neutral-950 px-2.5 py-1.5 text-[11px] text-neutral-300 outline-none"
            >
              <option value={0.75}>0.75×</option>
              <option value={1}>1×</option>
              <option value={1.25}>1.25×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>

            <select
              value={sleepTimerEnd ? "active" : ""}
              onChange={(event) => {
                const value = event.target.value;

                if (value === "" || value === "active") {
                  return;
                }

                setSleepTimer(value === "0" ? null : Number(value));
              }}
              aria-label="Sleep timer"
              className="rounded-full border border-white/10 bg-neutral-950 px-2.5 py-1.5 text-[11px] text-neutral-300 outline-none"
            >
              <option value="">Sleep</option>
              {sleepTimerEnd && (
                <option value="active">
                  {formatTime(sleepTimerRemaining)} left
                </option>
              )}
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
              {sleepTimerEnd && <option value={0}>Cancel</option>}
            </select>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <select
            value={playbackRate}
            onChange={(event) =>
              changePlaybackRate(Number(event.target.value))
            }
            aria-label="Playback speed"
            className="rounded-full border border-white/10 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 outline-none focus:border-emerald-400/50"
          >
            <option value={0.75}>0.75×</option>
            <option value={1}>1×</option>
            <option value={1.25}>1.25×</option>
            <option value={1.5}>1.5×</option>
            <option value={2}>2×</option>
          </select>

          <select
            value={sleepTimerEnd ? "active" : ""}
            onChange={(event) => {
              const value = event.target.value;

              if (value === "" || value === "active") {
                return;
              }

              setSleepTimer(value === "0" ? null : Number(value));
            }}
            aria-label="Sleep timer"
            className="rounded-full border border-white/10 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 outline-none focus:border-emerald-400/50"
          >
            <option value="">Sleep</option>
            {sleepTimerEnd && (
              <option value="active">
                {formatTime(sleepTimerRemaining)} left
              </option>
            )}
            <option value={15}>15 min</option>
            <option value={30}>30 min</option>
            <option value={45}>45 min</option>
            <option value={60}>60 min</option>
            {sleepTimerEnd && <option value={0}>Cancel timer</option>}
          </select>

          <button
            type="button"
            onClick={closePlayer}
            aria-label="Close audio player"
            className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-neutral-500 transition hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>
      </div>
    </aside>
  );
}
