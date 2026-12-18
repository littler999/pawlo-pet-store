import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createReview, listReviews } from "@/lib/db";

const createReviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().min(2).max(80),
  authorLocation: z.string().max(80).default("Worldwide"),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(120),
  body: z.string().min(8).max(1500),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId") ?? undefined;
  const reviews = await listReviews(productId);
  return NextResponse.json({ reviews });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in your name, title, rating, and review (min 8 chars)." },
        { status: 400 }
      );
    }
    const review = await createReview(parsed.data);
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to submit review";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
