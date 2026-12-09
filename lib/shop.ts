import { supabase } from './supabase';
import { getProducts, getCategories } from './products';
import type { Product, Category } from './types';

export interface ShopData {
  products: Product[];
  categories: Category[];
  priceMap: Record<string, number>;
  variantData: Record<string, { sizes: string[]; colours: string[] }>;
}

export async function getShopData(categorySlug?: string): Promise<ShopData> {
  const [products, categories] = await Promise.all([
    getProducts(categorySlug ? { categorySlug } : { limit: 50 }),
    getCategories(),
  ]);

  const productIds = products.map((p) => p.id);
  const { data: variants } = await supabase
    .from('variants')
    .select('product_id, price_kobo, size, colour_name')
    .in('product_id', productIds)
    .order('position');

  const priceMap: Record<string, number> = {};
  const variantData: Record<string, { sizes: string[]; colours: string[] }> = {};

  for (const v of variants ?? []) {
    if (!(v.product_id in priceMap) || v.price_kobo < priceMap[v.product_id]) {
      priceMap[v.product_id] = v.price_kobo;
    }
    if (!variantData[v.product_id]) variantData[v.product_id] = { sizes: [], colours: [] };
    if (!variantData[v.product_id].sizes.includes(v.size)) variantData[v.product_id].sizes.push(v.size);
    if (!variantData[v.product_id].colours.includes(v.colour_name))
      variantData[v.product_id].colours.push(v.colour_name);
  }

  return { products, categories, priceMap, variantData };
}
