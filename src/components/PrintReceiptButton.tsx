"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 px-6 py-3.5 border border-line text-ink text-xs uppercase tracking-[0.14em] hover:border-ink transition"
    >
      <Printer className="w-3.5 h-3.5" />
      Print / Save PDF Invoice
    </button>
  );
}
