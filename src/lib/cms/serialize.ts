// Konversi antara dokumen content/cms.json dan baris generik (collection, id, data, sort).
// Dipakai store lokal, script pull/push, dan validasi server. Tanpa dependensi Node/DOM.

import type { CollectionDef } from './config.ts';

export type CmsItem = { id: string; sort: number; data: Record<string, any> };
export type CmsDoc = Record<string, any>;

const INTERNAL_ID = '_id';

export const randomId = (prefix = 'item'): string => {
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}-${hex}`;
};

export const cleanSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function docToItems(def: CollectionDef, doc: CmsDoc): CmsItem[] {
  if (def.singleton) {
    return [{ id: 'main', sort: 0, data: { ...(doc[def.key] ?? {}) } }];
  }
  const arr: Record<string, any>[] = Array.isArray(doc[def.key]) ? doc[def.key] : [];
  return arr.map((raw, index) => {
    const data = { ...raw };
    delete data[INTERNAL_ID];
    const id = def.idField ? String(raw[def.idField] ?? '') : String(raw[INTERNAL_ID] ?? `item-${index + 1}`);
    return { id, sort: index, data };
  });
}

export function itemsToDoc(def: CollectionDef, items: CmsItem[], doc: CmsDoc): CmsDoc {
  const next = { ...doc };
  if (def.singleton) {
    next[def.key] = { ...(items[0]?.data ?? {}) };
    return next;
  }
  const sorted = [...items].sort((a, b) => a.sort - b.sort);
  next[def.key] = sorted.map((it) => {
    const data = { ...it.data };
    if (!def.idField) data[INTERNAL_ID] = it.id;
    return data;
  });
  return next;
}

/** Bentuk baris untuk tabel Supabase: { collection, id, data, sort }. */
export function docToRows(defs: CollectionDef[], doc: CmsDoc): { collection: string; id: string; data: any; sort: number }[] {
  const rows: { collection: string; id: string; data: any; sort: number }[] = [];
  for (const def of defs) {
    for (const item of docToItems(def, doc)) {
      rows.push({ collection: def.key, id: item.id, data: item.data, sort: item.sort });
    }
  }
  return rows;
}

/** Susun ulang dokumen cms.json dari baris Supabase. */
export function rowsToDoc(defs: CollectionDef[], rows: { collection: string; id: string; data: any; sort?: number }[], base: CmsDoc = {}): CmsDoc {
  let doc: CmsDoc = { ...base };
  for (const def of defs) {
    const items: CmsItem[] = rows
      .filter((r) => r.collection === def.key)
      .map((r) => ({ id: r.id, sort: r.sort ?? 0, data: r.data ?? {} }))
      .sort((a, b) => a.sort - b.sort);
    if (def.singleton && items.length === 0) continue;
    doc = itemsToDoc(def, items, doc);
  }
  return doc;
}
