'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, AlertTriangle, Sparkles, Clock } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/commerce';
import type { Product } from '@/lib/types';

interface Stats {
  total: number;
  outOfStock: number;
  recent: number;
}

export default function AdminDashboard() {
  const { clicked } = useAdmin();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    (async () => {
      const { data: prods } = await supabase
        .from('products')
        .select('id, slug, title, images, created_at, position')
        .order('position');
      const ps = (prods as unknown as Product[]) ?? [];
      setRecentProducts(ps);
      const { data: vs } = await supabase
        .from('variants')
        .select('product_id, stock_quantity, reserved_quantity');
      const outOfStock = new Set(
        ((vs as { product_id: string; stock_quantity: number; reserved_quantity: number }[]) ?? [])
          .filter((v) => v.stock_quantity - v.reserved_quantity <= 0)
          .map((v) => v.product_id)
      );
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      setStats({
        total: ps.length,
        outOfStock: outOfStock.size,
        recent: ps.filter((p) => new Date((p as unknown as { created_at: string }).created_at).getTime() > weekAgo).length,
      });
    })();
  }, []);

  const clickedWithDetails = clicked.map((c) => {
    const p = recentProducts.find((rp) => rp.id === c.id);
    return { ...c, image: p?.images?.[0]?.url ?? c.image };
  });

  return (
    <div>
      <p className='eyebrow text-ink/50'>Overview</p>
      <h1 className='mt-2 font-display text-3xl'>Dashboard</h1>

      <div className='mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3'>
        <div className='rounded-2xl border border-ink/10 p-6'>
          <Package className='h-4 w-4 text-terracotta' />
          <p className='mt-4 font-display text-3xl'>{stats?.total ?? '—'}</p>
          <p className='mt-1 text-xs uppercase tracking-[0.12em] text-ink/55'>Total Products</p>
        </div>
        <div className='rounded-2xl border border-ink/10 p-6'>
          <AlertTriangle className='h-4 w-4 text-terracotta' />
          <p className='mt-4 font-display text-3xl'>{stats?.outOfStock ?? '—'}</p>
          <p className='mt-1 text-xs uppercase tracking-[0.12em] text-ink/55'>Out of Stock</p>
        </div>
        <div className='rounded-2xl border border-ink/10 p-6'>
          <Sparkles className='h-4 w-4 text-terracotta' />
          <p className='mt-4 font-display text-3xl'>{stats?.recent ?? '—'}</p>
          <p className='mt-1 text-xs uppercase tracking-[0.12em] text-ink/55'>Added This Week</p>
        </div>
      </div>

      <section className='mt-12'>
        <div className='flex items-center justify-between'>
          <h2 className='flex items-center gap-2 font-display text-xl'>
            <Clock className='h-4 w-4 text-terracotta' /> Recently Clicked Products
          </h2>
          {clickedWithDetails.length > 0 && <ClearButton />}
        </div>
        {clickedWithDetails.length === 0 ? (
          <p className='mt-6 rounded-2xl border border-dashed border-ink/15 p-10 text-center text-sm text-ink/50'>
            Products you open from the All Products page will appear here — the last 8, saved on this device.
          </p>
        ) : (
          <ul className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {clickedWithDetails.map((c) => (
              <li key={c.id + c.clickedAt} className='group'>
                <Link href={'/admin/products?open=' + c.slug} className='block'>
                  <div className='aspect-[4/5] overflow-hidden rounded-xl bg-stone-light'>
                    {c.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image} alt={c.title} className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105' />
                    )}
                  </div>
                  <p className='mt-2 font-display text-sm'>{c.title}</p>
                  <p className='text-xs text-ink/50'>{formatClickedTime(c.clickedAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function ClearButton() {
  const { clearHistory } = useAdmin();
  return (
    <button onClick={clearHistory} className='text-xs uppercase tracking-[0.12em] text-ink/45 hover:text-terracotta'>
      Clear history
    </button>
  );
}

function formatClickedTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return mins + ' min ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + ' hr ago';
  const days = Math.floor(hrs / 24);
  return days + ' day' + (days > 1 ? 's' : '') + ' ago';
}