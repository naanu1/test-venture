import { createClient } from '@supabase/supabase-js';

// Ensure these exist before creating the client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Create a single supabase client for interacting with your database
// NOTE: We use the SERVICE_ROLE_KEY because we are managing auth via Clerk.
// This client MUST ONLY be used on the server (API routes, Server Actions, Server Components).
// Do not expose this client to the frontend.
import fetch from 'node-fetch';

export const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: {
    fetch: fetch as any,
  }
});
