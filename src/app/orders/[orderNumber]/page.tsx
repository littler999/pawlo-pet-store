import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Package, Truck } from "lucide-react";
import { getOrderByIdOrNumber } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { CurrencyCode } from "@/lib/types";
import { PrintReceiptButton } from "@/components/PrintReceiptButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `Order #${orderNumber} — PAWLO`,
  };
}

const STEPS = [
  { key: "paid", label: "Order Confirmed" },
  { key: "shipped", label: "In Transit (DHL)" },
  { key: "delivered", label: "Delivered" },
];

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderByIdOrNumber(orderNumber);

  if (!order) {
    notFound();
  }

  const currency = (["USD", "EUR", "GBP"].includes(order.currency)
    ? order.currency
    : "USD") as CurrencyCode;

  const activeIdx =
    order.status === "delivered"
      ? 2
      : order.status === "shipped"
      ? 1
      : order.status === "cancelled"
      ? -1
      : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-forest/10 text-forest flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          Order #{order.orderNumber}
        </p>
        <h1 className="editorial-heading text-3xl sm:text-4xl text-ink">
          Thank you, {order.customerName.split(" ")[0]}
        </h1>
        <p className="text-sm text-muted max-w-md mx-auto">
          A confirmation has been logged for{" "}
          <span className="text-ink font-medium">{order.customerEmail}</span>. Your studio objects
          are being prepared for international dispatch.
        </p>
      </div>

      {/* Status Stepper */}
      <div className="bg-surface/60 border border-line p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs uppercase tracking-[0.14em] text-muted">Fulfillment Status</span>
          <span className="px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] bg-white border border-line text-ink font-medium">
            {order.status}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {STEPS.map((step, idx) => {
            const completed = activeIdx >= idx;
            return (
              <div key={step.key} className="space-y-2">
                <div
                  className={`h-1.5 rounded-full ${completed ? "bg-ink" : "bg-line"}`}
                />
                <div className="flex items-center gap-1.5 text-xs">
                  {idx === 0 && <CheckCircle2 className="w-3.5 h-3.5 text-ink" />}
                  {idx === 1 && <Truck className="w-3.5 h-3.5 text-ink" />}
                  {idx === 2 && <Package className="w-3.5 h-3.5 text-ink" />}
                  <span className={completed ? "text-ink font-medium" : "text-muted"}>
                    {step.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Details */}
      <div className="border border-line bg-white divide-y divide-line">
        <div className="p-6 space-y-4">
          <h2 className="text-xs uppercase tracking-[0.16em] text-muted">Items Ordered</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <img
                src={item.imageUrl}
                alt={item.productName}
                className="w-16 h-20 object-cover border border-line bg-surface"
              />
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="text-sm font-medium text-ink hover:underline"
                >
                  {item.productName}
                </Link>
                <p className="text-xs text-muted">
                  {item.variantName} · Qty {item.quantity}
                </p>
              </div>
              <span className="text-sm font-medium text-ink">
                {formatMoney(item.unitPriceCents * item.quantity, currency)}
              </span>
            </div>
          ))}
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="text-xs uppercase tracking-[0.14em] text-muted mb-2">
              Shipping Address
            </h3>
            <p className="text-ink font-medium">{order.customerName}</p>
            <p className="text-muted">{order.shippingAddress.line1}</p>
            {order.shippingAddress.line2 && (
              <p className="text-muted">{order.shippingAddress.line2}</p>
            )}
            <p className="text-muted">
              {order.shippingAddress.city}
              {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ""}{" "}
              {order.shippingAddress.postalCode}
            </p>
            <p className="text-muted">{order.shippingAddress.country}</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-[0.14em] text-muted mb-2">
              Payment Summary
            </h3>
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotalCents, currency)}</span>
            </div>
            {order.discountCents > 0 && (
              <div className="flex justify-between text-forest">
                <span>Promo ({order.promoCode})</span>
                <span>−{formatMoney(order.discountCents, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span>
                {order.shippingCents === 0 ? "Free" : formatMoney(order.shippingCents, currency)}
              </span>
            </div>
            <div className="flex justify-between font-medium text-ink pt-2 border-t border-line">
              <span>Total Paid</span>
              <span>{formatMoney(order.totalCents, currency)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-ink text-canvas text-xs uppercase tracking-[0.16em]"
        >
          Continue Shopping
          <ArrowRight className="w-4 h-4" />
        </Link>
        <PrintReceiptButton />
        <Link
          href="/admin"
          className="inline-flex items-center px-6 py-3.5 border border-line text-ink text-xs uppercase tracking-[0.14em] hover:border-ink transition"
        >
          View in Admin Portal
        </Link>
      </div>
    </div>
  );
}
