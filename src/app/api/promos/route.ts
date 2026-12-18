import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPromoCode, listPromoCodes } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const createPromoSchema = z.object({
  code: z.string().min(3).max(24).regex(/^[A-Za-z0-9_-]+$/),
  type: z.enum(["percent", "fixed", "free_shipping"]),
  value: z.number().int().min(0),
  minOrderCents: z.number().int().min(0).default(0),
  description: z.string().min(2).max(160),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ promos: await listPromoCodes() });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = createPromoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid promo code fields (alphanumeric code 3-24 chars)." },
        { status: 400 }
      );
    }
    const promo = await createPromoCode(parsed.data);
    return NextResponse.json({ promo }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create promo code";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
