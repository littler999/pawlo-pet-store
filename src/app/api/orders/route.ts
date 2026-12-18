import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOrder, getStoreMetrics, listOrders } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const createOrderSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  currency: z.enum(["USD", "EUR", "GBP"]).default("USD"),
  shippingMethod: z.enum(["standard", "priority"]).default("standard"),
  promoCode: z.string().max(32).nullable().optional(),
  shippingAddress: z.object({
    line1: z.string().min(3).max(200),
    line2: z.string().max(200).optional(),
    city: z.string().min(2).max(100),
    state: z.string().max(100).default(""),
    postalCode: z.string().min(2).max(30),
    country: z.string().min(2).max(80),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantName: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [orders, metrics] = await Promise.all([listOrders(), getStoreMetrics()]);
    return NextResponse.json({ orders, metrics });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your shipping and order details.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const order = await createOrder(parsed.data);
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to place order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
