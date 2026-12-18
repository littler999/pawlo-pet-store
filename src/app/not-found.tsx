import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-6">
      <p className="text-[11px] uppercase tracking-[0.22em] text-accent">Error 404</p>
      <h1 className="editorial-heading text-4xl sm:text-5xl text-ink">
        This page could not be found
      </h1>
      <p className="text-sm text-muted leading-relaxed">
        The object or editorial page you were looking for may have moved or been archived from the current edition.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-[0.16em]"
        >
          Browse Collection
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/"
          className="px-6 py-3.5 border border-line text-ink text-xs uppercase tracking-[0.14em] hover:border-ink transition"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
