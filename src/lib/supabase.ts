import { createClient } from '@supabase/supabase-js';

// Same Student Tools account + database as student.autojukti.com and
// code.autojukti.com — one login works everywhere. The publishable key is
// safe in frontend code; row-level security in the database protects data.
// Env vars can override these defaults per deployment.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://lpmulscoglychlyyhyal.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_BRKaI8iv92OcD3RkgUYJVg_vlGx0zgS';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

/** Where auth emails / Google sign-in should return to (this app's base). */
export const authRedirectUrl = () =>
  window.location.origin + import.meta.env.BASE_URL;
