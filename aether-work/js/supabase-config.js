// ÆTHER Supabase configuration.
// Paste the Project URL and publishable (anon) key from Supabase Dashboard > Project Settings > API.
// NEVER put a service_role / secret key in this file.
export const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY';
export const STORAGE_BUCKET = 'aether-pdfs';
export const MAX_PDF_BYTES = 50 * 1024 * 1024;
export const CATEGORIES = ['Felsefe', 'Metafizik', 'Bilinç', 'Kuram'];
export const isSupabaseConfigured = () =>
  SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('YOUR-PROJECT') &&
  SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE');
