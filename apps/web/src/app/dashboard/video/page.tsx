import React from "react";
import { ModalityHub } from "@/components/dashboard/ModalityHub";

export default function VideoIntelligencePage() {
  return (
    <ModalityHub
      modality="video"
      title="Video Intelligence"
      subtitle="OpenCV stream metadata, uniform keyframe sampling, temporal luminance jump detection, and frontal facial sharpness ratio profiling."
      acceptedFormats="MP4 • MOV"
    />
  );
}
