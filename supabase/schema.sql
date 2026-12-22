-- Skema CMS VAL Beauty & Slimming untuk Supabase.
-- Jalankan sekali di Supabase Dashboard -> SQL Editor (atau `supabase db push`).
-- Isi tabel: satu baris = satu item konten (collection + id + data JSONB).
-- Akses: publik boleh SELECT (dipakai build / pull), tulis hanya user login (admin).

create table if not exists public.cms_content (
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  sort bigint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

alter table public.cms_content enable row level security;

drop policy if exists "cms_public_read" on public.cms_content;
create policy "cms_public_read"
  on public.cms_content
  for select
  using (true);

drop policy if exists "cms_admin_write" on public.cms_content;
create policy "cms_admin_write"
  on public.cms_content
  for all
  to authenticated
  using (true)
  with check (true);

-- Bucket Storage untuk gambar yang diunggah lewat admin.
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects
  for select
  using (bucket_id = 'media');

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'media');

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'media');

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'media');
