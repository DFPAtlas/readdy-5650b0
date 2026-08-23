// =============================================================================
// GarageFlow — Supabase Singleton Client
// =============================================================================
// A single supabase-js client instance for the whole app.
//
// supabase-js 2.107.0+ removed the navigator.locks-based mutex entirely
// and replaced it with an internal commit-guard approach. The custom lock
// override that was previously required for React 19 compatibility is no
// longer necessary.
// =============================================================================

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase environment variables are not configured.');
}

// ---------------------------------------------------------------------------
// Singleton Supabase client
// ---------------------------------------------------------------------------

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});