"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07090D] px-4 text-center">
      <div className="surface-panel max-w-md rounded-xl p-7">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-400" />
        <h2 className="mt-3 text-lg font-semibold text-white">
          Interface Rendering Error
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#98A2B3]">
          {error.message || "An unexpected client error occurred while rendering this view."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Retry View
        </button>
      </div>
    </div>
  );
}
