/*
# Restore public catalogue API visibility

1. Purpose
- Reasserts the existing Data API grants and public read policies for the catalogue tables.
- Triggers the hosted API service to refresh its view of the existing tables.

2. Existing tables
- `categories`, `collections`, `products`, and `variants` already exist and are not recreated.
- No rows or columns are removed or modified.

3. Security
- Keeps the no-login storefront read access limited to SELECT.
- Existing RLS policies remain in place.

4. Important notes
- This repair is idempotent and safe to apply again.
*/

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.categories, public.collections, public.products, public.variants TO anon, authenticated;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.variants ENABLE ROW LEVEL SECURITY;
NOTIFY pgrst, 'reload config';
NOTIFY pgrst, 'reload schema';