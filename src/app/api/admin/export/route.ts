import { NextRequest, NextResponse } from "next/server";
import { listOrders, listSubscribers } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/admin-auth";

function csvCell(val: string | number | null | undefined): string {
  const str = String(val ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "orders";

  if (type === "subscribers") {
    const subs = await listSubscribers();
    const lines = [
      ["ID", "Email", "Subscribed At"].join(","),
      ...subs.map((s) => [csvCell(s.id), csvCell(s.email), csvCell(s.createdAt)].join(",")),
    ];
    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="pawlo-subscribers.csv"`,
      },
    });
  }

  const orders = await listOrders();
  const lines = [
    [
      "Order Number",
      "Date",
      "Status",
      "Customer Name",
      "Email",
      "Country",
      "City",
      "Items",
      "Promo Code",
      "Total (USD)",
    ].join(","),
    ...orders.map((o) =>
      [
        csvCell(o.orderNumber),
        csvCell(o.createdAt),
        csvCell(o.status),
        csvCell(o.customerName),
        csvCell(o.customerEmail),
        csvCell(o.shippingAddress.country),
        csvCell(o.shippingAddress.city),
        csvCell(o.items.map((i) => `${i.productName} (${i.variantName}) x${i.quantity}`).join("; ")),
        csvCell(o.promoCode ?? ""),
        csvCell((o.totalCents / 100).toFixed(2)),
      ].join(",")
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pawlo-orders.csv"`,
    },
  });
}
