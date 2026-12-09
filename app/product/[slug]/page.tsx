import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlug, getVariantsForProduct, getProducts } from '@/lib/products';
import { formatNaira } from '@/lib/commerce';
import { ProductGallery } from '@/components/product-gallery';
import { ProductDetailClient } from '@/components/product-detail-client';
import { ProductCardWithPrice } from '@/components/product-card';
import { supabase } from '@/lib/supabase';

interface Props {
  params: { slug: string };
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: 'Product' };
  return {
    title: product.title,
    description: product.meta_description ?? product.short_description ?? undefined,
    openGraph: {
      title: product.meta_title ?? product.title,
      description: product.meta_description ?? product.short_description ?? undefined,
      images: product.images?.length ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const [variants, related] = await Promise.all([
    getVariantsForProduct(product.id),
    getProducts({ categorySlug: product.categories?.slug, limit: 5 }),
  ]);

  const relatedFiltered = related.filter((p) => p.id !== product.id).slice(0, 4);

  const { data: variantPrices } = await supabase
    .from('variants')
    .select('product_id, price_kobo')
    .in('product_id', relatedFiltered.map((p) => p.id));
  const priceMap: Record<string, number> = {};
  for (const v of variantPrices ?? []) {
    if (!(v.product_id in priceMap) || v.price_kobo < priceMap[v.product_id]) {
      priceMap[v.product_id] = v.price_kobo;
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.short_description ?? undefined,
    image: product.images?.map((i) => i.url) ?? [],
    brand: { '@type': 'Brand', name: 'HARFIRIKA' },
    offers: variants.length > 0 ? {
      '@type': 'AggregateOffer',
      priceCurrency: 'NGN',
      lowPrice: Math.min(...variants.map((v) => v.price_kobo)) / 100,
      highPrice: Math.max(...variants.map((v) => v.price_kobo)) / 100,
      availability: variants.some((v) => v.stock_quantity - v.reserved_quantity > 0)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    } : undefined,
  };

  return (
    <div className="pt-16 md:pt-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Breadcrumb */}
      <nav className="mx-auto max-w-7xl px-4 pt-6 md:px-8" aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs text-ink/50">
          <li><a href="/" className="hover:text-ink">Home</a></li>
          <li>/</li>
          {product.categories && (
            <>
              <li><a href={`/shop/${product.categories.slug}`} className="hover:text-ink">{product.categories.name}</a></li>
              <li>/</li>
            </>
          )}
          <li className="text-ink/80">{product.title}</li>
        </ol>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
          {/* Gallery */}
          <div className="md:sticky md:top-28 md:self-start">
            <ProductGallery images={product.images ?? []} title={product.title} />
          </div>

          {/* Info */}
          <div>
            {product.categories && (
              <p className="eyebrow text-ink/50">{product.categories.name}</p>
            )}
            <h1 className="mt-2 font-display text-3xl leading-tight md:text-4xl">{product.title}</h1>
            {product.short_description && (
              <p className="mt-3 text-base leading-relaxed text-ink/70">{product.short_description}</p>
            )}

            <div className="mt-8">
              <ProductDetailClient
                variants={variants}
                productTitle={product.title}
                productId={product.id}
              />
            </div>

            {/* Accordions */}
            <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {product.full_description && (
                <DetailRow title="Description">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink/70">
                    {product.full_description}
                  </p>
                </DetailRow>
              )}
              {product.craftsmanship_story && (
                <DetailRow title="Craftsmanship">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink/70">
                    {product.craftsmanship_story}
                  </p>
                </DetailRow>
              )}
              {product.material_composition && (
                <DetailRow title="Materials">
                  <p className="text-sm leading-relaxed text-ink/70">{product.material_composition}</p>
                </DetailRow>
              )}
              {product.care_instructions && (
                <DetailRow title="Care">
                  <p className="text-sm leading-relaxed text-ink/70">{product.care_instructions}</p>
                </DetailRow>
              )}
              <DetailRow title="Shipping & Returns">
                <p className="text-sm leading-relaxed text-ink/70">
                  Standard delivery within Nigeria: 3\u20135 working days. Express delivery: next
                  working day in Lagos for orders placed before 1pm. Studio pickup available at no
                  charge. Returns and exchanges accepted within 14 days of delivery, subject to our
                  returns policy.
                </p>
              </DetailRow>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedFiltered.length > 0 && (
        <section className="border-t border-ink/10 px-4 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-display text-2xl md:text-3xl">You May Also Like</h2>
            <div className="mt-8 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {relatedFiltered.map((p) => (
                <ProductCardWithPrice
                  key={p.id}
                  product={p}
                  startingPriceKobo={priceMap[p.id] ?? null}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function DetailRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group py-4">
      <summary className="flex cursor-pointer items-center justify-between text-sm uppercase tracking-[0.14em] text-ink/80">
        {title}
        <span className="text-ink/40 transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
