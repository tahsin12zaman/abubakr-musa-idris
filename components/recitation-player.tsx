"use client";

import Link from "next/link";
import { CSSProperties, useState } from "react";

import { AudioWaveform } from "@/components/audio-waveform";
import { useAudio } from "@/components/audio-provider";
import type { Recitation } from "@/content/recitations";
import { formatTime } from "@/lib/format-time";

type RecitationPlayerProps = {
  recitation: Recitation;
  detailed?: boolean;
};

export function RecitationPlayer({
  recitation,
  detailed = false,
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
  const [shareStatus, setShareStatus] = useState("");

  const isCurrent = currentRecitation?.id === recitation.id;
  const displayedTime = isCurrent ? currentTime : 0;
  const displayedDuration = isCurrent && duration > 0
    ? duration
    : recitation.duration;

  function handleWaveformSeek(time: number) {
    if (isCurrent) {
      seek(time);
    } else {
      playRecitation(recitation, time);
    }
  }

  async function shareRecitation() {
    const timestamp = isCurrent ? Math.floor(currentTime) : 0;
    const url = new URL("/recitations", window.location.origin);
    url.searchParams.set("track", recitation.id);

    if (timestamp > 0) {
      url.searchParams.set("t", String(timestamp));
    }

    const shareData = {
      title: recitation.title,
      text: `Listen to ${recitation.title} by Abubakr Musa Idris.`,
      url: url.toString(),
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareStatus("Shared");
      } else {
        await navigator.clipboard.writeText(shareData.url);
        setShareStatus(timestamp > 0 ? "Timestamp copied" : "Link copied");
      }
    } catch {
      return;
    }

    window.setTimeout(() => setShareStatus(""), 1800);
  }

  return (
    <article
      id={recitation.id}
      data-reveal
      style={{ viewTransitionName: `recitation-${recitation.id}` } as CSSProperties}
      className="motion-card group rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] p-6 shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-400/25"
    >
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => playRecitation(recitation)}
          aria-label={
            isCurrent && isPlaying
              ? `Pause ${recitation.title}`
              : `Play ${recitation.title}`
          }
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-neutral-950 shadow-lg shadow-emerald-500/15 transition hover:scale-105 hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
        >
          {isCurrent && isPlaying ? (
            <span className="flex gap-1" aria-hidden="true">
              <span className="h-5 w-1.5 rounded-full bg-current" />
              <span className="h-5 w-1.5 rounded-full bg-current" />
            </span>
          ) : (
            <span className="ml-1 text-xl" aria-hidden="true">▶</span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold">
            {recitation.title}
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            {isCurrent
              ? isPlaying
                ? "Now playing"
                : "Ready to continue"
              : formatTime(recitation.duration)}
          </p>
        </div>

        {isCurrent && (
          <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/15">
            {isPlaying ? "Playing" : "Paused"}
          </span>
        )}
      </div>

      <div className="mt-6">
        <AudioWaveform
          peaks={recitation.waveform}
          currentTime={displayedTime}
          duration={displayedDuration}
          isPlaying={isCurrent && isPlaying}
          onSeek={handleWaveformSeek}
          label={`Seek through ${recitation.title}`}
        />

        <div className="mt-2 flex justify-between font-mono text-[11px] text-neutral-500">
          <span>{formatTime(displayedTime)}</span>
          <span>{formatTime(displayedDuration)}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!isCurrent}
            onClick={() => skip(-10)}
            className="rounded-full border border-white/10 px-3 py-2 text-xs text-neutral-300 transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
          >
            −10s
          </button>

          <button
            type="button"
            disabled={!isCurrent}
            onClick={() => skip(10)}
            className="rounded-full border border-white/10 px-3 py-2 text-xs text-neutral-300 transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
          >
            +10s
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={shareRecitation}
            className="min-w-20 rounded-full border border-white/10 px-3 py-2 text-xs text-neutral-300 transition hover:border-white/20 hover:bg-white/10"
          >
            {shareStatus || "Share"}
          </button>

          <select
            value={playbackRate}
            disabled={!isCurrent}
            onChange={(event) =>
              changePlaybackRate(Number(event.target.value))
            }
            aria-label="Playback speed"
            className="rounded-full border border-white/10 bg-neutral-900 px-3 py-2 text-xs text-neutral-300 outline-none transition focus:border-emerald-400/50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <option value={0.75}>0.75×</option>
            <option value={1}>1×</option>
            <option value={1.25}>1.25×</option>
            <option value={1.5}>1.5×</option>
            <option value={2}>2×</option>
          </select>
        </div>
      </div>

      {!detailed && (
        <Link
          href={`/recitations/${recitation.id}`}
          className="animated-link mt-5 inline-flex text-sm font-medium text-emerald-300 hover:text-emerald-200"
        >
          Open details
          <span className="ml-1" aria-hidden="true">↗</span>
        </Link>
      )}
    </article>
  );
}
