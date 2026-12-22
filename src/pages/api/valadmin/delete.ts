import type { APIRoute } from 'astro';
import { collectionByKey } from '../../../lib/cms/config';
import { getStore } from '../../../lib/cms/store';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return context.redirect('/valadmin?error=form');
  }
  const collection = String(form.get('collection') ?? '');
  const id = String(form.get('id') ?? '');
  const def = collectionByKey(collection);
  if (!def || def.singleton || !id) return context.redirect('/valadmin?error=koleksi');

  try {
    const store = getStore(context);
    await store.remove(collection, id);
    return context.redirect(`/valadmin/${collection}?deleted=1`);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghapus';
    return context.redirect(`/valadmin/${collection}?error=${encodeURIComponent(message)}`);
  }
};
