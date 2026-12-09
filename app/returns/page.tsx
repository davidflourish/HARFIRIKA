import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Returns & Exchanges',
  description: 'HARFIRIKA returns and exchange policy — request a different size or a refund within 14 days of delivery.',
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 md:px-8 md:pt-32">
      <p className="eyebrow text-ink/50">Returns &amp; Exchanges</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Returns Policy</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink/75">
        <section>
          <h2 className="font-display text-lg text-ink">Our Promise</h2>
          <p className="mt-2">
            We accept returns and exchanges within 14 days of delivery, provided the garment is
            unworn, unwashed, and in its original condition with all tags attached.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Exchanges</h2>
          <p className="mt-2">
            To request a different size, submit a return request from your order confirmation page.
            Exchanges are subject to stock availability. If your requested size is unavailable, we
            will issue a full refund instead.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Refunds</h2>
          <p className="mt-2">
            Approved refunds are processed to the original payment method within 5–7 working days
            of our studio receiving the returned garment. Shipping charges are non-refundable except
            in the case of a faulty item.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">How to Start a Return</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Locate your order confirmation email or page.</li>
            <li>Select the item you wish to return or exchange.</li>
            <li>State the reason and, for exchanges, your requested size.</li>
            <li>We will review your request and respond within two working days.</li>
          </ol>
        </section>

        <section>
          <h2 className="font-display text-lg text-ink">Faulty or Incorrect Items</h2>
          <p className="mt-2">
            If you receive a faulty or incorrect item, please contact our studio immediately. We
            will arrange a replacement or full refund at no cost to you.
          </p>
        </section>
      </div>

      <p className="motto mt-16 text-center text-ink/60">
        Wear the Legacy. Crafted for Distinction.
      </p>
    </div>
  );
}
