import Link from 'next/link';
import { getProducts, getCategories, getCollections } from '@/lib/products';
import { ProductCardWithPrice } from '@/components/product-card';
import { NigeriaMap } from '@/components/nigeria-map';
import { formatNaira, SITE } from '@/lib/commerce';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

async function getStartingPrices(productIds: string[]): Promise<Record<string, number>> {
  if (productIds.length === 0) return {};
  const { data } = await supabase
    .from('variants')
    .select('product_id, price_kobo')
    .in('product_id', productIds);
  const map: Record<string, number> = {};
  for (const v of data ?? []) {
    if (!(v.product_id in map) || v.price_kobo < map[v.product_id]) {
      map[v.product_id] = v.price_kobo;
    }
  }
  return map;
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getProducts({ limit: 12 }),
    getCategories(),
  ]);
  const collections = await getCollections().catch((error: unknown) => {
    console.error('Homepage collections request failed', error);
    return [];
  });

  const priceMap = await getStartingPrices(products.map((p) => p.id));

  const featured = products.filter((p) => p.featured).slice(0, 1)[0];
  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 4);
  const byCategory = (slug: string) =>
    products.filter((p) => p.categories?.slug === slug).slice(0, 3);
  const senatorWear = byCategory('senator-wear');
  const kaftans = byCategory('kaftans');
  const jalabias = byCategory('jalabias');
  const launchCollection = collections[0];

  return (
    <div className="pt-16 md:pt-20">
      {/* Hero */}
      <section className="relative flex min-h-[88vh] items-center justify-center overflow-hidden rounded-b-[2rem] bg-ink md:rounded-b-[2.5rem]">
        <NigeriaMap className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-auto -translate-x-1/2 -translate-y-1/2 opacity-70 md:h-[150%]" />
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 30% 40%, rgba(166,95,70,0.35) 0%, transparent 55%), radial-gradient(ellipse at 70% 70%, rgba(185,170,150,0.18) 0%, transparent 50%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="relative z-10 px-4 text-center text-bone">
          <p className="eyebrow text-bone/60 animate-fade-up">The First Fittings — Made in Nigeria</p>
          <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl leading-[1.1] animate-fade-up md:text-6xl lg:text-7xl" style={{ animationDelay: '0.1s' }}>
            Wear the Legacy.
          </h1>
          <p className="motto mt-3 text-xl text-bone/80 animate-fade-up md:text-2xl" style={{ animationDelay: '0.2s' }}>
            Crafted for Distinction.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 animate-fade-up sm:flex-row" style={{ animationDelay: '0.3s' }}>
            <Link
              href="/shop"
              className="rounded-full bg-bone px-8 py-3.5 text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-stone"
            >
              Explore the Collection
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-bone/40 px-8 py-3.5 text-xs uppercase tracking-[0.2em] text-bone transition-colors hover:border-bone hover:bg-bone hover:text-ink"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Brand motto strip */}
      <section className="border-b border-ink/8 bg-bone py-12 text-center md:py-16">
        <p className="motto text-lg text-ink/70 md:text-xl">
          Wear the Legacy. Crafted for Distinction.
        </p>
      </section>

      {/* Featured collection */}
      {launchCollection && (
        <section className="px-4 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="eyebrow text-ink/50">Featured Collection</p>
                <h2 className="mt-3 font-display text-3xl md:text-4xl">{launchCollection.name}</h2>
              </div>
              <Link
                href={`/collections/${launchCollection.slug}`}
                className="hidden text-xs uppercase tracking-[0.16em] text-terracotta underline-offset-4 hover:underline md:block"
              >
                View Collection
              </Link>
            </div>
            {launchCollection.description && (
              <p className="mb-10 max-w-2xl text-sm leading-relaxed text-ink/65">
                {launchCollection.description}
              </p>
            )}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.slice(0, 3).map((product) => (
                <ProductCardWithPrice
                  key={product.id}
                  product={product}
                  startingPriceKobo={priceMap[product.id] ?? null}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="bg-stone-light/40 px-4 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 text-center">
              <p className="eyebrow text-ink/50">Just Arrived</p>
              <h2 className="mt-3 font-display text-3xl md:text-4xl">New Arrivals</h2>
            </div>
            <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCardWithPrice
                  key={product.id}
                  product={product}
                  startingPriceKobo={priceMap[product.id] ?? null}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category: Senator Wear */}
      {senatorWear.length > 0 && (
        <CategorySection
          eyebrow="Tailored"
          title="Senator Wear"
          description="Two-piece ensembles with a contemporary African edge."
          products={senatorWear}
          priceMap={priceMap}
          link="/shop/senator-wear"
        />
      )}

      {/* Category: Kaftans */}
      {kaftans.length > 0 && (
        <CategorySection
          eyebrow="Fluid"
          title="Kaftans"
          description="Weighty silhouettes in breathable cloth."
          products={kaftans}
          priceMap={priceMap}
          link="/shop/kaftans"
          dark
        />
      )}

      {/* Category: Jalabias */}
      {jalabias.length > 0 && (
        <CategorySection
          eyebrow="Graceful"
          title="Jalabias"
          description="Wide garments cut for movement and ease."
          products={jalabias}
          priceMap={priceMap}
          link="/shop/jalabias"
        />
      )}

      {/* Craftsmanship story */}
      <section className="bg-ink px-4 py-24 text-bone md:px-8 md:py-36">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow text-bone/50">The Workshop</p>
          <h2 className="mt-6 font-display text-3xl leading-snug md:text-5xl">
            Nine hand-guided operations. Never more than forty pieces at a time.
          </h2>
          <p className="mt-8 text-base leading-relaxed text-bone/70 md:text-lg">
            Every HARFIRIKA garment passes through a small Lagos workshop where seams are
            single-needle topstitched, collars are canvas-fronted and pressed overnight, and
            embroidery is worked by hand across roughly four hours per piece. We produce in
            small runs because distinction is not made at scale.
          </p>
          <Link
            href="/about"
            className="mt-10 inline-block border border-bone/40 px-8 py-3.5 text-xs uppercase tracking-[0.2em] text-bone transition-colors hover:border-bone hover:bg-bone hover:text-ink"
          >
            Read Our Story
          </Link>
        </div>
      </section>

      {/* Brand philosophy */}
      <section className="px-4 py-24 md:px-8 md:py-36">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-12 md:grid-cols-3 md:gap-16">
            <div>
              <p className="font-display text-5xl text-terracotta">01</p>
              <h3 className="mt-4 font-display text-xl">Considered Materials</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">
                Long-staple cotton, mulberry silk, canvas-fronted collars. We choose cloth that
                holds its shape and its drape through years of wear.
              </p>
            </div>
            <div>
              <p className="font-display text-5xl text-terracotta">02</p>
              <h3 className="mt-4 font-display text-xl">Hand-Finished</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">
                Hand-worked embroidery, hand-rolled edges, single-needle topstitching. The marks
                of the maker are intentional, not hidden.
              </p>
            </div>
            <div>
              <p className="font-display text-5xl text-terracotta">03</p>
              <h3 className="mt-4 font-display text-xl">Small Runs</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">
                Never more than forty pieces at a time. Distinction is not made at scale, and
                scarcity here is real, not manufactured.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function CategorySection({
  eyebrow,
  title,
  description,
  products,
  priceMap,
  link,
  dark,
}: {
  eyebrow: string;
  title: string;
  description: string;
  products: Awaited<ReturnType<typeof getProducts>>;
  priceMap: Record<string, number>;
  link: string;
  dark?: boolean;
}) {
  return (
    <section className={`px-4 py-20 md:px-8 md:py-28 ${dark ? 'bg-stone-light/40' : ''}`}>
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-ink/50">{eyebrow}</p>
            <h2 className="mt-3 font-display text-3xl md:text-4xl">{title}</h2>
            <p className="mt-2 max-w-md text-sm text-ink/60">{description}</p>
          </div>
          <Link
            href={link}
            className="text-xs uppercase tracking-[0.16em] text-terracotta underline-offset-4 hover:underline"
          >
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCardWithPrice
              key={product.id}
              product={product}
              startingPriceKobo={priceMap[product.id] ?? null}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
