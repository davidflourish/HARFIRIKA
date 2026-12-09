/*
# Seed HARFIRIKA dummy products

1. Purpose
Creates the launch catalogue content for development and testing: three
dummy products (Senator Wear, Premium Kaftan, Jalabia), their categories,
a launch collection, and a welcome discount code. Every valid size x colour
combination exists as its own variant with its own SKU, price and stock.

2. Seeded Data
- Categories: senator-wear, kaftans, jalabias.
- Collection: "Heritage — The First Fittings" (slug: heritage-first-fittings).
- Products:
  a) The Abi Senator Suite (senator wear) — colours Black/Chocolate, sizes S-XXL, NGN 85,000.
  b) The Ilé-Kaftan (premium kaftan) — colours Cream/Olive, sizes S-XXL, NGN 62,000.
  c) The Zara Jalabia (jalabia) — one flowing size (One Size) in Terracotta/Sand, NGN 54,000.
- Discount code WELCOME10: 10 percent off.
- A few variants start at zero stock so out-of-stock states can be verified;
  all other stock is real (no fake scarcity).

3. Idempotency
All rows are looked up by stable slug/SKU before insert; re-running never duplicates rows.

4. Security
No policy changes; catalogue tables already have public read.
*/

INSERT INTO categories (slug, name, description, position) VALUES
  ('senator-wear', 'Senator Wear', 'Tailored two-piece ensembles with a contemporary African edge.', 1),
  ('kaftans', 'Premium Kaftans', 'Fluid silhouettes in weighty, breathable cloth.', 2),
  ('jalabias', 'Jalabias', 'Wide, graceful garments cut for movement and ease.', 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO collections (slug, name, description, position) VALUES
  ('heritage-first-fittings', 'Heritage — The First Fittings',
   'The opening chapter: garments that announce where HARFIRIKA begins.', 1)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (
  slug, title, short_description, full_description, craftsmanship_story,
  material_composition, care_instructions, category_id, collection_id,
  status, featured, is_new_arrival, is_bestseller, is_limited,
  images, meta_title, meta_description, position
) VALUES (
  'the-abi-senator-suite',
  'The Abi Senator Suite',
  'A tailored two-piece senator suit in deep chocolate, cut close and finished quietly.',
  E'The Abi Senator Suite is our study in restraint. Cut from dense, breathable premium cotton blend with a whisper of stretch, it holds a clean line through the shoulder and falls without effort. The front is finished with concealed fastenings; the cuffs take a single covered button.\n\nWorn with nothing but good posture, it does the rest.',
  E'Each Abi suite is assembled across nine hand-guided operations. Seams are single-needle topstitched for strength and subtlety; the collar is canvas-fronted and pressed overnight before it ever meets a body. Our Lagos workshop produces in small runs, never more than forty pieces at a time.',
  '78% premium cotton, 19% polyamide, 3% elastane. Canvas-fronted collar. Corozo buttons.',
  'Dry clean recommended. Cool iron on the reverse. Do not bleach. Store on a wide hanger.',
  (SELECT id FROM categories WHERE slug = 'senator-wear'),
  (SELECT id FROM collections WHERE slug = 'heritage-first-fittings'),
  'active', true, true, true, false,
  '[]'::jsonb,
  'The Abi Senator Suite — HARFIRIKA',
  'A tailored two-piece senator suit cut close and finished quietly. Premium cotton blend, hand-finished in Lagos. Wear the Legacy.',
  1
), (
  'the-ile-kaftan',
  'The Ilé-Kaftan',
  'A weighty, flowing kaftan with hand-finished neckline embroidery.',
  E'The Ilé-Kaftan is built around a single length of cloth. There are no darts and no waist seams — only the drape of a substantial cotton-silk blend and the fall of a wide, considered sleeve. The neckline carries hand-worked tonal embroidery, kept deliberately quiet.',
  E'The embroidery is worked by hand, roughly four hours per garment, by the same small studio that has supplied our family workshops for a generation. Cloth is loom-heavy and pre-washed so the drape never changes after the first wear.',
  '70% long-staple cotton, 30% mulberry silk. Tonal silk embroidery.',
  'Hand wash cold or dry clean. Reshape while damp. Dry flat away from direct sun. Do not wring.',
  (SELECT id FROM categories WHERE slug = 'kaftans'),
  (SELECT id FROM collections WHERE slug = 'heritage-first-fittings'),
  'active', true, true, false, false,
  '[]'::jsonb,
  'The Ilé-Kaftan — HARFIRIKA',
  'A weighty flowing kaftan with hand-finished neckline embroidery. Cotton-silk blend, made in small runs. Wear the Legacy.',
  2
), (
  'the-zara-jalabia',
  'The Zara Jalabia',
  'A wide, graceful jalabia in brushed sand tones, cut for movement.',
  E'The Zara Jalabia takes the traditional wide-cut form and edits it: a slightly narrowed sleeve, a deeper side vent, a hem that clears the ground by exactly the right measure. In brushed cotton voile it moves as one piece of air.',
  E'Vent and hem are finished with a hand-rolled edge — nearly three metres of it per garment — because a machine hem would stiffen the fall of the cloth. Dyed in small batches; subtle variation between batches is intentional and sought.',
  '100% brushed cotton voile. Garment-dyed. Hand-rolled edges.',
  'Machine wash cold on gentle. Line dry. Warm iron if needed. Expect the colour to soften beautifully with age.',
  (SELECT id FROM categories WHERE slug = 'jalabias'),
  (SELECT id FROM collections WHERE slug = 'heritage-first-fittings'),
  'active', true, true, false, true,
  '[]'::jsonb,
  'The Zara Jalabia — HARFIRIKA',
  'A wide graceful jalabia in brushed sand tones, cut for movement. Garment-dyed cotton voile with hand-rolled edges. Wear the Legacy.',
  3
)
ON CONFLICT (slug) DO NOTHING;

-- Product images: licensed placeholder photography
UPDATE products SET images = (
  SELECT jsonb_agg(jsonb_build_object('url', u.url, 'alt', products.title || ' — editorial photograph ' || u.ord))
  FROM (VALUES
    (1, 'https://images.unsplash.com/photo-1537151608828-e1432b7f7837?q=80&w=1200&auto=format&fit=crop'),
    (2, 'https://images.unsplash.com/photo-1594633312681-425c7b171ccd?q=80&w=1200&auto=format&fit=crop'),
    (3, 'https://images.unsplash.com/photo-1509087859087-a38a6519d847?q=80&w=1200&auto=format&fit=crop')
  ) AS u(ord, url)
) WHERE slug = 'the-abi-senator-suite';

UPDATE products SET images = (
  SELECT jsonb_agg(jsonb_build_object('url', u.url, 'alt', products.title || ' — editorial photograph ' || u.ord))
  FROM (VALUES
    (1, 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1200&auto=format&fit=crop'),
    (2, 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=1200&auto=format&fit=crop'),
    (3, 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=1200&auto=format&fit=crop')
  ) AS u(ord, url)
) WHERE slug = 'the-ile-kaftan';

UPDATE products SET images = (
  SELECT jsonb_agg(jsonb_build_object('url', u.url, 'alt', products.title || ' — editorial photograph ' || u.ord))
  FROM (VALUES
    (1, 'https://images.unsplash.com/photo-1596543438212-a1d75c3f9e4a?q=80&w=1200&auto=format&fit=crop'),
    (2, 'https://images.unsplash.com/photo-1571513722275-4b41940f54b8?q=80&w=1200&auto=format&fit=crop'),
    (3, 'https://images.unsplash.com/photo-1583496661160-fb5889a0d63a?q=80&w=1200&auto=format&fit=crop')
  ) AS u(ord, url)
) WHERE slug = 'the-zara-jalabia';

-- ============ Variants ============
-- Explicit rows (stable SKUs, idempotent via ON CONFLICT DO NOTHING).

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-black-s', 'Black', '#141210', 'S', 8500000, 520, 4, 1
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-black-m', 'Black', '#141210', 'M', 8500000, 520, 4, 2
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-black-l', 'Black', '#141210', 'L', 8500000, 520, 4, 3
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-black-xl', 'Black', '#141210', 'XL', 8500000, 520, 4, 4
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-black-xxl', 'Black', '#141210', 'XXL', 8500000, 520, 0, 5
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-chocolate-s', 'Chocolate', '#4B3621', 'S', 8500000, 520, 4, 1
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-chocolate-m', 'Chocolate', '#4B3621', 'M', 8500000, 520, 4, 2
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-chocolate-l', 'Chocolate', '#4B3621', 'L', 8500000, 520, 4, 3
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-chocolate-xl', 'Chocolate', '#4B3621', 'XL', 8500000, 520, 4, 4
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-abi-senator-suite-chocolate-xxl', 'Chocolate', '#4B3621', 'XXL', 8500000, 520, 4, 5
FROM products p WHERE p.slug = 'the-abi-senator-suite'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-cream-s', 'Cream', '#D8D0C4', 'S', 6200000, 640, 6, 1
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-cream-m', 'Cream', '#D8D0C4', 'M', 6200000, 640, 6, 2
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-cream-l', 'Cream', '#D8D0C4', 'L', 6200000, 640, 6, 3
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-cream-xl', 'Cream', '#D8D0C4', 'XL', 6200000, 640, 6, 4
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-cream-xxl', 'Cream', '#D8D0C4', 'XXL', 6200000, 640, 6, 5
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-olive-s', 'Olive', '#6B6B4A', 'S', 6200000, 640, 6, 1
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-olive-m', 'Olive', '#6B6B4A', 'M', 6200000, 640, 6, 2
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-olive-l', 'Olive', '#6B6B4A', 'L', 6200000, 640, 6, 3
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-olive-xl', 'Olive', '#6B6B4A', 'XL', 6200000, 640, 0, 4
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-ile-kaftan-olive-xxl', 'Olive', '#6B6B4A', 'XXL', 6200000, 640, 6, 5
FROM products p WHERE p.slug = 'the-ile-kaftan'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-zara-jalabia-terracotta-os', 'Terracotta', '#A65F46', 'One Size', 5400000, 480, 8, 1
FROM products p WHERE p.slug = 'the-zara-jalabia'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO variants (product_id, sku, colour_name, colour_hex, size, price_kobo, weight_grams, stock_quantity, position)
SELECT p.id, 'the-zara-jalabia-sand-os', 'Sand', '#B9AA96', 'One Size', 5400000, 480, 8, 1
FROM products p WHERE p.slug = 'the-zara-jalabia'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO discount_codes (code, type, value, active) VALUES
  ('WELCOME10', 'percent', 10, true)
ON CONFLICT (code) DO NOTHING;
