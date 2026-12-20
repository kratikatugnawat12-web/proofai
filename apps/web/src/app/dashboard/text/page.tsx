import React from "react";
import { ModalityHub } from "@/components/dashboard/ModalityHub";

export default function TextIntelligencePage() {
  return (
    <ModalityHub
      modality="text"
      title="Text & Document Intelligence"
      subtitle="Stylometric sentence burstiness, MATTR lexical diversity, PDF revision auditing, citation extraction, and contextual claim verification."
      acceptedFormats="TXT • PDF • DIRECT TEXT"
    />
  );
}
