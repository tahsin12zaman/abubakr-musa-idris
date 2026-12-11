"use client";

import { useEffect, useRef } from "react";

import { useAudio } from "@/components/audio-provider";
import { recitations } from "@/content/recitations";

export function SharedRecitationLoader() {
  const { prepareRecitation } = useAudio();
  const prepareRef = useRef(prepareRecitation);

  useEffect(() => {
    const parameters = new URLSearchParams(window.location.search);
    const trackId = parameters.get("track");

    if (!trackId) {
      return;
    }

    const recitation = recitations.find((item) => item.id === trackId);

    if (!recitation) {
      return;
    }

    const requestedTime = Number(parameters.get("t") ?? 0);
    const startAt = Number.isFinite(requestedTime)
      ? Math.min(Math.max(requestedTime, 0), recitation.duration)
      : 0;

    prepareRef.current(recitation, startAt);

    window.requestAnimationFrame(() => {
      document.getElementById(recitation.id)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }, []);

  return null;
}
