import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Refund & Return Policy — PAWLO",
  description: "PAWLO 30-Day Happy Pet Guarantee, return eligibility, and fast replacement policy.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      title="Refund & Return Policy"
      updatedAt="December 2026"
      activeHref="/policies/refund"
    >
      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">1. 30-Day Happy Pet Guarantee</h2>
        <p>
          You have 30 calendar days from delivery to request a return or exchange. To be eligible
          for a standard return, items must be unused, unwashed, and in their original packaging for
          pet hygiene safety.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">2. Damaged or Defective Items</h2>
        <p>
          If your parcel arrives damaged, defective, or incorrect, email{" "}
          <a href="mailto:hello@pawlo.pet" className="underline text-ink">
            hello@pawlo.pet
          </a>{" "}
          within 14 days of delivery with your order number and a quick photo. We will ship a free
          replacement or issue a full refund immediately—no need to mail back a damaged item.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">3. Refund Processing Time</h2>
        <p>
          Approved refunds are issued back to your original payment method within 3–5 business days.
          Depending on your bank or card issuer, it may take an additional 2–5 business days for the
          credit to post on your statement.
        </p>
      </section>
    </PolicyLayout>
  );
}
