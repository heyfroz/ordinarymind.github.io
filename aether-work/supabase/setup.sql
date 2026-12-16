-- ÆTHER shared PDF library: run once in Supabase Dashboard > SQL Editor.
-- Create the first Auth user in Authentication > Users before running the admin INSERT at the bottom.

create extension if not exists pgcrypto;

create table if not exists public.aether_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.aether_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.aether_admins where user_id = auth.uid());
$$;
revoke all on function public.aether_is_admin() from public;
grant execute on function public.aether_is_admin() to anon, authenticated;

create table if not exists public.pdf_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description) <= 400),
  category text not null check (category in ('Felsefe','Metafizik','Bilinç','Kuram')),
  file_name text not null,
  file_path text not null unique,
  public_url text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 52428800),
  mime_type text not null default 'application/pdf' check (mime_type = 'application/pdf'),
  extracted_text text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists pdf_documents_created_at_idx on public.pdf_documents (created_at desc);
create index if not exists pdf_documents_category_idx on public.pdf_documents (category);

alter table public.aether_admins enable row level security;
alter table public.pdf_documents enable row level security;

grant select on public.pdf_documents to anon, authenticated;
grant insert, update, delete on public.pdf_documents to authenticated;
-- Do not grant direct access to aether_admins; the SECURITY DEFINER helper checks membership.

drop policy if exists "Public can read PDF metadata" on public.pdf_documents;
create policy "Public can read PDF metadata" on public.pdf_documents for select to anon, authenticated using (true);
drop policy if exists "Admins can add PDF metadata" on public.pdf_documents;
create policy "Admins can add PDF metadata" on public.pdf_documents for insert to authenticated with check (public.aether_is_admin());
drop policy if exists "Admins can update PDF metadata" on public.pdf_documents;
create policy "Admins can update PDF metadata" on public.pdf_documents for update to authenticated using (public.aether_is_admin()) with check (public.aether_is_admin());
drop policy if exists "Admins can delete PDF metadata" on public.pdf_documents;
create policy "Admins can delete PDF metadata" on public.pdf_documents for delete to authenticated using (public.aether_is_admin());

-- Create a PUBLIC bucket so all visitors can read published PDFs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('aether-pdfs', 'aether-pdfs', true, 52428800, array['application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = array['application/pdf'];

drop policy if exists "Public can read ÆTHER PDFs" on storage.objects;
create policy "Public can read ÆTHER PDFs" on storage.objects for select to anon, authenticated using (bucket_id = 'aether-pdfs');
drop policy if exists "Admins can upload ÆTHER PDFs" on storage.objects;
create policy "Admins can upload ÆTHER PDFs" on storage.objects for insert to authenticated with check (bucket_id = 'aether-pdfs' and public.aether_is_admin());
drop policy if exists "Admins can update ÆTHER PDFs" on storage.objects;
create policy "Admins can update ÆTHER PDFs" on storage.objects for update to authenticated using (bucket_id = 'aether-pdfs' and public.aether_is_admin()) with check (bucket_id = 'aether-pdfs' and public.aether_is_admin());
drop policy if exists "Admins can delete ÆTHER PDFs" on storage.objects;
create policy "Admins can delete ÆTHER PDFs" on storage.objects for delete to authenticated using (bucket_id = 'aether-pdfs' and public.aether_is_admin());

-- After creating your own user in Authentication > Users, replace the email below and run:
-- insert into public.aether_admins (user_id)
-- select id from auth.users where email = 'YOUR-ADMIN-EMAIL' on conflict do nothing;
