// Sesi admin: mode lokal pakai cookie HMAC, mode Supabase pakai cookie @supabase/ssr.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServerClient } from '@supabase/ssr';
import type { APIContext } from 'astro';
import { cmsBackend, env, localPassword, supabaseConfig } from './env';

export type AdminUser = { email: string; mode: 'local' | 'supabase' };

const COOKIE = 'vp_cms';
const MAX_AGE = 7 * 24 * 3600;

const secret = (): string => env('ADMIN_SECRET') || localPassword() || 'valpure-local-secret';

const b64url = (input: string): string => Buffer.from(input, 'utf8').toString('base64url');

const sign = (payload: string): string => createHmac('sha256', secret()).update(payload).digest('base64url');

export const createLocalToken = (): string => {
  const payload = b64url(JSON.stringify({ sub: 'admin', exp: Date.now() + MAX_AGE * 1000 }));
  return `${payload}.${sign(payload)}`;
};

export const verifyLocalToken = (token: string | undefined): boolean => {
  if (!token) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = sign(payload);
  if (expected.length !== signature.length) return false;
  try {
    if (!timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return false;
  } catch {
    return false;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
};

export const setLocalSession = (context: APIContext): void => {
  context.cookies.set(COOKIE, createLocalToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: context.url.protocol === 'https:',
    path: '/',
    maxAge: MAX_AGE,
  });
};

export const clearLocalSession = (context: APIContext): void => {
  context.cookies.delete(COOKIE, { path: '/' });
};

export const checkLocalPassword = (password: string): boolean => {
  const expected = localPassword();
  if (!password) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
};

function parseCookies(header: string): { name: string; value: string }[] {
  if (!header) return [];
  return header.split(';').map((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return { name: part.trim(), value: '' };
    return { name: part.slice(0, idx).trim(), value: decodeURIComponent(part.slice(idx + 1).trim()) };
  }).filter((c) => c.name);
}

/** Supabase client sisi server yang membaca/menulis cookie sesi admin. */
export const createSupabaseServerClient = (context: APIContext) => {
  const { url, key } = supabaseConfig();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => parseCookies(context.request.headers.get('cookie') ?? ''),
      setAll: (list) => {
        for (const { name, value, options } of list) {
          context.cookies.set(name, value, {
            ...(options as Record<string, any>),
            path: options?.path ?? '/',
          });
        }
      },
    },
  });
};

export const getAdminUser = async (context: APIContext): Promise<AdminUser | null> => {
  const backend = cmsBackend();
  if (backend === 'local') {
    const token = context.cookies.get(COOKIE)?.value;
    return verifyLocalToken(token) ? { email: 'admin@lokal', mode: 'local' } : null;
  }
  if (backend === 'supabase') {
    try {
      const supabase = createSupabaseServerClient(context);
      const { data } = await supabase.auth.getUser();
      const email = data.user?.email;
      return email ? { email, mode: 'supabase' } : null;
    } catch {
      return null;
    }
  }
  return null;
};
