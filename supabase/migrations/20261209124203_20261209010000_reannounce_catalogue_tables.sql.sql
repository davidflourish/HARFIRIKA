/*
# Re-announce catalogue tables to the API service

1. Purpose
- Re-announces the existing catalogue tables to PostgREST after the API cache failed to refresh.
- This is metadata-only and does not add, remove, or rename data structures.

2. Existing tables touched
- `categories`, `collections`, `products`, and `variants` remain in the `public` schema.

3. Security
- RLS, grants, and policies are preserved.

4. Important notes
- Moving each table to its current schema is harmless and triggers a database schema event.
*/

ALTER TABLE public.categories SET SCHEMA public;
ALTER TABLE public.collections SET SCHEMA public;
ALTER TABLE public.products SET SCHEMA public;
ALTER TABLE public.variants SET SCHEMA public;
NOTIFY pgrst, 'reload schema';