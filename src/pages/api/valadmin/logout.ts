import type { APIRoute } from 'astro';
import { cmsBackend } from '../../../lib/cms/env';
import { clearLocalSession, createSupabaseServerClient } from '../../../lib/cms/auth';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  if (cmsBackend() === 'supabase') {
    try {
      const supabase = createSupabaseServerClient(context);
      await supabase.auth.signOut();
    } catch {
      // abaikan - cookie tetap dibersihkan di bawah
    }
  } else {
    clearLocalSession(context);
  }
  for (const name of ['sb-access-token', 'sb-refresh-token']) {
    context.cookies.delete(name, { path: '/' });
  }
  return context.redirect('/valadmin/login?logout=1');
};
