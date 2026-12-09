'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, X, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/commerce';
import { useAdmin } from '@/lib/admin-context';
import type { Product, Variant } from '@/lib/types';

export default function AllProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [stockMap, setStockMap] = useState<Record<string, { total: number; colours: string[]; price: number }>>({});
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Product | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { logClick } = useAdmin();

  const load = useMemo(() => async () => {
    const [prodsRes, variantsRes] = await Promise.all([
      supabase.from('products').select('*, categories(name)').order('position'),
      supabase.from('variants').select('product_id, stock_quantity, reserved_quantity, colour_name, price_kobo'),
    ]);
    const ps = (prodsRes.data as Product[]) ?? [];
    const map: typeof stockMap = {};
    for (const v of (variantsRes.data as { product_id: string; stock_quantity: number; reserved_quantity: number; colour_name: string; price_kobo: number }[]) ?? []) {
      if (!map[v.product_id]) map[v.product_id] = { total: 0, colours: [], price: v.price_kobo };
      map[v.product_id].total += Math.max(v.stock_quantity - v.reserved_quantity, 0);
      if (!map[v.product_id].colours.includes(v.colour_name)) map[v.product_id].colours.push(v.colour_name);
      if (v.price_kobo < map[v.product_id].price) map[v.product_id].price = v.price_kobo;
    }
    setProducts(ps);
    setStockMap(map);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Deep link ?open=slug opens the drawer and logs the click
  useEffect(() => {
    const slug = searchParams.get('open');
    if (slug && products.length > 0 && !selected) {
      const p = products.find((pp) => pp.slug === slug);
      if (p) openProduct(p);
      router.replace('/admin/products');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, products]);

  const openProduct = (p: Product) => {
    logClick(p);
    setSelected(p);
  };

  return (
    <div>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <p className='eyebrow text-ink/50'>Catalogue</p>
          <h1 className='mt-2 font-display text-3xl'>All Products</h1>
        </div>
        <Link
          href='/admin/products/new'
          className='flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-bone transition-colors hover:bg-ink-soft'
        >
          <Plus className='h-4 w-4' /> Add New Product
        </Link>
      </div>

      {loading ? (
        <div className='flex justify-center py-24'><Loader2 className='h-5 w-5 animate-spin text-ink/40' /></div>
      ) : (
        <div className='mt-8 overflow-hidden rounded-2xl border border-ink/10'>
          <table className='w-full text-sm'>
            <thead className='border-b border-ink/10 bg-stone-light/40'>
              <tr className='text-left'>
                <th className='px-5 py-3.5 font-medium text-ink/60'>Product</th>
                <th className='px-5 py-3.5 font-medium text-ink/60'>Price</th>
                <th className='hidden px-5 py-3.5 font-medium text-ink/60 md:table-cell'>Colours</th>
                <th className='px-5 py-3.5 font-medium text-ink/60'>Stock</th>
                <th className='hidden px-5 py-3.5 font-medium text-ink/60 lg:table-cell'>Status</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-ink/8'>
              {products.map((p) => {
                const s = stockMap[p.id];
                const img = p.images?.[0]?.url;
                return (
                  <tr key={p.id} onClick={() => openProduct(p)} className='cursor-pointer transition-colors hover:bg-stone-light/30'>
                    <td className='px-5 py-4'>
                      <div className='flex items-center gap-3'>
                        <div className='h-12 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-stone-light'>
                          {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt={p.title} className='h-full w-full object-cover' />
                          )}
                        </div>
                        <span className='font-display text-sm'>{p.title}</span>
                      </div>
                    </td>
                    <td className='px-5 py-4 text-ink/75'>{s ? formatNaira(s.price) : '—'}</td>
                    <td className='hidden px-5 py-4 text-xs text-ink/60 md:table-cell'>{s?.colours.join(', ')}</td>
                    <td className='px-5 py-4'>
                      <span className={`rounded-full px-2.5 py-1 text-xs ${!s || s.total === 0 ? 'bg-terracotta/10 text-terracotta' : s.total <= 5 ? 'bg-sand/20 text-ink' : 'bg-ink/5 text-ink/70'}`}>
                        {!s || s.total === 0 ? 'Out of stock' : s.total + ' available'}
                      </span>
                    </td>
                    <td className='hidden px-5 py-4 text-xs capitalize text-ink/55 lg:table-cell'>{p.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selected && <EditDrawer product={selected} onClose={() => setSelected(null)} onSaved={() => { setSelected(null); load(); }} />}
    </div>
  );
}

function EditDrawer({ product, onClose, onSaved }: { product: Product; onClose: () => void; onSaved: () => void }) {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [title, setTitle] = useState(product.title);
  const [shortDescription, setShortDescription] = useState(product.short_description ?? '');
  const [fullDescription, setFullDescription] = useState(product.full_description ?? '');
  const [craft, setCraft] = useState(product.craftsmanship_story ?? '');
  const [materials, setMaterials] = useState(product.material_composition ?? '');
  const [care, setCare] = useState(product.care_instructions ?? '');
  const [shipping, setShipping] = useState((product as unknown as { shipping_returns?: string }).shipping_returns ?? '');
  const [status, setStatus] = useState<string>(product.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ownerKey, setOwnerKey] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('variants').select('*').eq('product_id', product.id).order('position');
      setVariants((data as Variant[]) ?? []);
    })();
  }, [product.id]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerKey) {
      setError('Enter your owner key to save changes.');
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      title, short_description: shortDescription, full_description: fullDescription,
      craftsmanship_story: craft, material_composition: materials, care_instructions: care,
      shipping_returns: shipping, status,
      variants: variants.map((v) => ({
        id: v.id, colour_name: v.colour_name, colour_hex: v.colour_hex,
        size: v.size, price_kobo: Number(v.price_kobo), stock_quantity: v.stock_quantity,
      })),
    };
    const { data, error: rpcError } = await supabase.rpc('admin_update_product', {
      p_key: ownerKey, p_product_id: product.id, p_payload: payload,
    });
    setSaving(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    void data;
    onSaved();
  };

  return (
    <div className='fixed inset-0 z-50' role='dialog' aria-modal='true'>
      <div className='absolute inset-0 bg-ink/40 backdrop-blur-sm' onClick={onClose} />
      <div className='absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto rounded-l-2xl bg-bone p-6 shadow-2xl md:p-8'>
        <div className='flex items-center justify-between'>
          <h2 className='font-display text-xl'>Edit Product</h2>
          <button onClick={onClose} aria-label='Close' className='rounded-full p-1.5 hover:bg-ink/5'><X className='h-5 w-5' /></button>
        </div>
        <form onSubmit={save} className='mt-6 space-y-5'>
          <Field label='Product name'><input value={title} onChange={(e) => setTitle(e.target.value)} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>
          <Field label='Short description'><input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>
          <div className='grid grid-cols-2 gap-4'>
            <Field label='Description'><textarea value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} rows={3} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>
            <Field label='Craftsmanship'><textarea value={craft} onChange={(e) => setCraft(e.target.value)} rows={3} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>
            <Field label='Materials'><textarea value={materials} onChange={(e) => setMaterials(e.target.value)} rows={3} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>
            <Field label='Care'><textarea value={care} onChange={(e) => setCare(e.target.value)} rows={3} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>
          </div>
          <Field label='Shipping &amp; returns'><textarea value={shipping} onChange={(e) => setShipping(e.target.value)} rows={2} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>

          <div>
            <p className='eyebrow text-ink/50'>Variants</p>
            <ul className='mt-3 space-y-2'>
              {variants.map((v) => (
                <li key={v.id} className='flex items-center gap-2 rounded-lg border border-ink/10 p-2.5 text-xs'>
                  <span className='h-5 w-5 flex-shrink-0 rounded-full border border-ink/10' style={{ backgroundColor: v.colour_hex }} />
                  <span className='flex-1'>{v.colour_name} · {v.size}</span>
                  <input type='number' min={0} value={v.stock_quantity} onChange={(e) => setVariants((vs) => vs.map((vv) => vv.id === v.id ? { ...vv, stock_quantity: Number(e.target.value) } : vv))} className='w-16 rounded border border-ink/15 px-2 py-1' aria-label='Stock' />
                  <input type='number' min={0} step={1000} value={v.price_kobo} onChange={(e) => setVariants((vs) => vs.map((vv) => vv.id === v.id ? { ...vv, price_kobo: Number(e.target.value) } : vv))} className='w-24 rounded border border-ink/15 px-2 py-1' aria-label='Price in kobo' />
                </li>
              ))}
            </ul>
          </div>

          <Field label='Status'>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm'>
              {['active', 'draft', 'archived'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>

          <Field label='Owner key to confirm'><input type='password' value={ownerKey} onChange={(e) => setOwnerKey(e.target.value)} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' /></Field>

          {error && <p className='text-sm text-terracotta' role='alert'>{error}</p>}
          <button type='submit' disabled={saving} className='w-full rounded-full bg-ink py-3 text-xs uppercase tracking-[0.18em] text-bone hover:bg-ink-soft disabled:opacity-50'>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className='block'>
      <span className='eyebrow text-ink/50' dangerouslySetInnerHTML={{ __html: label }} />
      <div className='mt-2'>{children}</div>
    </label>
  );
}