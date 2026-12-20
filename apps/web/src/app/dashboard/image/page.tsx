import React from "react";
import { ModalityHub } from "@/components/dashboard/ModalityHub";

export default function ImageIntelligencePage() {
  return (
    <ModalityHub
      modality="image"
      title="Image Intelligence"
      subtitle="EXIF container auditing, JPEG Q=90 Error Level Analysis (ELA) heatmaps, 2D-FFT frequency analysis, and Laplacian noise profiling."
      acceptedFormats="JPG • JPEG • PNG • WEBP"
    />
  );
}
