'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import type { Product } from './types';

export interface ClickedProduct {
  id: string;
  slug: string;
  title: string;
  image: string | null;
  price: number | null;
  clickedAt: string;
}

interface AdminContextValue {
  clicked: ClickedProduct[];
  logClick: (product: Product) => void;
  clearHistory: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);
const STORAGE_KEY = 'harfirika_admin_recent';

export function AdminProvider({ children }: { children: ReactNode }) {
  const [clicked, setClicked] = useState<ClickedProduct[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setClicked(JSON.parse(raw));
    } catch {
      // ignore corrupted history
    }
  }, []);

  const persist = useCallback((next: ClickedProduct[]) => {
    setClicked(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable
    }
  }, []);

  const logClick = useCallback(
    (product: Product) => {
      const entry: ClickedProduct = {
        id: product.id,
        slug: product.slug,
        title: product.title,
        image: product.images?.[0]?.url ?? null,
        price: null,
        clickedAt: new Date().toISOString(),
      };
      persist([entry, ...clicked.filter((c) => c.id !== product.id)].slice(0, 8));
    },
    [clicked, persist]
  );

  const clearHistory = useCallback(() => persist([]), [persist]);

  return (
    <AdminContext.Provider value={{ clicked, logClick, clearHistory }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
