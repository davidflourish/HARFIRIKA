import { Metadata } from 'next';
import { getShopData } from '@/lib/shop';
import { ShopBrowser } from '@/components/shop-browser';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop All',
  description:
    'Browse the full HARFIRIKA collection \u2014 senator wear, kaftans, and jalabias, hand-finished in Lagos.',
};

export default async function ShopPage() {
  const data = await getShopData();
  return (
    <ShopBrowser
      products={data.products}
      categories={data.categories}
      priceMap={data.priceMap}
      variantData={data.variantData}
    />
  );
}
