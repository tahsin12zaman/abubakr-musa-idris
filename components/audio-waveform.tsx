"use client";

type AudioWaveformProps = {
  peaks: number[];
  currentTime: number;
  duration: number;
  disabled?: boolean;
  isPlaying?: boolean;
  onSeek: (time: number) => void;
  label: string;
  compact?: boolean;
};

export function AudioWaveform({
  peaks,
  currentTime,
  duration,
  disabled = false,
  isPlaying = false,
  onSeek,
  label,
  compact = false,
}: AudioWaveformProps) {
  const progress = duration > 0 ? currentTime / duration : 0;

  function handleSeek(event: React.MouseEvent<HTMLButtonElement>) {
    if (disabled || duration <= 0) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;
    onSeek(Math.min(Math.max(ratio, 0), 1) * duration);
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleSeek}
      aria-label={label}
      className={`group flex w-full items-center gap-[2px] overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 disabled:cursor-default ${
        compact ? "h-8" : "h-16"
      }`}
    >
      {peaks.map((peak, index) => {
        const filled = (index + 0.5) / peaks.length <= progress;

        return (
          <span
            key={index}
            className={`min-w-0 flex-1 rounded-full transition-colors duration-200 ${
              filled
                ? "bg-emerald-400"
                : "bg-white/15 group-hover:bg-white/25"
            } ${isPlaying && filled ? "audio-wave-active" : ""}`}
            style={{
              height: `${Math.max(18, peak * 100)}%`,
              animationDelay: `${(index % 8) * 45}ms`,
            }}
          />
        );
      })}
    </button>
  );
}
