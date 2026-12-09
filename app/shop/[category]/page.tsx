import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getShopData } from '@/lib/shop';
import { getCategories } from '@/lib/products';
import { ShopBrowser } from '@/components/shop-browser';

export const dynamic = 'force-dynamic';

interface Props {
  params: { category: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const categories = await getCategories();
    const cat = categories.find((c) => c.slug === params.category);
    if (!cat) return { title: 'Category' };
    return {
      title: cat.name,
      description: cat.description ?? `Explore ${cat.name} from HARFIRIKA.`,
    };
  } catch {
    return { title: 'Category' };
  }
}

export default async function CategoryPage({ params }: Props) {
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === params.category);
  if (!cat) notFound();

  const data = await getShopData(params.category);

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-28 md:px-8 md:pt-32">
        <p className="eyebrow text-ink/50">{cat.name}</p>
        <h1 className="mt-3 font-display text-3xl md:text-5xl">{cat.name}</h1>
        {cat.description && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/60">{cat.description}</p>
        )}
      </div>
      <ShopBrowser
        products={data.products}
        categories={data.categories}
        priceMap={data.priceMap}
        variantData={data.variantData}
        currentCategory={params.category}
      />
    </div>
  );
}
