import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Shipping Policy — PAWLO",
  description: "Worldwide tracked shipping times, processing windows, and customs duty coverage for PAWLO orders.",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping Policy"
      updatedAt="December 2026"
      activeHref="/policies/shipping"
    >
      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">1. Order Processing Time</h2>
        <p>
          All in-stock orders are inspected, packed in plastic-free mailers, and dispatched within{" "}
          <strong>1–2 business days</strong> (Monday–Friday, excluding holidays). You will receive a
          tracking number as soon as your parcel leaves our fulfillment hub.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">2. Estimated Transit Times &amp; Rates</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Tracked Worldwide Standard (Free over $55, otherwise $8):</strong> 6–10 business
            days to the US, UK, Canada, EU, and Australia via dedicated tracked air lines.
          </li>
          <li>
            <strong>Priority Express Air ($19):</strong> 3–5 business days via DHL / FedEx Express.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">3. Duties &amp; Customs Taxes</h2>
        <p>
          Orders shipped to the United States, United Kingdom, European Union, Canada, and Australia
          are sent via Delivered Duty Paid (DDP) channels whenever available so you encounter zero
          surprise courier fees at your door.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">4. Tracking Your Parcel</h2>
        <p>
          You can check live fulfillment status anytime on our{" "}
          <a href="/track" className="underline text-ink">
            Track Order
          </a>{" "}
          page using your order number (for example, PW-2026-1001).
        </p>
      </section>
    </PolicyLayout>
  );
}
