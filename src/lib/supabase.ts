import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface JobListing {
  id: string;
  title: string;
  location: string;
  is_remote: boolean;
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  tech_stack: string[];
  description_snippet: string;
  apply_url: string;
  last_verified_at: string;
  companies: {
    name: string;
    slug: string;
    ats_provider: string;
    is_verified: boolean;
  };
}
