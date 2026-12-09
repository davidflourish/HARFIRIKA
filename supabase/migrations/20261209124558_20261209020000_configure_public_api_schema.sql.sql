/*
# Configure the public API schema

1. Purpose
- Explicitly configures the Supabase API role to expose the existing `public` schema.
- Resolves the API cache reporting existing public tables as unavailable.

2. Tables affected
- No tables, columns, rows, indexes, or relationships are changed.
- Existing catalogue and commerce tables remain in `public`.

3. Security
- Only the already intended `public` schema is exposed.
- Existing table grants and RLS policies continue to control access.

4. Important notes
- The API service is explicitly reloaded after the setting is applied.
- This migration is safe to re-run.
*/

ALTER ROLE authenticator SET pgrst.db_schemas = 'public';
SELECT pg_notify('pgrst', 'reload config');
SELECT pg_notify('pgrst', 'reload schema');