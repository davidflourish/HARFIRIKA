'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Tag, ArrowRight } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { formatNaira, SHIPPING, shippingFor, DeliveryOption, DELIVERY_OPTIONS } from '@/lib/commerce';
import { availableStock } from '@/lib/products';
import { supabase } from '@/lib/supabase';

export default function CartPage() {
  const { lines, loading, updateQuantity, removeItem, token, refresh } = useCart();
  const [discountCode, setDiscountCode] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountMsg, setDiscountMsg] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<DeliveryOption>('standard');

  useEffect(() => {
    if (token) {
      supabase
        .from('carts')
        .select('discount_code')
        .eq('token', token)
        .maybeSingle()
        .then(({ data }) => {
          if (data?.discount_code) {
            setAppliedCode(data.discount_code);
            setDiscountCode(data.discount_code);
          }
        });
    }
  }, [token]);

  const subtotal = lines.reduce(
    (sum, l) => sum + l.variants.price_kobo * l.quantity,
    0
  );

  useEffect(() => {
    if (!appliedCode) {
      setDiscountAmount(0);
      return;
    }
    supabase
      .from('discount_codes')
      .select('type, value, active')
      .eq('code', appliedCode.toUpperCase())
      .maybeSingle()
      .then(({ data }) => {
        if (data?.active) {
          const amt =
            data.type === 'percent'
              ? Math.floor((subtotal * data.value) / 100)
              : Math.min(data.value, subtotal);
          setDiscountAmount(amt);
        } else {
          setDiscountAmount(0);
        }
      });
  }, [appliedCode, subtotal]);

  const shipping = shippingFor(delivery, subtotal);
  const total = subtotal - discountAmount + shipping;

  const applyDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = discountCode.trim().toUpperCase();
    if (!code) return;
    const { data } = await supabase
      .from('discount_codes')
      .select('type, value, active')
      .eq('code', code)
      .maybeSingle();
    if (data?.active) {
      setAppliedCode(code);
      setDiscountMsg('Discount applied.');
      if (token) {
        await supabase.from('carts').update({ discount_code: code }).eq('token', token);
      }
    } else {
      setAppliedCode(null);
      setDiscountMsg('That code is not valid.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-20">
        <p className="text-sm text-ink/50">Loading\u2026</p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 pt-20 text-center">
        <ShoppingBag className="h-12 w-12 text-ink/25" />
        <div>
          <h1 className="font-display text-2xl">Your cart is empty</h1>
          <p className="mt-2 text-sm text-ink/60">Discover garments worth wearing.</p>
        </div>
        <Link
          href="/shop"
          className="bg-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-bone transition-colors hover:bg-ink-soft"
        >
          Browse the Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 md:px-8 md:pt-32">
      <h1 className="font-display text-3xl md:text-4xl">Your Cart</h1>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
        {/* Line items */}
        <div>
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {lines.map((line) => {
              const img = line.variants.products?.images?.[0];
              const avail = availableStock(line.variants);
              return (
                <li key={line.id} className="flex gap-4 py-6">
                  <Link
                    href={`/product/${line.variants.products?.slug ?? ''}`}
                    className="h-28 w-24 flex-shrink-0 overflow-hidden bg-stone-light"
                  >
                    {img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <Link
                      href={`/product/${line.variants.products?.slug ?? ''}`}
                      className="font-display text-base leading-snug hover:text-terracotta"
                    >
                      {line.variants.products?.title}
                    </Link>
                    <p className="mt-1 text-xs text-ink/60">
                      {line.variants.colour_name} \u00B7 {line.variants.size}
                    </p>
                    {avail < 3 && avail > 0 && (
                      <p className="mt-1 text-xs text-terracotta">Only {avail} left</p>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-lg border border-ink/15">
                        <button
                          className="px-2.5 py-2"
                          onClick={() => updateQuantity(line.id, line.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-sm">{line.quantity}</span>
                        <button
                          className="px-2.5 py-2"
                          onClick={() => updateQuantity(line.id, Math.min(line.quantity + 1, avail))}
                          aria-label="Increase quantity"
                          disabled={line.quantity >= avail}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-display text-base">
                        {formatNaira(line.variants.price_kobo * line.quantity)}
                      </span>
                    </div>
                    <button
                      onClick={() => removeItem(line.id)}
                      className="mt-2 self-start text-[0.6875rem] uppercase tracking-[0.12em] text-ink/50 underline-offset-2 hover:text-terracotta hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link
            href="/shop"
            className="mt-6 inline-block text-xs uppercase tracking-[0.14em] text-ink/60 underline-offset-4 hover:text-terracotta hover:underline"
          >
            Continue shopping
          </Link>
        </div>

        {/* Summary */}
        <aside className="h-fit border border-ink/10 bg-bone p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-lg">Order Summary</h2>

          {/* Discount */}
          <form onSubmit={applyDiscount} className="mt-5">
            <label className="eyebrow text-ink/50">Discount Code</label>
            <div className="mt-2 flex gap-2">
              <div className="flex flex-1 items-center gap-2 border border-ink/15 px-3">
                <Tag className="h-3.5 w-3.5 text-ink/40" />
                <input
                  type="text"
                  value={discountCode}
                  onChange={(e) => {
                    setDiscountCode(e.target.value);
                    setDiscountMsg(null);
                  }}
                  placeholder="e.g. WELCOME10"
                  className="w-full bg-transparent py-2.5 text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="border border-ink px-4 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-ink hover:text-bone"
              >
                Apply
              </button>
            </div>
            {discountMsg && (
              <p className={`mt-2 text-xs ${appliedCode ? 'text-terracotta' : 'text-ink/50'}`}>
                {discountMsg}
              </p>
            )}
          </form>

          {/* Delivery */}
          <div className="mt-5">
            <label className="eyebrow text-ink/50">Delivery</label>
            <ul className="mt-2 space-y-2">
              {DELIVERY_OPTIONS.map((opt) => (
                <li key={opt.value}>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                    <input
                      type="radio"
                      name="delivery"
                      value={opt.value}
                      checked={delivery === opt.value}
                      onChange={() => setDelivery(opt.value)}
                      className="mt-0.5 accent-terracotta"
                    />
                    <span>
                      <span className="block text-ink/85">{opt.label}</span>
                      <span className="block text-xs text-ink/55">{opt.detail}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          {/* Totals */}
          <dl className="mt-6 space-y-2 border-t border-ink/10 pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/65">Subtotal</dt>
              <dd>{formatNaira(subtotal)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-terracotta">
                <dt>Discount{appliedCode && ` (${appliedCode})`}</dt>
                <dd>\u2212{formatNaira(discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink/65">Shipping</dt>
              <dd>{shipping === 0 ? 'Free' : formatNaira(shipping)}</dd>
            </div>
            {subtotal >= SHIPPING.freeThresholdKobo && (
              <p className="text-xs text-terracotta">Free shipping unlocked</p>
            )}
            <div className="flex justify-between border-t border-ink/10 pt-3 font-display text-lg">
              <dt>Total</dt>
              <dd>{formatNaira(total)}</dd>
            </div>
          </dl>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-xs uppercase tracking-[0.18em] text-bone transition-colors hover:bg-ink-soft"
          >
            Proceed to Checkout <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
