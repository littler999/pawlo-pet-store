import { NextRequest, NextResponse } from "next/server";
import { lookupOrder } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber") || "";
  const email = searchParams.get("email") || "";

  if (!orderNumber.trim()) {
    return NextResponse.json({ error: "Please enter an order number." }, { status: 400 });
  }

  const order = await lookupOrder(orderNumber, email);
  if (!order) {
    return NextResponse.json(
      { error: "No matching order found. Check your order number and email." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}
