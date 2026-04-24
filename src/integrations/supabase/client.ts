import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Log helpful message for developers
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase credentials missing! Please click the "Connect to Supabase" button in the sidebar to fix this.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);
