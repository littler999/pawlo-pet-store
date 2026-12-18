"use client";

import React, { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { Review } from "@/lib/types";
import { useStore } from "@/context/StoreContext";

export function ProductReviews({
  productId,
  initialReviews,
}: {
  productId: string;
  initialReviews: Review[];
}) {
  const { showToast } = useStore();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [formOpen, setFormOpen] = useState(false);

  const [authorName, setAuthorName] = useState("");
  const [authorLocation, setAuthorLocation] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const avg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 5;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName,
          authorLocation: authorLocation || "Worldwide",
          rating,
          title,
          body,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit review.");
        setSubmitting(false);
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setAuthorName("");
      setAuthorLocation("");
      setRating(5);
      setTitle("");
      setBody("");
      setFormOpen(false);
      showToast("Thank you — your review is now live.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="pt-14 border-t border-line space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Client Impressions</p>
          <div className="flex items-center gap-4">
            <h2 className="editorial-heading text-3xl text-ink">
              {avg.toFixed(1)} <span className="text-lg text-muted font-sans">/ 5.0</span>
            </h2>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    n <= Math.round(avg) ? "fill-accent text-accent" : "text-line"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted">
              Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFormOpen(!formOpen)}
          className="px-6 py-3 border border-ink text-xs uppercase tracking-[0.16em] text-ink hover:bg-ink hover:text-canvas transition self-start md:self-auto"
        >
          {formOpen ? "Cancel" : "Write a Review"}
        </button>
      </div>

      {/* Write a Review Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface/60 border border-line p-6 sm:p-8 space-y-5 max-w-2xl"
        >
          <h3 className="editorial-heading text-xl text-ink">Share your experience</h3>
          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="space-y-1.5">
            <label className="block text-xs text-muted">Overall Rating</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-1"
                  aria-label={`Rate ${n} stars`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      n <= rating ? "fill-accent text-accent" : "text-line"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-muted mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Clara Lindqvist"
                className="w-full px-3.5 py-2.5 bg-white border border-line text-sm focus:outline-none focus:border-ink"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">City, Country</label>
              <input
                type="text"
                value={authorLocation}
                onChange={(e) => setAuthorLocation(e.target.value)}
                placeholder="Copenhagen, DK"
                className="w-full px-3.5 py-2.5 bg-white border border-line text-sm focus:outline-none focus:border-ink"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-muted mb-1">Review Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Remarkable build quality and finish"
              className="w-full px-3.5 py-2.5 bg-white border border-line text-sm focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs text-muted mb-1">Your Review *</label>
            <textarea
              rows={3}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share thoughts on materials, craftsmanship, and daily use..."
              className="w-full px-3.5 py-2.5 bg-white border border-line text-sm focus:outline-none focus:border-ink"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em] hover:bg-ink/90 disabled:opacity-50"
          >
            {submitting ? "Publishing..." : "Publish Review"}
          </button>
        </form>
      )}

      {/* Review List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.map((rev) => (
          <article key={rev.id} className="bg-white border border-line p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= rev.rating ? "fill-accent text-accent" : "text-line"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-muted">
                {new Date(rev.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>

            <h3 className="text-sm font-medium text-ink">{rev.title}</h3>
            <p className="text-sm text-ink/75 leading-relaxed">{rev.body}</p>

            <div className="pt-2 flex items-center justify-between text-xs text-muted border-t border-line/60">
              <span>
                <strong className="text-ink font-medium">{rev.authorName}</strong> ·{" "}
                {rev.authorLocation}
              </span>
              {rev.verifiedPurchase && (
                <span className="inline-flex items-center gap-1 text-[11px] text-forest">
                  <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                </span>
              )}
            </div>
          </article>
        ))}
        {reviews.length === 0 && (
          <p className="text-sm text-muted">No reviews yet. Be the first to share your thoughts.</p>
        )}
      </div>
    </section>
  );
}
