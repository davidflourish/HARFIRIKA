import { Metadata } from 'next';
import { SHIPPING } from '@/lib/commerce';
import { formatNaira } from '@/lib/commerce';

export const metadata: Metadata = {
  title: 'Shipping',
  description: 'Delivery options, zones, and timelines for HARFIRIKA orders within Nigeria and internationally.',
};

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 md:px-8 md:pt-32">
      <p className="eyebrow text-ink/50">Delivery</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Shipping</h1>

      <section className="mt-10">
        <h2 className="font-display text-xl">Within Nigeria</h2>
        <div className="mt-4 overflow-x-auto border border-ink/10">
          <table className="w-full text-sm">
            <thead className="bg-stone-light/50">
              <tr className="text-left">
                <th className="px-4 py-3 font-medium text-ink/70">Method</th>
                <th className="px-4 py-3 font-medium text-ink/70">Timeline</th>
                <th className="px-4 py-3 font-medium text-ink/70">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              <tr>
                <td className="px-4 py-3">Standard delivery</td>
                <td className="px-4 py-3 text-ink/70">Lagos 2–3 working days. Nationwide 3–5 working days.</td>
                <td className="px-4 py-3 text-ink/70">{formatNaira(SHIPPING.standard)}</td>
              </tr>
              <tr>
                <td className="px-4 py-3">Express delivery</td>
                <td className="px-4 py-3 text-ink/70">Next working day in Lagos for orders placed before 1pm.</td>
                <td className="px-4 py-3 text-ink/70">{formatNaira(SHIPPING.express)}</td>
              </tr>
              <tr>
                <td className="px-4 py-3">Studio pickup</td>
                <td className="px-4 py-3 text-ink/70">Collect from our Lagos studio.</td>
                <td className="px-4 py-3 text-ink/70">Free</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-ink/65">
          Free standard shipping is unlocked on orders over {formatNaira(SHIPPING.freeThresholdKobo)}.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl">International</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          International shipping is available to select destinations for the African diaspora and
          overseas customers. Delivery times and rates are calculated at checkout based on
          destination. International orders are typically delivered within 7–14 working days via
          tracked courier.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl">Tracking</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          Once your order is dispatched, you will receive an email with a tracking number and the
          carrier details. You can also view tracking information on your order confirmation page.
        </p>
      </section>

      <p className="motto mt-16 text-center text-ink/60">
        Wear the Legacy. Crafted for Distinction.
      </p>
    </div>
  );
}
