'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, X, Plus, ChevronDown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/commerce';

interface ColourRow { name: string; hex: string; }
interface ImageRow { url: string; alt: string; }

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'One Size'];

export default function AddProductPage() {
  const router = useRouter();
  const [images, setImages] = useState<ImageRow[]>([]);
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [priceNaira, setPriceNaira] = useState('');
  const [stock, setStock] = useState('');
  const [colours, setColours] = useState<ColourRow[]>([{ name: '', hex: '#141210' }]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [fullDescription, setFullDescription] = useState('');
  const [craft, setCraft] = useState('');
  const [materials, setMaterials] = useState('');
  const [care, setCare] = useState('');
  const [shipping, setShipping] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [status, setStatus] = useState('active');
  const [ownerKey, setOwnerKey] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('categories').select('id, name').order('position');
      const cs = (data as { id: string; name: string }[]) ?? [];
      setCategories(cs);
      if (cs.length > 0) setCategoryId(cs[0].id);
    })();
  }, []);

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).slice(0, 6).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result);
        setImages((imgs) => (imgs.length < 6 ? [...imgs, { url, alt: file.name }] : imgs));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx: number) => setImages((imgs) => imgs.filter((_, i) => i !== idx));

  const validColours = colours.filter((c) => c.name.trim());
  const variantCount = validColours.length * selectedSizes.length;

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) return setError('Product name is required.');
    if (!priceNaira || Number(priceNaira) <= 0) return setError('Enter a valid price.');
    if (selectedSizes.length === 0) return setError('Select at least one size.');
    if (validColours.length === 0) return setError('Add at least one colour with a name.');
    if (!ownerKey) return setError('Enter your owner key to publish.');

    setPublishing(true);
    const payload = {
      title: title.trim(),
      short_description: shortDescription.trim(),
      full_description: fullDescription.trim(),
      craftsmanship_story: craft.trim(),
      material_composition: materials.trim(),
      care_instructions: care.trim(),
      shipping_returns: shipping.trim(),
      category_id: categoryId,
      status,
      featured: isFeatured,
      is_new_arrival: isNew,
      images: images.map((im, i) => ({ url: im.url, alt: im.alt || title.trim() + ' — photograph ' + (i + 1) })),
      variants: validColours.flatMap((c) =>
        selectedSizes.map((size) => ({
          colour_name: c.name.trim(),
          colour_hex: c.hex,
          size,
          price_kobo: Math.round(Number(priceNaira) * 100),
          stock_quantity: Number(stock) || 0,
        }))
      ),
    };
    const { error: rpcError } = await supabase.rpc('admin_create_product', {
      p_key: ownerKey,
      p_payload: payload,
    });
    setPublishing(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    router.push('/admin/products');
  };

  const inputCls = 'w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none';

  return (
    <div className='max-w-3xl pb-24'>
      <p className='eyebrow text-ink/50'>New Piece</p>
      <h1 className='mt-2 font-display text-3xl'>Add New Product</h1>

      <form onSubmit={publish} className='mt-8 space-y-10'>
        {/* Image uploader */}
        <section>
          <p className='eyebrow text-ink/50'>Photography</p>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
            onClick={() => fileInput.current?.click()}
            className={`mt-3 cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${dragOver ? 'border-terracotta bg-terracotta/5' : 'border-ink/15 hover:border-ink/30'}`}
            role='button'
            tabIndex={0}
            aria-label='Upload product images'
          >
            <Upload className='mx-auto h-6 w-6 text-ink/35' />
            <p className='mt-3 text-sm text-ink/65'>Drag and drop images here, or click to browse</p>
            <p className='mt-1 text-xs text-ink/40'>Up to 6 images · JPG or PNG</p>
            <input ref={fileInput} type='file' accept='image/*' multiple className='hidden' onChange={(e) => addFiles(e.target.files)} />
          </div>
          {images.length > 0 && (
            <div className='mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6'>
              {images.map((im, i) => (
                <div key={i} className='relative aspect-square overflow-hidden rounded-lg bg-stone-light'>
                  <img src={im.url} alt={im.alt} className='h-full w-full object-cover' />
                  <button type='button' onClick={() => removeImage(i)} className='absolute right-1 top-1 rounded-full bg-ink/70 p-1 text-bone hover:bg-ink' aria-label={'Remove image ' + (i + 1)}>
                    <X className='h-3 w-3' />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Basics */}
        <section className='space-y-5'>
          <div>
            <label className='eyebrow text-ink/50' htmlFor='p-name'>Product Name *</label>
            <input id='p-name' value={title} onChange={(e) => setTitle(e.target.value)} placeholder='e.g. The Adun Senator Suite' className={'mt-2 ' + inputCls} />
          </div>
          <div>
            <label className='eyebrow text-ink/50' htmlFor='p-short'>Short Description</label>
            <input id='p-short' value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder='One quiet line for the product card' className={'mt-2 ' + inputCls} />
          </div>
          <div>
            <label className='eyebrow text-ink/50' htmlFor='p-cat'>Category</label>
            <select id='p-cat' value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={'mt-2 ' + inputCls}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
            <div>
              <label className='eyebrow text-ink/50' htmlFor='p-price'>Price *</label>
              <div className='relative mt-2'>
                <span className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink/50'>₦</span>
                <input id='p-price' type='number' min={0} value={priceNaira} onChange={(e) => setPriceNaira(e.target.value)} placeholder='85000' className={inputCls + ' pl-8'} />
              </div>
              {priceNaira && Number(priceNaira) > 0 && (
                <p className='mt-1.5 text-xs text-ink/45'>Will be charged as {formatNaira(Math.round(Number(priceNaira) * 100))}</p>
              )}
            </div>
            <div>
              <label className='eyebrow text-ink/50' htmlFor='p-stock'>Stock per Variant *</label>
              <input id='p-stock' type='number' min={0} value={stock} onChange={(e) => setStock(e.target.value)} placeholder='4' className={'mt-2 ' + inputCls} />
              <p className='mt-1.5 text-xs text-ink/45'>Applied to every colour and size combination.</p>
            </div>
          </div>
        </section>

        {/* Colours */}
        <section>
          <p className='eyebrow text-ink/50'>Colours *</p>
          <div className='mt-3 space-y-3'>
            {colours.map((c, i) => (
              <div key={i} className='flex items-center gap-3'>
                <span className='h-9 w-9 flex-shrink-0 rounded-full border border-ink/15' style={{ backgroundColor: c.hex }} aria-hidden='true' />
                <input type='color' value={c.hex} onChange={(e) => setColours((cs) => cs.map((cc, idx) => idx === i ? { ...cc, hex: e.target.value } : cc))} className='h-9 w-12 cursor-pointer rounded border border-ink/15' aria-label={'Colour picker ' + (i + 1)} />
                <input value={c.name} onChange={(e) => setColours((cs) => cs.map((cc, idx) => idx === i ? { ...cc, name: e.target.value } : cc))} placeholder='Colour name (e.g. Deep Ink)' className={inputCls + ' flex-1'} />
                {colours.length > 1 && (
                  <button type='button' onClick={() => setColours((cs) => cs.filter((_, idx) => idx !== i))} className='rounded-full p-2 text-ink/40 hover:bg-ink/5 hover:text-terracotta' aria-label={'Remove colour ' + (i + 1)}>
                    <X className='h-4 w-4' />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button type='button' onClick={() => setColours((cs) => [...cs, { name: '', hex: '#B9AA96' }])} className='mt-3 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-terracotta hover:underline'>
            <Plus className='h-3.5 w-3.5' /> Add Another Colour
          </button>
        </section>

        {/* Sizes */}
        <section>
          <p className='eyebrow text-ink/50'>Sizes *</p>
          <div className='mt-3 flex flex-wrap gap-2'>
            {SIZES.map((size) => (
              <button
                key={size}
                type='button'
                onClick={() => setSelectedSizes((ss) => ss.includes(size) ? ss.filter((s) => s !== size) : [...ss, size])}
                className={`min-w-12 rounded-lg border px-4 py-2.5 text-sm transition-colors ${selectedSizes.includes(size) ? 'border-ink bg-ink text-bone' : 'border-ink/20 text-ink/70 hover:border-ink'}`}
              >
                {size}
              </button>
            ))}
          </div>
          {variantCount > 0 && (
            <p className='mt-3 text-xs text-ink/50'>{variantCount} variants will be created ({validColours.length} colours × {selectedSizes.length} sizes).</p>
          )}
        </section>

        {/* Accordions */}
        <section>
          <p className='eyebrow text-ink/50'>Storefront Details</p>
          <div className='mt-3 divide-y divide-ink/10 rounded-2xl border border-ink/10'>
            <Acc text={fullDescription} set={setFullDescription} label='Description' placeholder='The full editorial description shown on the product page…' />
            <Acc text={craft} set={setCraft} label='Craftsmanship' placeholder='How the garment is made, by hand, and by whom…' />
            <Acc text={materials} set={setMaterials} label='Materials' placeholder='Fabric composition, buttons, trims…' />
            <Acc text={care} set={setCare} label='Care' placeholder='Washing, drying, storage instructions…' />
            <Acc text={shipping} set={setShipping} label='Shipping & Returns' placeholder='Delivery timelines and the return window…' />
          </div>
        </section>

        {/* Meta */}
        <section className='flex flex-wrap gap-6'>
          <label className='flex items-center gap-2.5 text-sm text-ink/75'>
            <input type='checkbox' checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className='h-4 w-4 accent-terracotta' />
            Featured on homepage
          </label>
          <label className='flex items-center gap-2.5 text-sm text-ink/75'>
            <input type='checkbox' checked={isNew} onChange={(e) => setIsNew(e.target.checked)} className='h-4 w-4 accent-terracotta' />
            Mark as new arrival
          </label>
          <label className='flex items-center gap-2.5 text-sm text-ink/75'>
            <input type='checkbox' checked={status === 'active'} onChange={(e) => setStatus(e.target.checked ? 'active' : 'draft')} className='h-4 w-4 accent-terracotta' />
            Publish immediately (unchecked = save as draft)
          </label>
        </section>

        <section>
          <label className='eyebrow text-ink/50' htmlFor='p-key'>Owner Key to Confirm *</label>
          <input id='p-key' type='password' value={ownerKey} onChange={(e) => setOwnerKey(e.target.value)} placeholder='Your owner access key' className={'mt-2 ' + inputCls} />
        </section>

        {error && <p className='text-sm text-terracotta' role='alert'>{error}</p>}

        <button type='submit' disabled={publishing} className='w-full rounded-full bg-ink py-4 text-xs uppercase tracking-[0.2em] text-bone transition-colors hover:bg-ink-soft disabled:opacity-50'>
          {publishing ? 'Publishing…' : 'Publish Product'}
        </button>
      </form>
    </div>
  );
}

function Acc({ text, set, label, placeholder }: { text: string; set: (v: string) => void; label: string; placeholder: string }) {
  return (
    <details className='group'>
      <summary className='flex cursor-pointer items-center justify-between px-5 py-4 text-sm uppercase tracking-[0.12em] text-ink/75'>
        {label}
        <ChevronDown className='h-4 w-4 text-ink/40 transition-transform group-open:rotate-180' />
      </summary>
      <div className='px-5 pb-5'>
        <textarea value={text} onChange={(e) => set(e.target.value)} rows={4} placeholder={placeholder} className='w-full rounded-lg border border-ink/15 bg-bone px-3 py-2.5 text-sm focus:border-ink focus:outline-none' />
      </div>
    </details>
  );
}
