import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { deleteProduct, getProductByIdOrSlug, updateProduct } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const updateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  subtitle: z.string().min(2).max(200).optional(),
  description: z.string().min(5).max(3000).optional(),
  priceCents: z.number().int().positive().optional(),
  compareAtCents: z.number().int().positive().nullable().optional(),
  category: z.string().min(2).max(60).optional(),
  imageUrl: z.string().min(1).optional(),
  gallery: z.array(z.string().min(1)).optional(),
  variants: z
    .array(
      z.object({
        name: z.string().min(1),
        colorHex: z.string().min(4),
        sku: z.string().min(1),
        stock: z.number().int().min(0),
      })
    )
    .optional(),
  specs: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      })
    )
    .optional(),
  stock: z.number().int().min(0).optional(),
  featured: z.boolean().optional(),
  badge: z.string().max(40).nullable().optional(),
  active: z.boolean().optional(),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await getProductByIdOrSlug(id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
