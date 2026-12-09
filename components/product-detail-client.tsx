'use client';

import { useMemo, useState, useId } from 'react';
import { Minus, Plus, Check, ShoppingBag, Ruler } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { formatNaira } from '@/lib/commerce';
import { availableStock } from '@/lib/products';
import type { Variant } from '@/lib/types';

interface ProductDetailClientProps {
  variants: Variant[];
  productTitle: string;
  productId: string;
}

export function ProductDetailClient({
  variants,
  productTitle,
}: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [selectedColour, setSelectedColour] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colours = useMemo(() => {
    const seen = new Map<string, { name: string; hex: string }>();
    for (const v of variants) {
      if (!seen.has(v.colour_name)) seen.set(v.colour_name, { name: v.colour_name, hex: v.colour_hex });
    }
    return Array.from(seen.values());
  }, [variants]);

  const sizes = useMemo(() => {
    if (!selectedColour) return [];
    const set = new Set<string>();
    for (const v of variants) {
      if (v.colour_name === selectedColour) set.add(v.size);
    }
    return Array.from(set);
  }, [variants, selectedColour]);

  const selectedVariant = useMemo(() => {
    if (!selectedColour || !selectedSize) return null;
    return variants.find((v) => v.colour_name === selectedColour && v.size === selectedSize) ?? null;
  }, [variants, selectedColour, selectedSize]);

  const avail = selectedVariant ? availableStock(selectedVariant) : 0;
  const price = selectedVariant?.price_kobo ?? variants[0]?.price_kobo ?? 0;
  const compareAt = selectedVariant?.compare_at_price_kobo ?? null;

  const handleAdd = async () => {
    if (!selectedVariant) {
      setError('Please select a colour and size.');
      return;
    }
    if (avail < 1) {
      setError('This variant is out of stock.');
      return;
    }
    setError(null);
    setAdding(true);
    try {
      await addItem(selectedVariant.id, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 3000);
    } catch {
      setError('Could not add to cart. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const reactId = useId();

  return (
    <div>
      {/* Colour */}
      <div>
        <p className="eyebrow text-ink/50">
          Colour{selectedColour && <span className="ml-2 normal-case text-ink/80">{selectedColour}</span>}
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {colours.map((c) => (
            <button
              key={c.name}
              onClick={() => {
                setSelectedColour(c.name);
                setSelectedSize(null);
                setError(null);
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
                selectedColour === c.name ? 'border-ink' : 'border-ink/15 hover:border-ink/40'
              }`}
              aria-label={c.name}
              aria-pressed={selectedColour === c.name}
            >
              <span className="h-6 w-6 rounded-full" style={{ backgroundColor: c.hex }} />
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      {selectedColour && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-ink/50">
              Size{selectedSize && <span className="ml-2 normal-case text-ink/80">{selectedSize}</span>}
            </p>
            <a
              href="/size-guide"
              className="flex items-center gap-1.5 text-xs text-ink/50 underline-offset-2 hover:text-terracotta hover:underline"
            >
              <Ruler className="h-3.5 w-3.5" /> Size Guide
            </a>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((size) => {
              const variant = variants.find((v) => v.colour_name === selectedColour && v.size === size)!;
              const inStock = availableStock(variant) > 0;
              return (
                <button
                  key={size}
                  onClick={() => {
                    setSelectedSize(size);
                    setError(null);
                  }}
                  disabled={!inStock}
                  className={`min-w-11 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                    selectedSize === size
                      ? 'border-ink bg-ink text-bone'
                      : inStock
                        ? 'border-ink/20 text-ink/75 hover:border-ink'
                        : 'border-ink/10 text-ink/30 line-through cursor-not-allowed'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price */}
      <div className="mt-6 flex items-baseline gap-3">
        <span className="font-display text-2xl">{formatNaira(price)}</span>
        {compareAt && compareAt > price && (
          <span className="text-sm text-ink/40 line-through">{formatNaira(compareAt)}</span>
        )}
      </div>

      {/* Stock indicator */}
      {selectedVariant && avail > 0 && avail <= 3 && (
        <p className="mt-2 text-xs text-terracotta">Only {avail} remaining</p>
      )}
      {selectedVariant && avail === 0 && (
        <p className="mt-2 text-xs text-ink/50">Out of stock</p>
      )}

      {/* Quantity + Add to cart */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center rounded-lg border border-ink/20">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-3"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm" aria-live="polite">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => Math.min(avail || 10, q + 1))}
            className="px-3 py-3"
            aria-label="Increase quantity"
            disabled={selectedVariant ? quantity >= avail : false}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={handleAdd}
          disabled={adding || !selectedVariant || avail === 0}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-xs uppercase tracking-[0.18em] transition-colors ${
            added
              ? 'bg-terracotta text-bone'
              : 'bg-ink text-bone hover:bg-ink-soft disabled:cursor-not-allowed disabled:bg-ink/30'
          }`}
        >
          {added ? (
            <><Check className="h-4 w-4" /> Added to Cart</>
          ) : adding ? (
            'Adding\u2026'
          ) : !selectedColour ? (
            'Select a Colour'
          ) : !selectedSize ? (
            'Select a Size'
          ) : avail === 0 ? (
            'Out of Stock'
          ) : (
            <><ShoppingBag className="h-4 w-4" /> Add to Cart</>
          )}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-terracotta" role="alert">{error}</p>}
    </div>
  );
}
