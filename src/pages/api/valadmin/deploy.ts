import type { APIRoute } from 'astro';
import { deployHookUrl } from '../../../lib/cms/env';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  const hook = deployHookUrl();
  if (!hook) return context.redirect('/valadmin?deploy=unset');
  try {
    const res = await fetch(hook, { method: 'POST' });
    return context.redirect(`/valadmin?deploy=${res.ok ? 'ok' : 'fail'}`);
  } catch {
    return context.redirect('/valadmin?deploy=fail');
  }
};
