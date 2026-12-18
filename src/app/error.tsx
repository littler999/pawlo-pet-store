"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-5">
      <p className="text-[11px] uppercase tracking-[0.22em] text-accent">Unexpected Issue</p>
      <h1 className="editorial-heading text-3xl sm:text-4xl text-ink">
        Something interrupted this view
      </h1>
      <p className="text-sm text-muted">
        Please try reloading this view. Your shopping bag remains safely saved.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-[0.16em]"
      >
        Try Again
      </button>
    </div>
  );
}
