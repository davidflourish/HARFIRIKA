import { supabase } from './supabase';
import type { Category, Collection, Product, Variant } from './types';

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, slug, name, description, position')
    .order('position');
  if (error) {
    console.error('Catalogue categories request failed', error);
    throw new Error('Unable to load categories');
  }
  return data ?? [];
}

export async function getCollections(): Promise<Collection[]> {
  const { data, error } = await supabase
    .from('collections')
    .select('id, slug, name, description, hero_image_url, position')
    .order('position');
  if (error) {
    console.error('Catalogue collections request failed', error);
    throw new Error('Unable to load collections');
  }
  return data ?? [];
}

export async function getProducts(options?: {
  categorySlug?: string;
  collectionSlug?: string;
  featuredOnly?: boolean;
  newArrivalsOnly?: boolean;
  bestsellerOnly?: boolean;
  limit?: number;
}): Promise<Product[]> {
  const select = options?.collectionSlug
    ? '*, categories(*), collections(*)'
    : '*, categories(*)';
  let query = supabase
    .from('products')
    .select(select)
    .eq('status', 'active')
    .order('position');

  if (options?.categorySlug) {
    query = query.eq('categories.slug', options.categorySlug);
  }
  if (options?.collectionSlug) {
    query = query.eq('collections.slug', options.collectionSlug);
  }
  if (options?.featuredOnly) query = query.eq('featured', true);
  if (options?.newArrivalsOnly) query = query.eq('is_new_arrival', true);
  if (options?.bestsellerOnly) query = query.eq('is_bestseller', true);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) {
    console.error('Catalogue products request failed', error);
    throw new Error('Unable to load products');
  }
  return (data as unknown as Product[]) ?? [];
}

export async function getProductBySlug(
  slug: string
): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(*)')
    .eq('slug', slug)
    .maybeSingle();
  if (error) {
    console.error('Catalogue product request failed', error);
    throw new Error('Unable to load product');
  }
  if (!data || (data as Product).status !== 'active') return null;
  return data as Product;
}

export async function getVariantsForProduct(
  productId: string
): Promise<Variant[]> {
  const { data, error } = await supabase
    .from('variants')
    .select('*')
    .eq('product_id', productId)
    .order('position');
  if (error) {
    console.error('Catalogue variants request failed', error);
    throw new Error('Unable to load variants');
  }
  return data ?? [];
}

export function availableStock(v: Variant): number {
  return Math.max(v.stock_quantity - v.reserved_quantity, 0);
}
