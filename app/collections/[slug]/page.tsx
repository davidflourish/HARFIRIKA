import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getProducts } from '@/lib/products';
import { ProductCardWithPrice } from '@/components/product-card';

export const dynamic = 'force-dynamic';

interface Props {
  params: { slug: string };
}

async function getCollection(slug: string) {
  const { data } = await supabase
    .from('collections')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const collection = await getCollection(params.slug);
    if (!collection) return { title: 'Collection' };
    return {
      title: collection.name,
      description: collection.description ?? undefined,
    };
  } catch {
    return { title: 'Collection' };
  }
}

export default async function CollectionPage({ params }: Props) {
  const collection = await getCollection(params.slug);
  if (!collection) notFound();

  const products = await getProducts({ collectionSlug: params.slug, limit: 24 });

  const { data: variantPrices } = await supabase
    .from('variants')
    .select('product_id, price_kobo')
    .in('product_id', products.map((p) => p.id));
  const priceMap: Record<string, number> = {};
  for (const v of variantPrices ?? []) {
    if (!(v.product_id in priceMap) || v.price_kobo < priceMap[v.product_id]) {
      priceMap[v.product_id] = v.price_kobo;
    }
  }

  return (
    <div className="pt-16 md:pt-20">
      <section className="bg-ink px-4 py-20 text-center text-bone md:px-8 md:py-28">
        <p className="eyebrow text-bone/50">Collection</p>
        <h1 className="mt-4 font-display text-4xl md:text-5xl">{collection.name}</h1>
        {collection.description && (
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-bone/70">
            {collection.description}
          </p>
        )}
      </section>

      {products.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="font-display text-xl text-ink/60">
            Pieces from this collection are being prepared.
          </p>
          <a
            href="/shop"
            className="text-xs uppercase tracking-[0.14em] text-terracotta underline-offset-4 hover:underline"
          >
            Browse all products
          </a>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
          <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCardWithPrice
                key={product.id}
                product={product}
                startingPriceKobo={priceMap[product.id] ?? null}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
