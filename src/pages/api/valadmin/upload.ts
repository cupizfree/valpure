import type { APIRoute } from 'astro';
import { getStore } from '../../../lib/cms/store';

export const prerender = false;

const MAX_BYTES = 5 * 1024 * 1024;
const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export const POST: APIRoute = async (context) => {
  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return json({ ok: false, error: 'Form tidak valid' }, 400);
  }

  const file = form.get('file');
  if (!(file instanceof File)) return json({ ok: false, error: 'File tidak ditemukan' }, 400);

  const ext = EXT_BY_TYPE[file.type];
  if (!ext) return json({ ok: false, error: 'Format harus JPG, PNG, WebP, GIF, atau AVIF' }, 400);
  if (file.size === 0) return json({ ok: false, error: 'File kosong' }, 400);
  if (file.size > MAX_BYTES) return json({ ok: false, error: 'Ukuran maksimal 5 MB' }, 400);

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const store = getStore(context);
    const { url } = await store.upload({ bytes, ext, contentType: file.type });
    return json({ ok: true, url });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload gagal';
    return json({ ok: false, error: message }, 500);
  }
};
