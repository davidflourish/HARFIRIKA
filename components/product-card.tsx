import Link from 'next/link';
import { formatNaira } from '@/lib/commerce';
import type { Product } from '@/lib/types';

export function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0];
  const price = product.images ? null : null; // price comes from variants; show starting price via label
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-stone-light">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-sm text-ink/30">HARFIRIKA</span>
          </div>
        )}
        {product.is_new_arrival && (
          <span className="absolute left-3 top-3 bg-bone/90 px-2.5 py-1 text-[0.625rem] uppercase tracking-[0.16em] text-ink">
            New
          </span>
        )}
        {product.is_limited && (
          <span className="absolute left-3 top-3 bg-terracotta px-2.5 py-1 text-[0.625rem] uppercase tracking-[0.16em] text-bone">
            Limited
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-col">
        <p className="font-display text-sm leading-snug text-ink transition-colors group-hover:text-terracotta">
          {product.title}
        </p>
        {product.short_description && (
          <p className="mt-1 line-clamp-1 text-xs text-ink/55">{product.short_description}</p>
        )}
        {price === null && <span className="sr-only">View details for price</span>}
      </div>
    </Link>
  );
}

export function ProductCardWithPrice({
  product,
  startingPriceKobo,
}: {
  product: Product;
  startingPriceKobo: number | null;
}) {
  return (
    <div className="group">
      <ProductCard product={product} />
      {startingPriceKobo != null && (
        <p className="mt-1 text-sm text-ink/70">
          {formatNaira(startingPriceKobo)}
        </p>
      )}
    </div>
  );
}
