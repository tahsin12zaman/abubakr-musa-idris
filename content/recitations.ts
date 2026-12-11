export type Recitation = {
  id: string;
  title: string;
  audio: string;
  duration: number;
  waveform: number[];
  // Set both fields only when the recording is confirmed to contain the
  // complete surah. Partial or unidentified recordings should omit them.
  surahNumber?: number;
  isFullSurah?: boolean;
};

export const recitations: Recitation[] = [
  {
    id: "recitation-1",
    title: "Recitation 1",
    audio: "/audio/voice_note_5763553892829540883.m4a",
    duration: 89.3,
    waveform: [
      0.22, 0.69, 0.7, 0.53, 0.69, 0.92, 0.66, 0.38, 0.22, 0.2, 0.65,
      0.91, 0.96, 1, 0.95, 0.9, 0.83, 0.62, 0.83, 0.87, 0.95, 0.92, 0.95,
      0.88, 0.8, 0.75, 0.62, 0.61, 0.99, 0.9, 0.91, 0.92, 0.89, 0.8, 0.9,
      0.9, 0.88, 0.82, 0.9, 0.82, 0.86, 0.69, 0.92, 0.7, 0.94, 0.96, 0.81,
      0.66, 0.47, 0.72, 0.95, 0.86, 0.93, 0.88, 0.92, 0.89, 0.8, 0.75, 0.9,
      0.81, 0.78, 0.82, 0.61, 0.29,
    ],
  },
  {
    id: "recitation-2",
    title: "Recitation 2",
    audio: "/audio/voice_note_1975279002502195030.m4a",
    duration: 183.86,
    waveform: [
      0.56, 0.73, 0.42, 0.68, 0.39, 0.91, 0.86, 0.95, 0.57, 0.62, 0.58,
      0.57, 0.6, 0.67, 0.35, 0.82, 0.92, 0.88, 0.93, 0.7, 0.39, 0.78, 0.84,
      0.86, 0.43, 0.71, 0.8, 0.55, 0.72, 0.77, 0.86, 0.82, 0.67, 0.67, 0.67,
      0.88, 0.77, 0.62, 0.76, 0.86, 0.73, 0.8, 0.67, 0.76, 0.36, 0.83, 0.78,
      0.61, 0.67, 0.57, 0.67, 0.81, 0.69, 0.61, 0.73, 0.35, 0.97, 0.88, 0.72,
      0.52, 1, 0.82, 0.74, 0.48,
    ],
  },
];
