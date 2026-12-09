'use client';

import { useMemo, useState } from 'react';
import { ProductCardWithPrice } from '@/components/product-card';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Product, Category } from '@/lib/types';

interface ShopBrowserProps {
  products: Product[];
  categories: Category[];
  priceMap: Record<string, number>;
  variantData: Record<string, { sizes: string[]; colours: string[] }>;
  currentCategory?: string;
}

const SORT_OPTIONS = [
  { value: 'position', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'title', label: 'Alphabetical' },
] as const;

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'One Size'];

export function ShopBrowser({
  products,
  categories,
  priceMap,
  variantData,
  currentCategory,
}: ShopBrowserProps) {
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const [selectedCats, setSelectedCats] = useState<string[]>(
    currentCategory ? [currentCategory] : []
  );
  const [sort, setSort] = useState<(typeof SORT_OPTIONS)[number]['value']>('position');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const allColours = useMemo(() => {
    const set = new Set<string>();
    Object.values(variantData).forEach((v) => v.colours.forEach((c) => set.add(c)));
    return Array.from(set);
  }, [variantData]);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    Object.values(variantData).forEach((v) => v.sizes.forEach((s) => set.add(s)));
    return ALL_SIZES.filter((s) => set.has(s));
  }, [variantData]);

  const filtered = useMemo(() => {
    let result = products;
    if (selectedCats.length > 0) {
      result = result.filter((p) => selectedCats.includes(p.categories?.slug ?? ''));
    }
    if (selectedSizes.length > 0 || selectedColours.length > 0) {
      result = result.filter((p) => {
        const vd = variantData[p.id];
        if (!vd) return false;
        const sizeOk = selectedSizes.length === 0 || vd.sizes.some((s) => selectedSizes.includes(s));
        const colourOk =
          selectedColours.length === 0 || vd.colours.some((c) => selectedColours.includes(c));
        return sizeOk && colourOk;
      });
    }
    const sorted = [...result];
    if (sort === 'price-asc') sorted.sort((a, b) => (priceMap[a.id] ?? 0) - (priceMap[b.id] ?? 0));
    if (sort === 'price-desc') sorted.sort((a, b) => (priceMap[b.id] ?? 0) - (priceMap[a.id] ?? 0));
    if (sort === 'title') sorted.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'position') sorted.sort((a, b) => a.position - b.position);
    return sorted;
  }, [products, selectedCats, selectedSizes, selectedColours, variantData, sort, priceMap]);

  const toggle = (value: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const clearAll = () => {
    setSelectedSizes([]);
    setSelectedColours([]);
    setSelectedCats(currentCategory ? [currentCategory] : []);
  };

  const activeCount =
    selectedSizes.length + selectedColours.length + (currentCategory ? 0 : selectedCats.length);

  const FilterPanel = () => (
    <div className="space-y-8">
      {!currentCategory && (
        <div>
          <p className="eyebrow text-ink/50">Category</p>
          <ul className="mt-3 space-y-2">
            {categories.map((cat) => (
              <li key={cat.id}>
                <label className="flex items-center gap-2.5 text-sm text-ink/75">
                  <input
                    type="checkbox"
                    checked={selectedCats.includes(cat.slug)}
                    onChange={() => toggle(cat.slug, selectedCats, setSelectedCats)}
                    className="h-4 w-4 accent-terracotta"
                  />
                  {cat.name}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
      {allSizes.length > 0 && (
        <div>
          <p className="eyebrow text-ink/50">Size</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {allSizes.map((size) => (
              <li key={size}>
                <button
                  onClick={() => toggle(size, selectedSizes, setSelectedSizes)}
                  className={`min-w-10 rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                    selectedSizes.includes(size)
                      ? 'border-ink bg-ink text-bone'
                      : 'border-ink/20 text-ink/70 hover:border-ink'
                  }`}
                >
                  {size}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {allColours.length > 0 && (
        <div>
          <p className="eyebrow text-ink/50">Colour</p>
          <ul className="mt-3 space-y-2">
            {allColours.map((colour) => (
              <li key={colour}>
                <label className="flex items-center gap-2.5 text-sm text-ink/75">
                  <input
                    type="checkbox"
                    checked={selectedColours.includes(colour)}
                    onChange={() => toggle(colour, selectedColours, setSelectedColours)}
                    className="h-4 w-4 accent-terracotta"
                  />
                  {colour}
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
      {activeCount > 0 && (
        <button
          onClick={clearAll}
          className="text-xs uppercase tracking-[0.14em] text-terracotta underline-offset-4 hover:underline"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 md:px-8">
      <div className="mb-8 flex items-center justify-between">
        <p className="text-sm text-ink/60">
          {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
        </p>
        <div className="flex items-center gap-4">
          <button
            className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink/70 md:hidden"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters{activeCount > 0 && ` (${activeCount})`}
          </button>
          <label className="flex items-center gap-2 text-xs">
            <span className="uppercase tracking-[0.14em] text-ink/50">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="rounded-lg border border-ink/15 bg-bone px-3 py-1.5 text-xs text-ink focus:border-ink focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex gap-10">
        {/* Desktop filters */}
        <aside className="hidden w-52 flex-shrink-0 md:block">
          <FilterPanel />
        </aside>

        {/* Mobile filter drawer */}
        {filtersOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setFiltersOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-[80%] max-w-xs bg-bone p-6 shadow-xl animate-fade-in overflow-y-auto">
              <div className="flex items-center justify-between">
                <span className="text-sm uppercase tracking-[0.16em]">Filters</span>
                <button onClick={() => setFiltersOpen(false)} aria-label="Close filters">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-8">
                <FilterPanel />
              </div>
              <button
                onClick={() => setFiltersOpen(false)}
                className="mt-8 w-full bg-ink py-3 text-xs uppercase tracking-[0.18em] text-bone"
              >
                Show {filtered.length} results
              </button>
            </div>
          </div>
        )}

        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
              <p className="font-display text-xl text-ink/60">No pieces match your selection.</p>
              <button
                onClick={clearAll}
                className="mt-4 text-xs uppercase tracking-[0.14em] text-terracotta underline-offset-4 hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 pb-24 md:gap-6 lg:grid-cols-3">
              {filtered.map((product) => (
                <ProductCardWithPrice
                  key={product.id}
                  product={product}
                  startingPriceKobo={priceMap[product.id] ?? null}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
