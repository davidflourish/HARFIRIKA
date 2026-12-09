import { Metadata } from 'next';
import { SITE } from '@/lib/commerce';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms and conditions governing your use of the HARFIRIKA website and purchases.',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 md:px-8 md:pt-32">
      <p className="eyebrow text-ink/50">Legal</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Terms of Service</h1>
      <p className="mt-2 text-xs text-ink/50">Last updated: November 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/75">
        <section>
          <h2 className="font-display text-lg text-ink">Orders</h2>
          <p className="mt-2">
            All orders are subject to availability and acceptance. We reserve the right to decline
            or cancel an order. Prices are listed in Nigerian Naira (NGN) and are confirmed at the
            point of checkout.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Payment</h2>
          <p className="mt-2">
            Payment is processed at checkout via Paystack or Stripe. Your order is confirmed only
            after payment has been verified. We do not store card details.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Intellectual Property</h2>
          <p className="mt-2">
            All content on this site — including text, imagery, logos, and designs — is the property
            of HARFIRIKA and may not be reproduced without written permission.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Returns</h2>
          <p className="mt-2">
            Returns and exchanges are governed by our Returns Policy. Please refer to the Returns
            page for full details.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Liability</h2>
          <p className="mt-2">
            HARFIRIKA is not liable for indirect or consequential losses arising from the use of
            our products. Our liability is limited to the value of the goods purchased.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Contact</h2>
          <p className="mt-2">
            For any questions about these terms, email {SITE.email}.
          </p>
        </section>
      </div>
    </div>
  );
}
