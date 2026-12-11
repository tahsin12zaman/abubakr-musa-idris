"use client";

import type { Recitation } from "@/content/recitations";
import { useAudio } from "@/components/audio-provider";

type RecitationPlayerProps = {
  recitation: Recitation;
};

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

export function RecitationPlayer({
  recitation,
}: RecitationPlayerProps) {
  const {
    currentRecitation,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    playRecitation,
    seek,
    skip,
    changePlaybackRate,
  } = useAudio();

  const isCurrent = currentRecitation?.id === recitation.id;
  const displayedTime = isCurrent ? currentTime : 0;
  const displayedDuration = isCurrent ? duration : 0;

  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-emerald-400/20 hover:bg-white/[0.07]">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => playRecitation(recitation)}
          aria-label={
            isCurrent && isPlaying
              ? `Pause ${recitation.title}`
              : `Play ${recitation.title}`
          }
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-xl font-semibold text-neutral-950 transition hover:scale-105 hover:bg-emerald-300"
        >
          {isCurrent && isPlaying ? "Ⅱ" : "▶"}
        </button>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold">
            {recitation.title}
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            Qur’an recitation
          </p>
        </div>

        {isCurrent && (
          <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
            {isPlaying ? "Playing" : "Paused"}
          </span>
        )}
      </div>

      <div className="mt-6">
        <input
          type="range"
          min="0"
          max={Math.max(displayedDuration, 1)}
          step="0.1"
          value={displayedTime}
          disabled={!isCurrent}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label={`Seek through ${recitation.title}`}
          className="h-1.5 w-full cursor-pointer accent-emerald-400 disabled:cursor-default disabled:opacity-40"
        />

        <div className="mt-2 flex justify-between text-xs text-neutral-500">
          <span>{formatTime(displayedTime)}</span>
          <span>{formatTime(displayedDuration)}</span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!isCurrent}
            onClick={() => skip(-10)}
            className="rounded-full border border-white/10 px-3 py-2 text-xs text-neutral-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            −10s
          </button>

          <button
            type="button"
            disabled={!isCurrent}
            onClick={() => skip(10)}
            className="rounded-full border border-white/10 px-3 py-2 text-xs text-neutral-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            +10s
          </button>
        </div>

        <select
          value={playbackRate}
          disabled={!isCurrent}
          onChange={(event) =>
            changePlaybackRate(Number(event.target.value))
          }
          aria-label="Playback speed"
          className="rounded-full border border-white/10 bg-neutral-900 px-3 py-2 text-xs text-neutral-300 outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <option value={0.75}>0.75×</option>
          <option value={1}>1×</option>
          <option value={1.25}>1.25×</option>
          <option value={1.5}>1.5×</option>
          <option value={2}>2×</option>
        </select>
      </div>
    </article>
  );
}