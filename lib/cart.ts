import { supabase } from './supabase';
import type { Variant } from './types';

export interface CartLine {
  id: string;
  variant_id: string;
  quantity: number;
  variants: Variant & { products: { slug: string; title: string; images: { url: string; alt: string }[] } | null };
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  total: number;
  discountCode: string | null;
  discountValid: boolean;
}

export async function getOrCreateCart(token: string): Promise<string> {
  const { data } = await supabase
    .from('carts')
    .select('id')
    .eq('token', token)
    .maybeSingle();
  if (data) return data.id;
  const { data: created, error } = await supabase
    .from('carts')
    .insert({ token })
    .select('id')
    .single();
  if (error) throw new Error('Unable to start a cart');
  return created.id;
}

export async function getCartLines(cartId: string): Promise<CartLine[]> {
  const { data, error } = await supabase
    .from('cart_items')
    .select(
      'id, variant_id, quantity, variants(id, product_id, sku, colour_name, colour_hex, size, price_kobo, compare_at_price_kobo, weight_grams, stock_quantity, reserved_quantity, position, products(slug, title, images))'
    )
    .eq('cart_id', cartId)
    .order('created_at');
  if (error) throw new Error('Unable to load cart');
  return (data as unknown as CartLine[]) ?? [];
}

export function computeTotals(
  lines: CartLine[],
  discountCode: string | null,
  discount: { type: 'percent' | 'fixed'; value: number } | null
): CartTotals {
  const subtotal = lines.reduce(
    (sum, l) => sum + l.variants.price_kobo * l.quantity,
    0
  );
  let discountAmount = 0;
  if (discount) {
    discountAmount =
      discount.type === 'percent'
        ? Math.floor((subtotal * discount.value) / 100)
        : Math.min(discount.value, subtotal);
  }
  return {
    subtotal,
    discount: discountAmount,
    total: subtotal - discountAmount,
    discountCode,
    discountValid: Boolean(discount),
  };
}
