export interface ProductImage {
  url: string;
  alt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  position: number;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  hero_image_url: string | null;
  position: number;
}

export interface Variant {
  id: string;
  product_id: string;
  sku: string;
  colour_name: string;
  colour_hex: string;
  size: string;
  price_kobo: number;
  compare_at_price_kobo: number | null;
  weight_grams: number;
  stock_quantity: number;
  reserved_quantity: number;
  position: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  short_description: string | null;
  full_description: string | null;
  craftsmanship_story: string | null;
  material_composition: string | null;
  care_instructions: string | null;
  category_id: string | null;
  collection_id: string | null;
  status: 'draft' | 'active' | 'archived';
  featured: boolean;
  is_new_arrival: boolean;
  is_bestseller: boolean;
  is_limited: boolean;
  images: ProductImage[];
  meta_title: string | null;
  meta_description: string | null;
  position: number;
  categories: Category | null;
  collections: Collection | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  variant_id: string | null;
  product_title: string;
  variant_sku: string;
  colour_name: string;
  size: string;
  unit_price_kobo: number;
  quantity: number;
  image_url: string | null;
}

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  fulfillment_status: 'unfulfilled' | 'partial' | 'fulfilled';
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  country: string;
  postal_code: string | null;
  delivery_option: 'pickup' | 'standard' | 'express';
  subtotal_kobo: number;
  shipping_kobo: number;
  discount_kobo: number;
  total_kobo: number;
  discount_code: string | null;
  tracking_number: string | null;
  carrier: string | null;
  created_at: string;
  order_items?: OrderItem[];
}

export interface PlacedOrder {
  id: string;
  order_number: string;
  total_kobo: number;
  customer_name: string;
  customer_email: string;
  status: string;
  payment_status: string;
  items?: {
    id: string;
    product_title: string;
    colour_name: string;
    size: string;
    unit_price_kobo: number;
    quantity: number;
    image_url: string | null;
    variant_sku: string;
  }[];
}
