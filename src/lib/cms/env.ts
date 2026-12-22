// Pembaca environment: process.env (runtime server/Vercel) dengan cadangan import.meta.env (Vite, dev).
// Akses import.meta.env harus statis (Vite melarang akses dinamis).
const META: Record<string, string | undefined> = {
  SUPABASE_URL: import.meta.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: import.meta.env.SUPABASE_ANON_KEY,
  SUPABASE_PUBLISHABLE_KEY: import.meta.env.SUPABASE_PUBLISHABLE_KEY,
  ADMIN_PASSWORD: import.meta.env.ADMIN_PASSWORD,
  ADMIN_SECRET: import.meta.env.ADMIN_SECRET,
  DEPLOY_HOOK_URL: import.meta.env.DEPLOY_HOOK_URL,
  VERCEL: import.meta.env.VERCEL,
  CMS_DISABLE_LOCAL: import.meta.env.CMS_DISABLE_LOCAL,
  PUBLIC_SITE_URL: import.meta.env.PUBLIC_SITE_URL,
};

function read(key: string): string {
  const proc = (globalThis as any)?.process?.env as Record<string, string | undefined> | undefined;
  const value = proc?.[key] ?? META[key] ?? '';
  return String(value).trim();
}

export const env = (key: string): string => read(key);

export const supabaseConfig = () => {
  const url = env('SUPABASE_URL');
  const key = env('SUPABASE_ANON_KEY') || env('SUPABASE_PUBLISHABLE_KEY');
  return { url, key, ready: Boolean(url && key) };
};

export type CmsBackend = 'supabase' | 'local' | 'none';

/** Supabase bila env tersedia; lokal hanya di mesin dev (di Vercel filesystem read-only). */
export const cmsBackend = (): CmsBackend => {
  if (supabaseConfig().ready) return 'supabase';
  if (env('VERCEL') || env('CMS_DISABLE_LOCAL') === '1') return 'none';
  return 'local';
};

export const localPassword = (): string => env('ADMIN_PASSWORD') || 'valpure-admin';

export const deployHookUrl = (): string => env('DEPLOY_HOOK_URL');
