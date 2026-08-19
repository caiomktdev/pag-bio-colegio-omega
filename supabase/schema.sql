-- Colégio Ômega Links — schema, RLS, storage, seed
-- Cole este arquivo no SQL Editor do Supabase (Dashboard → SQL → New query)

begin;

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.admin_role as enum ('owner', 'editor');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.link_type as enum ('default', 'featured', 'whatsapp', 'external');
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Admin users (ready for extra accounts later)
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.admin_role not null default 'owner',
  display_name text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  logo_url text,
  avatar_url text,
  favicon_url text,
  og_image_url text,
  name text not null default 'Colégio Ômega',
  description text,
  tagline text,
  image_alt text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Links
-- ---------------------------------------------------------------------------
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  url text not null,
  icon text not null default 'link',
  image_url text,
  type public.link_type not null default 'default',
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists links_position_idx on public.links (position);

-- ---------------------------------------------------------------------------
-- Social links
-- ---------------------------------------------------------------------------
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null unique,
  url text not null default '',
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Page settings
-- ---------------------------------------------------------------------------
create table if not exists public.page_settings (
  id uuid primary key default gen_random_uuid(),
  primary_color text not null default '#0586F9',
  secondary_color text not null default '#FFFFFF',
  text_color text not null default '#0F172A',
  card_radius integer not null default 24,
  background_intensity integer not null default 55,
  animation_intensity integer not null default 50,
  background_animation boolean not null default true,
  animation_speed text not null default 'normal',
  particles_enabled boolean not null default true,
  parallax_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Analytics
-- ---------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  link_id uuid references public.links (id) on delete set null,
  social_id uuid references public.social_links (id) on delete set null,
  event_type text not null default 'click',
  device text,
  referrer text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists analytics_created_at_idx on public.analytics_events (created_at desc);
create index if not exists analytics_link_id_idx on public.analytics_events (link_id);

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists links_updated_at on public.links;
create trigger links_updated_at
before update on public.links
for each row execute procedure public.set_updated_at();

drop trigger if exists social_links_updated_at on public.social_links;
create trigger social_links_updated_at
before update on public.social_links
for each row execute procedure public.set_updated_at();

drop trigger if exists page_settings_updated_at on public.page_settings;
create trigger page_settings_updated_at
before update on public.page_settings
for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Admin helper
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- Analytics RPC (admin only)
-- ---------------------------------------------------------------------------
create or replace function public.analytics_summary()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result json;
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  select json_build_object(
    'today', (
      select count(*) from public.analytics_events
      where created_at >= date_trunc('day', now())
    ),
    'last_7_days', (
      select count(*) from public.analytics_events
      where created_at >= now() - interval '7 days'
    ),
    'last_30_days', (
      select count(*) from public.analytics_events
      where created_at >= now() - interval '30 days'
    ),
    'top_links', (
      select coalesce(json_agg(row_to_json(t)), '[]'::json)
      from (
        select
          l.id,
          l.title,
          count(e.id)::int as clicks
        from public.links l
        left join public.analytics_events e
          on e.link_id = l.id
          and e.created_at >= now() - interval '30 days'
        group by l.id, l.title
        order by clicks desc, l.position
        limit 8
      ) t
    ),
    'top_social', (
      select coalesce(json_agg(row_to_json(t)), '[]'::json)
      from (
        select
          s.id,
          s.platform,
          count(e.id)::int as clicks
        from public.social_links s
        left join public.analytics_events e
          on e.social_id = s.id
          and e.created_at >= now() - interval '30 days'
        group by s.id, s.platform
        order by clicks desc
      ) t
    ),
    'by_day', (
      select coalesce(json_agg(row_to_json(t)), '[]'::json)
      from (
        select
          to_char(d.day, 'YYYY-MM-DD') as day,
          count(e.id)::int as clicks
        from generate_series(
          date_trunc('day', now()) - interval '13 days',
          date_trunc('day', now()),
          interval '1 day'
        ) as d(day)
        left join public.analytics_events e
          on e.created_at >= d.day
          and e.created_at < d.day + interval '1 day'
        group by d.day
        order by d.day
      ) t
    )
  ) into result;

  return result;
end;
$$;

grant execute on function public.analytics_summary() to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.links enable row level security;
alter table public.social_links enable row level security;
alter table public.page_settings enable row level security;
alter table public.analytics_events enable row level security;

drop policy if exists "admin users readable by admins" on public.admin_users;
create policy "admin users readable by admins"
  on public.admin_users for select
  to authenticated
  using (public.is_admin());

drop policy if exists "public can read profiles" on public.profiles;
create policy "public can read profiles"
  on public.profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "admins write profiles" on public.profiles;
create policy "admins write profiles"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "public can read active links" on public.links;
create policy "public can read active links"
  on public.links for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "admins write links" on public.links;
create policy "admins write links"
  on public.links for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "public can read active social" on public.social_links;
create policy "public can read active social"
  on public.social_links for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "admins write social" on public.social_links;
create policy "admins write social"
  on public.social_links for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "public can read settings" on public.page_settings;
create policy "public can read settings"
  on public.page_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "admins write settings" on public.page_settings;
create policy "admins write settings"
  on public.page_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "anyone can insert analytics" on public.analytics_events;
create policy "anyone can insert analytics"
  on public.analytics_events for insert
  to anon, authenticated
  with check (true);

drop policy if exists "admins read analytics" on public.analytics_events;
create policy "admins read analytics"
  on public.analytics_events for select
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public read media" on storage.objects;
create policy "public read media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins update media" on storage.objects;
create policy "admins update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Seed (idempotent)
-- ---------------------------------------------------------------------------
insert into public.profiles (id, name, description, tagline, image_alt, logo_url, avatar_url)
select
  '00000000-0000-0000-0000-000000000001',
  'Colégio Ômega',
  'A escola particular número 1 no Enem em toda a região!',
  'Excelência em cada detalhe.',
  'Logo do Colégio Ômega',
  '/logo/logo-colegio-site.webp',
  '/logo/logo-colegio-site.webp'
where not exists (select 1 from public.profiles);

insert into public.page_settings (id)
select '00000000-0000-0000-0000-000000000001'
where not exists (select 1 from public.page_settings);

insert into public.links (id, title, description, url, icon, type, position, is_active)
select * from (values
  ('11111111-1111-1111-1111-111111111001'::uuid, 'Matrículas 2027', 'Garanta a vaga do seu filho', 'https://colegioomegamuriae.com.br/#matriculas', 'graduation-cap', 'featured'::public.link_type, 0, true),
  ('11111111-1111-1111-1111-111111111002'::uuid, 'Fale com o Time Ômega', 'Atendimento rápido pelo WhatsApp', 'https://wa.me/553237214301', 'message-circle', 'whatsapp'::public.link_type, 1, true),
  ('11111111-1111-1111-1111-111111111003'::uuid, 'Conheça o Colégio', 'Proposta pedagógica, estrutura e resultados', 'https://colegioomegamuriae.com.br', 'school', 'default'::public.link_type, 2, true),
  ('11111111-1111-1111-1111-111111111004'::uuid, 'Eventos', 'Agenda e experiências da comunidade Ômega', 'https://colegioomegamuriae.com.br/#eventos', 'calendar', 'default'::public.link_type, 3, true)
) as v(id, title, description, url, icon, type, position, is_active)
where not exists (select 1 from public.links);

insert into public.social_links (id, platform, url, position, is_active)
select * from (values
  ('22222222-2222-2222-2222-222222222001'::uuid, 'whatsapp', 'https://wa.me/553237214301', 0, true),
  ('22222222-2222-2222-2222-222222222002'::uuid, 'instagram', 'https://www.instagram.com/colegioomegamuriae/', 1, true),
  ('22222222-2222-2222-2222-222222222003'::uuid, 'facebook', '', 2, false),
  ('22222222-2222-2222-2222-222222222004'::uuid, 'tiktok', '', 3, false),
  ('22222222-2222-2222-2222-222222222005'::uuid, 'youtube', '', 4, false)
) as v(id, platform, url, position, is_active)
where not exists (select 1 from public.social_links);

commit;
