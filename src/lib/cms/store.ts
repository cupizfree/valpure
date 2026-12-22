// Abstraksi penyimpanan konten:
// - mode 'local'    -> content/cms.json + public/uploads (hanya untuk dev)
// - mode 'supabase' -> tabel cms_content + bucket Storage "media"
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { APIContext } from 'astro';
import { collectionByKey, type CollectionDef } from './config';
import { docToItems, itemsToDoc, randomId, type CmsDoc, type CmsItem } from './serialize';
import { cmsBackend, env, supabaseConfig } from './env';
import { createSupabaseServerClient } from './auth';

export type MediaItem = { url: string; name: string };

export type UploadFile = { bytes: Uint8Array; ext: string; contentType: string };

export interface Store {
  backend: 'local' | 'supabase';
  list(collection: string): Promise<CmsItem[]>;
  get(collection: string, id: string): Promise<CmsItem | null>;
  put(collection: string, id: string, data: Record<string, any>): Promise<void>;
  remove(collection: string, id: string): Promise<void>;
  upload(file: UploadFile): Promise<{ url: string }>;
  media(): Promise<MediaItem[]>;
}

export const CMS_FILE = path.join(process.cwd(), 'content', 'cms.json');
const LOCAL_UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
const SUPABASE_BUCKET = 'media';

const defOrThrow = (collection: string): CollectionDef => {
  const def = collectionByKey(collection);
  if (!def) throw new Error(`Koleksi tidak dikenal: ${collection}`);
  return def;
};

/* ------------------------------ local store ------------------------------ */

async function readDoc(): Promise<CmsDoc> {
  const raw = await readFile(CMS_FILE, 'utf8');
  return JSON.parse(raw) as CmsDoc;
}

async function writeDoc(doc: CmsDoc): Promise<void> {
  const tmp = `${CMS_FILE}.${randomId('tmp')}`;
  await writeFile(tmp, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  await rename(tmp, CMS_FILE);
}

const localStore: Store = {
  backend: 'local',

  async list(collection) {
    const def = defOrThrow(collection);
    return docToItems(def, await readDoc());
  },

  async get(collection, id) {
    const items = await this.list(collection);
    return items.find((it) => it.id === id) ?? null;
  },

  async put(collection, id, data) {
    const def = defOrThrow(collection);
    const doc = await readDoc();
    const items = docToItems(def, doc);
    const index = items.findIndex((it) => it.id === id);
    if (index >= 0) {
      items[index] = { ...items[index], data };
    } else {
      items.push({ id, data, sort: Date.now() });
    }
    await writeDoc(itemsToDoc(def, items, doc));
  },

  async remove(collection, id) {
    const def = defOrThrow(collection);
    const doc = await readDoc();
    const items = docToItems(def, doc).filter((it) => it.id !== id);
    await writeDoc(itemsToDoc(def, items, doc));
  },

  async upload(file) {
    await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    const safe = randomId('img');
    const filename = `${safe}.${file.ext}`;
    await writeFile(path.join(LOCAL_UPLOAD_DIR, filename), file.bytes);
    return { url: `/uploads/${filename}` };
  },

  async media() {
    try {
      const files = await readdir(LOCAL_UPLOAD_DIR);
      const images = files.filter((f) => /\.(jpe?g|png|webp|gif|avif|svg)$/i.test(f)).sort().reverse();
      return images.map((name) => ({ name, url: `/uploads/${name}` }));
    } catch {
      return [];
    }
  },
};

/* ----------------------------- supabase store ---------------------------- */

function supabaseStore(context: APIContext): Store {
  const supabase = createSupabaseServerClient(context);

  return {
    backend: 'supabase',

    async list(collection) {
      defOrThrow(collection);
      const { data, error } = await supabase
        .from('cms_content')
        .select('id,data,sort')
        .eq('collection', collection)
        .order('sort', { ascending: true });
      if (error) throw new Error(`Gagal membaca ${collection}: ${error.message}`);
      return (data ?? []).map((row: any) => ({ id: row.id, sort: row.sort ?? 0, data: row.data ?? {} }));
    },

    async get(collection, id) {
      defOrThrow(collection);
      const { data, error } = await supabase
        .from('cms_content')
        .select('id,data,sort')
        .eq('collection', collection)
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(`Gagal membaca ${collection}/${id}: ${error.message}`);
      return data ? { id: data.id, sort: data.sort ?? 0, data: data.data ?? {} } : null;
    },

    async put(collection, id, data) {
      const def = defOrThrow(collection);
      const existing = await this.get(collection, id);
      const row = {
        collection,
        id,
        data,
        sort: existing?.sort ?? Date.now(),
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from('cms_content').upsert(row, { onConflict: 'collection,id' });
      if (error) throw new Error(`Gagal menyimpan ${def.label}: ${error.message}`);
    },

    async remove(collection, id) {
      const { error } = await supabase.from('cms_content').delete().eq('collection', collection).eq('id', id);
      if (error) throw new Error(`Gagal menghapus: ${error.message}`);
    },

    async upload(file) {
      const filename = `${randomId('img')}.${file.ext}`;
      const objectPath = `uploads/${filename}`;
      const { error } = await supabase.storage.from(SUPABASE_BUCKET).upload(objectPath, file.bytes, {
        contentType: file.contentType,
        upsert: false,
      });
      if (error) throw new Error(`Upload gagal: ${error.message}`);
      const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(objectPath);
      return { url: data.publicUrl };
    },

    async media() {
      const { data, error } = await supabase.storage.from(SUPABASE_BUCKET).list('uploads', {
        limit: 200,
        sortBy: { column: 'created_at', order: 'desc' },
      });
      if (error || !data) return [];
      return data
        .filter((f: any) => /\.(jpe?g|png|webp|gif|avif|svg)$/i.test(f.name))
        .map((f: any) => {
          const { data: pub } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(`uploads/${f.name}`);
          return { name: f.name, url: pub.publicUrl };
        });
    },
  };
}

/* --------------------------------- factory -------------------------------- */

export function getStore(context: APIContext): Store {
  const backend = cmsBackend();
  if (backend === 'supabase') return supabaseStore(context);
  if (backend === 'local') return localStore;
  throw new Error(
    'CMS belum dikonfigurasi. Set SUPABASE_URL dan SUPABASE_ANON_KEY di environment Vercel, atau jalankan di mesin lokal untuk mode file.',
  );
}

export const siteUrl = (): string => env('PUBLIC_SITE_URL') || 'https://valbeauty.web.id';
