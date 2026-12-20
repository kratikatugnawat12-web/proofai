import React from "react";
import { ModalityHub } from "@/components/dashboard/ModalityHub";

export default function AudioIntelligencePage() {
  return (
    <ModalityHub
      modality="audio"
      title="Audio Intelligence"
      subtitle="Mutagen container telemetry, STFT spectrogram rendering, high-frequency vocoder rolloff detection, and silence-floor analysis."
      acceptedFormats="WAV • MP3"
    />
  );
}
