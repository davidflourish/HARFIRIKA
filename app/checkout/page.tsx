'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { formatNaira, shippingFor, DeliveryOption, DELIVERY_OPTIONS } from '@/lib/commerce';
import { availableStock } from '@/lib/products';

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT - Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export default function CheckoutPage() {
  const { lines, loading, token, count } = useCart();
  const router = useRouter();
  const [delivery, setDelivery] = useState<DeliveryOption>('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: 'Nigeria',
    postalCode: '',
    discountCode: '',
  });

  const subtotal = lines.reduce(
    (sum, l) => sum + l.variants.price_kobo * l.quantity,
    0
  );
  const shipping = shippingFor(delivery, subtotal);
  const total = subtotal + shipping;

  const update = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError('Your cart session has expired. Please refresh and try again.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartToken: token,
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          addressLine1: form.addressLine1,
          addressLine2: form.addressLine2 || undefined,
          city: form.city,
          state: form.state,
          country: form.country,
          postalCode: form.postalCode || undefined,
          deliveryOption: delivery,
          discountCode: form.discountCode || undefined,
        }),
      });
      const data = await res.json();
      setSubmitting(false);
      if (!res.ok || !data.order) {
        setError(data.error ?? 'We could not place your order. Please try again.');
        return;
      }
      router.push(`/order/${data.order.id}`);
    } catch {
      setSubmitting(false);
      setError('A network error occurred. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-20">
        <Loader2 className="h-5 w-5 animate-spin text-ink/40" />
      </div>
    );
  }

  if (count === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 pt-20 text-center">
        <h1 className="font-display text-2xl">Your cart is empty</h1>
        <p className="text-sm text-ink/60">Add a piece to your cart before checking out.</p>
        <a href="/shop" className="text-xs uppercase tracking-[0.14em] text-terracotta underline-offset-4 hover:underline">
          Browse the collection
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 md:px-8 md:pt-32">
      <a
        href="/cart"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink/55 hover:text-terracotta"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to cart
      </a>
      <h1 className="mt-4 font-display text-3xl md:text-4xl">Checkout</h1>

      <form onSubmit={handleSubmit} className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px]">
        {/* Form fields */}
        <div className="space-y-8">
          {/* Contact */}
          <section>
            <h2 className="eyebrow text-ink/50">Contact Details</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Full name" required value={form.customerName} onChange={(v) => update('customerName', v)} />
              <Field label="Email" type="email" required value={form.customerEmail} onChange={(v) => update('customerEmail', v)} />
              <Field label="Phone number" type="tel" required value={form.customerPhone} onChange={(v) => update('customerPhone', v)} />
            </div>
          </section>

          {/* Delivery address */}
          <section>
            <h2 className="eyebrow text-ink/50">Delivery Address</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Street address" required value={form.addressLine1} onChange={(v) => update('addressLine1', v)} />
              </div>
              <div className="sm:col-span-2">
                <Field label="Apartment, suite, etc. (optional)" value={form.addressLine2} onChange={(v) => update('addressLine2', v)} />
              </div>
              <Field label="City" required value={form.city} onChange={(v) => update('city', v)} />
              <div>
                <label className="eyebrow text-ink/50">State / Region</label>
                <select
                  required
                  value={form.state}
                  onChange={(e) => update('state', e.target.value)}
                  className="mt-2 w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
                >
                  <option value="">Select a state</option>
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <Field label="Country" required value={form.country} onChange={(v) => update('country', v)} />
              <Field label="Postal code (optional)" value={form.postalCode} onChange={(v) => update('postalCode', v)} />
            </div>
          </section>

          {/* Delivery option */}
          <section>
            <h2 className="eyebrow text-ink/50">Delivery Method</h2>
            <ul className="mt-4 space-y-3">
              {DELIVERY_OPTIONS.map((opt) => {
                const cost = shippingFor(opt.value, subtotal);
                return (
                  <li key={opt.value}>
                    <label
                      className={`flex cursor-pointer items-center justify-between border p-4 transition-colors ${
                        delivery === opt.value ? 'border-ink bg-stone-light/40' : 'border-ink/15 hover:border-ink/30'
                      }`}
                    >
                      <span className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="delivery"
                          value={opt.value}
                          checked={delivery === opt.value}
                          onChange={() => setDelivery(opt.value)}
                          className="mt-1 accent-terracotta"
                        />
                        <span>
                          <span className="block text-sm text-ink/85">{opt.label}</span>
                          <span className="block text-xs text-ink/55">{opt.detail}</span>
                        </span>
                      </span>
                      <span className="text-sm">{cost === 0 ? 'Free' : formatNaira(cost)}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Payment notice */}
          <section>
            <h2 className="eyebrow text-ink/50">Payment</h2>
            <div className="mt-4 border border-ink/10 bg-bone p-5">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-terracotta" />
                <p className="text-sm text-ink/75">
                  Secure payment via Paystack (NGN) or Stripe (international). You will be
                  redirected to complete payment after your order is placed.
                </p>
              </div>
              <p className="mt-3 text-xs text-ink/50">
                Payment amounts are verified server-side. Your order will be confirmed once
                payment is received and verified.
              </p>
            </div>
          </section>
        </div>

        {/* Order summary */}
        <aside className="h-fit border border-ink/10 bg-bone p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-lg">Order Summary</h2>
          <ul className="mt-5 space-y-4">
            {lines.map((line) => {
              const img = line.variants.products?.images?.[0];
              return (
                <li key={line.id} className="flex gap-3">
                  <div className="h-16 w-14 flex-shrink-0 overflow-hidden bg-stone-light">
                    {img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="text-xs font-display leading-snug">{line.variants.products?.title}</p>
                    <p className="text-xs text-ink/55">
                      {line.variants.colour_name} \u00B7 {line.variants.size} \u00D7 {line.quantity}
                    </p>
                    <p className="mt-auto text-sm">{formatNaira(line.variants.price_kobo * line.quantity)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-ink/10 pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/65">Subtotal</dt>
              <dd>{formatNaira(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/65">Shipping</dt>
              <dd>{shipping === 0 ? 'Free' : formatNaira(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-3 font-display text-lg">
              <dt>Total</dt>
              <dd>{formatNaira(total)}</dd>
            </div>
          </dl>
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-xs uppercase tracking-[0.18em] text-bone transition-colors hover:bg-ink-soft disabled:opacity-50"
          >
            {submitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Placing Order\u2026</>
            ) : (
              'Place Order'
            )}
          </button>
          {error && (
            <p className="mt-3 text-sm text-terracotta" role="alert">{error}</p>
          )}
          <p className="motto mt-4 text-center text-xs text-ink/50">
            Wear the Legacy. Crafted for Distinction.
          </p>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="eyebrow text-ink/50">
        {label}{required && <span className="text-terracotta"> *</span>}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
      />
    </div>
  );
}
