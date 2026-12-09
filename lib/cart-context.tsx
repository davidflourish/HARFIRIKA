'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { supabase } from './supabase';
import { getOrCreateCart, getCartLines, CartLine } from './cart';

interface CartContextValue {
  token: string | null;
  cartId: string | null;
  lines: CartLine[];
  count: number;
  loading: boolean;
  refresh: () => Promise<void>;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_TOKEN_KEY = 'harfirika_cart_token';

function generateToken(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [cartId, setCartId] = useState<string | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLines = useCallback(async (id: string) => {
    try {
      const l = await getCartLines(id);
      setLines(l);
    } catch {
      setLines([]);
    }
  }, []);

  useEffect(() => {
    let aborted = false;
    (async () => {
      let t = localStorage.getItem(CART_TOKEN_KEY);
      if (!t) {
        t = generateToken();
        localStorage.setItem(CART_TOKEN_KEY, t);
      }
      if (aborted) return;
      setToken(t);
      try {
        const id = await getOrCreateCart(t);
        if (aborted) return;
        setCartId(id);
        await loadLines(id);
      } catch {
        // network/db error — keep the UI usable
      } finally {
        if (!aborted) setLoading(false);
      }
    })();
    return () => {
      aborted = true;
    };
  }, [loadLines]);

  const refresh = useCallback(async () => {
    if (cartId) await loadLines(cartId);
  }, [cartId, loadLines]);

  const addItem = useCallback(
    async (variantId: string, quantity = 1) => {
      if (!cartId) return;
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('cart_id', cartId)
        .eq('variant_id', variantId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('cart_items')
          .update({ quantity: Math.min(existing.quantity + quantity, 10) })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('cart_items')
          .insert({ cart_id: cartId, variant_id: variantId, quantity });
      }
      await loadLines(cartId);
    },
    [cartId, loadLines]
  );

  const updateQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      if (!cartId) return;
      if (quantity < 1) {
        await supabase.from('cart_items').delete().eq('id', lineId);
      } else {
        await supabase.from('cart_items').update({ quantity: Math.min(quantity, 10) }).eq('id', lineId);
      }
      await loadLines(cartId);
    },
    [cartId, loadLines]
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      if (!cartId) return;
      await supabase.from('cart_items').delete().eq('id', lineId);
      await loadLines(cartId);
    },
    [cartId, loadLines]
  );

  const count = useMemo(() => lines.reduce((n, l) => n + l.quantity, 0), [lines]);

  const value: CartContextValue = {
    token,
    cartId,
    lines,
    count,
    loading,
    refresh,
    addItem,
    updateQuantity,
    removeItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
