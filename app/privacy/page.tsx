import { Metadata } from 'next';
import { SITE } from '@/lib/commerce';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How HARFIRIKA collects, uses, and protects your personal information.',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 md:px-8 md:pt-32">
      <p className="eyebrow text-ink/50">Legal</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-xs text-ink/50">Last updated: November 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/75">
        <section>
          <h2 className="font-display text-lg text-ink">Information We Collect</h2>
          <p className="mt-2">
            When you place an order, we collect your name, email, phone number, and delivery
            address — the minimum needed to fulfil your order. If you subscribe to our newsletter,
            we collect your email address only.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">How We Use It</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>To process and deliver your orders.</li>
            <li>To send order and shipping notifications.</li>
            <li>To respond to your enquiries.</li>
            <li>To send our newsletter, if you have subscribed.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Payment Security</h2>
          <p className="mt-2">
            Payment is processed securely through Paystack and Stripe. We do not store your card
            details. Payment amounts are verified server-side, and orders are confirmed only after
            verification.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Your Rights</h2>
          <p className="mt-2">
            You may request access to, correction of, or deletion of your personal data at any time
            by contacting us at {SITE.email}.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Contact</h2>
          <p className="mt-2">
            For any privacy-related questions, email {SITE.email}.
          </p>
        </section>
      </div>
    </div>
  );
}
