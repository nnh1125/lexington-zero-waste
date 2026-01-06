import { createClient } from '@supabase/supabase-js';

// Initialize the client using the Service Role Key for full server access
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false, // Important for server-side to not try to save session
      autoRefreshToken: false,
    }
  }
);

export default supabase;