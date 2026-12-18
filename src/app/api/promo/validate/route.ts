import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { evaluatePromoCode } from "@/lib/db";

const schema = z.object({
  code: z.string().min(1).max(32),
  subtotalCents: z.number().int().min(0),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ valid: false, message: "Invalid promo input." }, { status: 400 });
    }
    const result = await evaluatePromoCode(parsed.data.code, parsed.data.subtotalCents);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ valid: false, message: "Validation failed." }, { status: 500 });
  }
}
