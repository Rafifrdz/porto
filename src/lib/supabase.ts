import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials missing. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

// ─── Projects ─────────────────────────────────────────────────────────────────
export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  year: string;
  client: string;
  role: string;
  description: string;
  link?: string;
  gallery?: string[];
  model_url?: string;
  video_url?: string;
  breakdown_image?: string;
  tools?: string;
  sort_order?: number;
  created_at?: string;
};

// ─── Services ─────────────────────────────────────────────────────────────────
export type Service = {
  id: string;
  number: string;       // "01", "02", dst
  title: string;
  description: string;
  sort_order: number;
  created_at?: string;
};

// ─── Experiences ──────────────────────────────────────────────────────────────
export type Experience = {
  id: string;
  period: string;       // "2026 — PRESENT"
  role: string;
  company: string;
  description: string;
  sort_order: number;
  created_at?: string;
};

// ─── Educations ───────────────────────────────────────────────────────────────
export type Education = {
  id: string;
  period: string;
  degree: string;
  school: string;
  description: string;
  sort_order: number;
  created_at?: string;
};

// ─── Site Settings (Key-Value) ────────────────────────────────────────────────
export type SiteSetting = {
  key: string;
  value: string;
  updated_at?: string;
};

export type ProjectView = {
  id: string;
  project_id: string;
  project_slug: string;
  viewed_at: string;
};

// ─── Website Visits (Custom Analytics) ────────────────────────────────────────
export type WebsiteVisit = {
  id: string;
  path: string;
  referrer: string | null;
  browser: string | null;
  os: string | null;
  created_at?: string;
};
