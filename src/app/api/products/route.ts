import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createProduct, listProducts } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { slugify } from "@/lib/format";

const createProductSchema = z.object({
  name: z.string().min(2).max(120),
  subtitle: z.string().min(2).max(200),
  description: z.string().min(5).max(3000),
  priceCents: z.number().int().positive(),
  compareAtCents: z.number().int().positive().nullable().optional(),
  category: z.string().min(2).max(60),
  imageUrl: z.string().min(1),
  stock: z.number().int().min(0).default(20),
  featured: z.boolean().optional(),
  badge: z.string().max(40).nullable().optional(),
  active: z.boolean().optional(),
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
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const sort = searchParams.get("sort") ?? undefined;
    const includeInactiveParam = searchParams.get("includeInactive") === "true";

    const includeInactive = includeInactiveParam && (await isAdminAuthenticated());
    const products = await listProducts({ category, search, sort, includeInactive });
    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.name) || `item-${Date.now()}`;
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const product = await createProduct({
      name: d.name,
      slug,
      subtitle: d.subtitle,
      description: d.description,
      priceCents: d.priceCents,
      compareAtCents: d.compareAtCents ?? null,
      category: d.category,
      imageUrl: d.imageUrl,
      stock: d.stock,
      featured: d.featured ?? false,
      badge: d.badge ?? null,
      active: d.active ?? true,
      variants: d.variants?.length
        ? d.variants
        : [{ name: "Standard", colorHex: "#201F1D", sku: `KV-${Date.now().toString().slice(-5)}`, stock: d.stock }],
      specs: d.specs?.length
        ? d.specs
        : [{ label: "Warranty", value: "2-Year KOVA Studio Warranty" }],
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
