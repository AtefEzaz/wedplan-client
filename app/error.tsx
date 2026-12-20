"use client";

import { ErrorState } from "@/components/ui/states";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <ErrorState message={error.message || "An unexpected error occurred."} onRetry={reset} />
    </div>
  );
}
