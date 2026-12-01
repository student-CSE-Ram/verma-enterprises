-- =============================================================================
-- Migration: Editable Contact & Social Connecting Links (`public.site_settings`)
-- Run this in Supabase Dashboard -> SQL Editor (safe to re-run)
-- =============================================================================

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  phone text not null default '+91 95571 60490',
  whatsapp_number text not null default '919557160490',
  email text default '',
  facebook_url text default '',
  instagram_url text default '',
  youtube_url text default '',
  linkedin_url text default '',
  google_maps_url text default 'https://www.google.com/maps/place/Verma+Enterprises/@30.2932386,78.0174099,17z/data=!3m1!4b1!4m6!3m5!1s0x39092bc061747a01:0xe4ee9f75b22f27f4!8m2!3d30.2932386!4d78.0174099!16s%2Fg%2F11p320j87n',
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Allow public read of site settings" on public.site_settings;
create policy "Allow public read of site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow authenticated insert of site settings" on public.site_settings;
create policy "Allow authenticated insert of site settings"
  on public.site_settings
  for insert
  to authenticated
  with check (id = 1);

drop policy if exists "Allow authenticated update of site settings" on public.site_settings;
create policy "Allow authenticated update of site settings"
  on public.site_settings
  for update
  to authenticated
  using (id = 1)
  with check (id = 1);

revoke all on table public.site_settings from anon, authenticated;
grant select on table public.site_settings to anon;
grant select, insert, update on table public.site_settings to authenticated;

insert into public.site_settings (
  id,
  phone,
  whatsapp_number,
  email,
  facebook_url,
  instagram_url,
  youtube_url,
  linkedin_url,
  google_maps_url
)
values (
  1,
  '+91 95571 60490',
  '919557160490',
  '',
  '',
  '',
  '',
  '',
  'https://www.google.com/maps/place/Verma+Enterprises/@30.2932386,78.0174099,17z/data=!3m1!4b1!4m6!3m5!1s0x39092bc061747a01:0xe4ee9f75b22f27f4!8m2!3d30.2932386!4d78.0174099!16s%2Fg%2F11p320j87n'
)
on conflict (id) do nothing;
