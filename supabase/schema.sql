-- MutluAn database schema. Run in Supabase SQL Editor after creating a project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do update set full_name = excluded.full_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  price_kurus integer not null default 0 check (price_kurus >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
insert into public.packages (slug,name,description,price_kurus) values
 ('baslangic','Başlangıç','Kişiye özel dijital davetiye',0),
 ('anilar','Anılar','Dijital davetiye ve ortak anı albümü',0),
 ('premium','Premium','Gelişmiş davetiye ve albüm deneyimi',0)
on conflict (slug) do nothing;

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  package_id uuid references public.packages(id),
  slug text unique not null,
  event_type text not null check (event_type in ('dugun','nisan','kina','sunnet','dogum_gunu','diger')),
  template_key text not null,
  host_names text,
  event_date timestamptz,
  venue_name text,
  venue_address text,
  message text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null unique references public.invitations(id) on delete cascade,
  public_token text unique not null default encode(gen_random_bytes(18), 'hex'),
  title text not null default 'Mutlu Anılar',
  upload_enabled boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.media_files (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  uploader_id uuid references auth.users(id) on delete set null,
  object_key text not null,
  media_type text not null check (media_type in ('image','video')),
  moderation_status text not null default 'pending' check (moderation_status in ('pending','approved','rejected')),
  caption text,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  package_id uuid not null references public.packages(id),
  invitation_id uuid references public.invitations(id) on delete set null,
  amount_kurus integer not null check (amount_kurus >= 0),
  currency text not null default 'TRY',
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  provider_reference text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.invitations enable row level security;
alter table public.albums enable row level security;
alter table public.media_files enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Active packages are public" on public.packages;
create policy "Active packages are public" on public.packages for select using (active = true);
drop policy if exists "Owners manage invitations" on public.invitations;
create policy "Owners manage invitations" on public.invitations for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Owners manage albums through invitation" on public.albums;
create policy "Owners manage albums through invitation" on public.albums for all using (exists (select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid())) with check (exists (select 1 from public.invitations i where i.id = invitation_id and i.owner_id = auth.uid()));
drop policy if exists "Owners manage media through album" on public.media_files;
create policy "Owners manage media through album" on public.media_files for all using (exists (select 1 from public.albums a join public.invitations i on i.id = a.invitation_id where a.id = album_id and i.owner_id = auth.uid())) with check (exists (select 1 from public.albums a join public.invitations i on i.id = a.invitation_id where a.id = album_id and i.owner_id = auth.uid()));
drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id);
