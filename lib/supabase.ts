import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function create(): SupabaseClient {
  if (!url || !anonKey) {
    // During build, env vars may not be present. Return a stub that won't crash
    // the build but will throw clearly if actually used at runtime without config.
    const msg = 'Supabase configuration missing';
    return new Proxy({} as SupabaseClient, {
      get() { throw new Error(msg); },
    }) as SupabaseClient;
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false },
  });
}

export const supabase = create();
