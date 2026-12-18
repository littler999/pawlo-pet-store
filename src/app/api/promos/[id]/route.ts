import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { deletePromoCode, togglePromoCode } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const patchSchema = z.object({
  active: z.boolean(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const promo = await togglePromoCode(id, parsed.data.active);
  if (!promo) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ promo });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const ok = await deletePromoCode(id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
