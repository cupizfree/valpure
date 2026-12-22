// Guard untuk /valadmin dan /api/valadmin. Halaman publik tetap statis, jadi middleware
// langsung meneruskan request selain rute admin.
import { defineMiddleware } from 'astro:middleware';
import { getAdminUser } from './lib/cms/auth';

const PUBLIC_ADMIN_PATHS = new Set(['/valadmin/login', '/api/valadmin/login']);

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const isAdminPage = pathname === '/valadmin' || pathname.startsWith('/valadmin/');
  const isAdminApi = pathname.startsWith('/api/valadmin/');
  if (!isAdminPage && !isAdminApi) return next();

  const user = await getAdminUser(context);
  context.locals.user = user;

  if (PUBLIC_ADMIN_PATHS.has(pathname)) {
    if (user && pathname === '/valadmin/login') return context.redirect('/valadmin');
    return next();
  }

  if (!user) {
    if (isAdminApi) {
      return new Response(JSON.stringify({ ok: false, error: 'Belum login' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      });
    }
    return context.redirect('/valadmin/login');
  }

  return next();
});
