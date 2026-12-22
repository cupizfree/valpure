import type { APIRoute } from 'astro';
import { cmsBackend } from '../../../lib/cms/env';
import { checkLocalPassword, createSupabaseServerClient, setLocalSession } from '../../../lib/cms/auth';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const backend = cmsBackend();
  if (backend === 'none') return context.redirect('/valadmin/login?error=setup');

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return context.redirect('/valadmin/login?error=1');
  }

  const password = String(form.get('password') ?? '');

  if (backend === 'local') {
    if (!checkLocalPassword(password)) return context.redirect('/valadmin/login?error=1');
    setLocalSession(context);
    return context.redirect('/valadmin');
  }

  const email = String(form.get('email') ?? '').trim();
  if (!email || !password) return context.redirect('/valadmin/login?error=1');
  try {
    const supabase = createSupabaseServerClient(context);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return context.redirect('/valadmin/login?error=1');
  } catch {
    return context.redirect('/valadmin/login?error=1');
  }
  return context.redirect('/valadmin');
};
