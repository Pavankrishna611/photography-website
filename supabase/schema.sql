-- ============================================================================
-- Justin Dev Photography — Supabase Database & Storage Schema
-- Follows Supabase RLS & Postgres security best practices:
--   - No SECURITY DEFINER functions exposed in `public`
--   - `(select auth.uid())` wrapped for initplan performance
--   - Explicit role targeting (`TO anon` / `TO authenticated`) + explicit GRANTs
--   - Non-overlapping permissive policies (separate INSERT/UPDATE/DELETE)
-- ============================================================================

-- 1. Admin allowlist (only users listed here can read enquiries or edit content)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

drop policy if exists "admin_users_self_select" on public.admin_users;
create policy "admin_users_self_select"
  on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Drop legacy helper if an earlier version of this script was run
drop function if exists public.is_admin();

-- 2. Site Settings (singleton row: id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_name text not null default 'Justin Dev Photography',
  brand_discipline text not null default 'Photography',
  brand_tagline text not null default 'Capturing Moments. Creating Memories.',
  whatsapp_number text not null default 'WHATSAPP_NUMBER_TO_BE_ADDED',
  location text not null default 'Rajamahendravaram, Andhra Pradesh',
  coverage text not null default 'Andhra Pradesh & Telangana',
  hero_image_url text not null default '/media/hero/mandap-courtyard.jpg',
  floral_bg_url text not null default '/media/hero/frames-floral-bg.jpg',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;

drop policy if exists "site_settings_public_read" on public.site_settings;
drop policy if exists "site_settings_admin_write" on public.site_settings;
drop policy if exists "site_settings_admin_insert" on public.site_settings;
drop policy if exists "site_settings_admin_update" on public.site_settings;
drop policy if exists "site_settings_admin_delete" on public.site_settings;

create policy "site_settings_public_read"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

create policy "site_settings_admin_insert"
  on public.site_settings
  for insert
  to authenticated
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "site_settings_admin_update"
  on public.site_settings
  for update
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "site_settings_admin_delete"
  on public.site_settings
  for delete
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

-- 3. Photos (Chapters 03, 04, 06, 08)
create table if not exists public.photos (
  id text primary key,
  section text not null check (section in ('frames', 'portfolio', 'prewedding', 'about')),
  category text not null default '',
  title text not null default '',
  caption text not null default '',
  alt text not null default '',
  src text not null,
  width integer not null default 1200,
  height integer not null default 800,
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists photos_section_order_idx
  on public.photos (section, sort_order, created_at);

alter table public.photos enable row level security;

grant select on public.photos to anon, authenticated;
grant insert, update, delete on public.photos to authenticated;

drop policy if exists "photos_public_read" on public.photos;
drop policy if exists "photos_admin_write" on public.photos;
drop policy if exists "photos_admin_insert" on public.photos;
drop policy if exists "photos_admin_update" on public.photos;
drop policy if exists "photos_admin_delete" on public.photos;

create policy "photos_public_read"
  on public.photos
  for select
  to anon, authenticated
  using (true);

create policy "photos_admin_insert"
  on public.photos
  for insert
  to authenticated
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "photos_admin_update"
  on public.photos
  for update
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "photos_admin_delete"
  on public.photos
  for delete
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

-- 4. Films (Chapter 05)
create table if not exists public.films (
  id text primary key,
  category text not null default 'wedding-highlights',
  title text not null,
  description text not null default '',
  src text not null default '',
  poster text not null default '',
  youtube_url text,
  width integer not null default 1280,
  height integer not null default 720,
  duration_seconds integer not null default 8,
  sort_order integer not null default 0,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists films_category_order_idx
  on public.films (category, sort_order, created_at);

alter table public.films enable row level security;

grant select on public.films to anon, authenticated;
grant insert, update, delete on public.films to authenticated;

drop policy if exists "films_public_read" on public.films;
drop policy if exists "films_admin_write" on public.films;
drop policy if exists "films_admin_insert" on public.films;
drop policy if exists "films_admin_update" on public.films;
drop policy if exists "films_admin_delete" on public.films;

create policy "films_public_read"
  on public.films
  for select
  to anon, authenticated
  using (true);

create policy "films_admin_insert"
  on public.films
  for insert
  to authenticated
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "films_admin_update"
  on public.films
  for update
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "films_admin_delete"
  on public.films
  for delete
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

-- 5. Photography Services (Chapter 07)
create table if not exists public.services (
  id text primary key,
  order_index integer not null default 1,
  title text not null,
  description text not null default '',
  detail text,
  image_url text,
  image_alt text not null default '',
  is_placeholder boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists services_order_idx on public.services (order_index);

alter table public.services enable row level security;

grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;

drop policy if exists "services_public_read" on public.services;
drop policy if exists "services_admin_write" on public.services;
drop policy if exists "services_admin_insert" on public.services;
drop policy if exists "services_admin_update" on public.services;
drop policy if exists "services_admin_delete" on public.services;

create policy "services_public_read"
  on public.services
  for select
  to anon, authenticated
  using (true);

create policy "services_admin_insert"
  on public.services
  for insert
  to authenticated
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "services_admin_update"
  on public.services
  for update
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "services_admin_delete"
  on public.services
  for delete
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

-- 6. Enquiries (Chapter 09)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  phone text not null check (char_length(trim(phone)) between 7 and 30),
  event_type text not null default '',
  event_type_label text not null default '',
  event_date date,
  location text not null default '',
  message text not null default '',
  status text not null default 'new'
    check (status in ('new', 'contacted', 'booked', 'archived')),
  source_page text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

alter table public.enquiries enable row level security;

revoke all on public.enquiries from anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;

drop policy if exists "enquiries_public_insert" on public.enquiries;
drop policy if exists "enquiries_admin_select" on public.enquiries;
drop policy if exists "enquiries_admin_update" on public.enquiries;
drop policy if exists "enquiries_admin_delete" on public.enquiries;

-- Public visitors can submit new enquiries (forced to status 'new'; cannot read others')
create policy "enquiries_public_insert"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (status = 'new');

-- Only studio admins can read, update status, or delete enquiries
create policy "enquiries_admin_select"
  on public.enquiries
  for select
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "enquiries_admin_update"
  on public.enquiries
  for update
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "enquiries_admin_delete"
  on public.enquiries
  for delete
  to authenticated
  using (
    exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

-- 7. Public Storage Bucket for uploaded photography & posters
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media_public_read" on storage.objects;
drop policy if exists "media_admin_insert" on storage.objects;
drop policy if exists "media_admin_update" on storage.objects;
drop policy if exists "media_admin_delete" on storage.objects;

create policy "media_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

create policy "media_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "media_admin_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  )
  with check (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );

create policy "media_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'media'
    and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  );
