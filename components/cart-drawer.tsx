'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { formatNaira } from '@/lib/commerce';
import { availableStock } from '@/lib/products';

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, loading, updateQuantity, removeItem } = useCart();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = lines.reduce(
    (sum, l) => sum + l.variants.price_kobo * l.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col rounded-l-2xl bg-bone shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <span className="text-sm uppercase tracking-[0.18em]">Your Cart</span>
          <button onClick={onClose} aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-ink/50">Loading\u2026</p>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag className="h-10 w-10 text-ink/30" />
            <p className="text-sm text-ink/60">Your cart is empty.</p>
            <Link
              href="/shop"
              onClick={onClose}
              className="text-sm uppercase tracking-[0.16em] text-terracotta underline-offset-4 hover:underline"
            >
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="flex flex-col gap-5">
                {lines.map((line) => {
                  const img = line.variants.products?.images?.[0];
                  const avail = availableStock(line.variants);
                  return (
                    <li key={line.id} className="flex gap-4">
                      <div className="h-24 w-20 flex-shrink-0 overflow-hidden bg-stone-light">
                        {img && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={img.url}
                            alt={img.alt}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col">
                        <p className="font-display text-sm leading-snug">
                          {line.variants.products?.title}
                        </p>
                        <p className="mt-0.5 text-xs text-ink/60">
                          {line.variants.colour_name} \u00B7 {line.variants.size}
                        </p>
                        {avail < 3 && avail > 0 && (
                          <p className="mt-0.5 text-xs text-terracotta">
                            Only {avail} left
                          </p>
                        )}
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center border border-ink/15">
                            <button
                              className="px-2 py-1"
                              onClick={() => updateQuantity(line.id, line.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-7 text-center text-xs">{line.quantity}</span>
                            <button
                              className="px-2 py-1"
                              onClick={() => updateQuantity(line.id, line.quantity + 1)}
                              aria-label="Increase quantity"
                              disabled={line.quantity >= avail}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm">{formatNaira(line.variants.price_kobo * line.quantity)}</span>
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
            </div>
            <div className="border-t border-ink/10 px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="uppercase tracking-[0.14em] text-ink/70">Subtotal</span>
                <span className="font-display text-base">{formatNaira(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-ink/50">Shipping calculated at checkout.</p>
              <Link
                href="/cart"
                onClick={onClose}
                className="mt-4 block w-full bg-ink py-3 text-center text-xs uppercase tracking-[0.18em] text-bone transition-colors hover:bg-ink-soft"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="mt-2 block w-full border border-ink py-3 text-center text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-bone"
              >
                Checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
