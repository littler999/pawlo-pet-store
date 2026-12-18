import { NextRequest, NextResponse } from "next/server";
import { deleteReview } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const ok = await deleteReview(id);
  if (!ok) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
