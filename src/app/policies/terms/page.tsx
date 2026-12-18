import type { Metadata } from "next";
import { PolicyLayout } from "@/components/PolicyLayout";

export const metadata: Metadata = {
  title: "Terms of Service — PAWLO",
  description: "Terms governing your use of the PAWLO online store and pet enrichment products.",
};

export default function TermsPage() {
  return (
    <PolicyLayout title="Terms of Service" updatedAt="December 2026" activeHref="/policies/terms">
      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">1. General Conditions</h2>
        <p>
          By accessing pawlo.pet or purchasing from PAWLO, you agree to these Terms of Service. All
          product descriptions, pricing, and availability are subject to change without prior
          notice. We reserve the right to refuse or cancel orders suspected of fraud or pricing
          errors.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">2. Pet Play Safety Notice</h2>
        <p>
          PAWLO toys are crafted from non-toxic, BPA-free, pet-safe materials and designed for
          mental enrichment and interactive play. However, no pet toy is indestructible. Always
          supervise your pet during play and discontinue use if any part becomes damaged or loose.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">3. Pricing &amp; Currencies</h2>
        <p>
          Prices may be displayed in USD, EUR, or GBP for browsing convenience. Final billing
          currency and applicable taxes or shipping charges are clearly itemized before you complete
          checkout.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="editorial-heading text-2xl text-ink">4. Contact</h2>
        <p>
          Questions regarding these Terms of Service may be sent to{" "}
          <a href="mailto:hello@pawlo.pet" className="underline text-ink">
            hello@pawlo.pet
          </a>
          .
        </p>
      </section>
    </PolicyLayout>
  );
}
