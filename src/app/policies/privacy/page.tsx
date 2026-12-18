import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Privacy Policy — PAWLO",
  description: "How PAWLO collects, uses, and safeguards customer information in compliance with GDPR and CCPA.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout title="Privacy Policy" updatedAt="December 2026" activeHref="/policies/privacy">
      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">1. Information We Collect</h2>
        <p>
          When you visit PAWLO or place an order, we collect information necessary to fulfill your
          purchase and provide customer support, including your name, email address, shipping
          address, order history, and currency preferences. Payment card details are processed
          securely through encrypted third-party payment processors and are never stored on our
          servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">2. How We Use Your Information</h2>
        <p>
          We use your information exclusively to process and ship your orders, send order
          confirmations and tracking updates, respond to support requests, prevent fraudulent
          transactions, and—only if you opt in—send occasional PAWLO product launches and pet
          enrichment guides.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">3. Data Sharing &amp; International Transfers</h2>
        <p>
          We never sell your personal data. We share necessary fulfillment information only with
          trusted logistics partners (such as YunExpress, DHL, USPS, and Royal Mail) and payment
          gateways strictly to deliver your parcel and process payments.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">4. Your Rights (GDPR &amp; CCPA)</h2>
        <p>
          Depending on your region, you have the right to request access to, correction of, or
          deletion of your personal data at any time. To exercise these rights or unsubscribe from
          marketing emails, contact{" "}
          <a href="mailto:hello@pawlo.pet" className="underline text-ink">
            hello@pawlo.pet
          </a>
          .
        </p>
      </section>
    </PolicyLayout>
  );
}
