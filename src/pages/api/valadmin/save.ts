import type { APIRoute } from 'astro';
import { collectionByKey } from '../../../lib/cms/config';
import { cleanSlug, randomId } from '../../../lib/cms/serialize';
import { getStore } from '../../../lib/cms/store';

export const prerender = false;

const parseRows = (raw: string, subfields: { name: string }[]): Record<string, string>[] => {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Format baris tidak valid.');
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((row) => {
      const out: Record<string, string> = {};
      for (const sf of subfields) out[sf.name] = String((row as any)?.[sf.name] ?? '').trim();
      return out;
    })
    .filter((row) => Object.values(row).some((v) => v !== ''));
};

export const POST: APIRoute = async (context) => {
  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return context.redirect('/valadmin?error=form');
  }

  const collection = String(form.get('collection') ?? '');
  const def = collectionByKey(collection);
  if (!def) return context.redirect('/valadmin?error=koleksi');

  const originalId = String(form.get('originalId') ?? '');
  const backToNew = `/valadmin/${collection}/new`;

  try {
    const data: Record<string, any> = {};
    for (const field of def.fields) {
      const raw = String(form.get(field.name) ?? '');
      switch (field.type) {
        case 'lines':
          data[field.name] = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
          break;
        case 'rows':
          data[field.name] = parseRows(raw, field.subfields ?? []);
          break;
        default:
          data[field.name] = raw.trim();
      }
      if (field.required) {
        const value = data[field.name];
        const empty = Array.isArray(value) ? value.length === 0 : !value;
        if (empty) {
          const target = originalId ? `/valadmin/${collection}/${encodeURIComponent(originalId)}` : backToNew;
          return context.redirect(`${target}?error=${encodeURIComponent(`${field.label} wajib diisi`)}`);
        }
      }
    }

    let id = originalId;
    if (def.singleton) {
      id = 'main';
    } else if (def.idField) {
      id = cleanSlug(String(data[def.idField] ?? ''));
      if (!id) {
        const target = originalId ? `/valadmin/${collection}/${encodeURIComponent(originalId)}` : backToNew;
        return context.redirect(`${target}?error=${encodeURIComponent('Slug tidak valid')}`);
      }
      data[def.idField] = id;
    } else if (!id) {
      id = randomId(collection.slice(0, 3));
    }

    const store = getStore(context);
    await store.put(collection, id, data);
    if (originalId && originalId !== id) {
      await store.remove(collection, originalId);
    }

    return context.redirect(`/valadmin/${collection}?saved=${encodeURIComponent(id)}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan';
    const target = originalId ? `/valadmin/${collection}/${encodeURIComponent(originalId)}` : backToNew;
    return context.redirect(`${target}?error=${encodeURIComponent(message)}`);
  }
};
