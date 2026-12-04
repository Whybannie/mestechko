-- Месте4ко · Круг. Запускать в Supabase: SQL Editor -> New query -> вставить -> Run.
-- Включает таблицы и политики, чтобы каждый видел только свой круг.

create extension if not exists pgcrypto;

create table if not exists public.krug_circles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Мой круг',
  created_at timestamptz not null default now()
);

create table if not exists public.krug_places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  place_id text not null,
  city text,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id, place_id)
);

alter table public.krug_circles enable row level security;
alter table public.krug_places enable row level security;

drop policy if exists "круги только свои читать" on public.krug_circles;
drop policy if exists "круги только свои писать" on public.krug_circles;
drop policy if exists "круги только свои менять" on public.krug_circles;
drop policy if exists "круги только свои удалять" on public.krug_circles;
create policy "круги только свои читать"  on public.krug_circles for select using (auth.uid() = owner_id);
create policy "круги только свои писать"  on public.krug_circles for insert with check (auth.uid() = owner_id);
create policy "круги только свои менять"  on public.krug_circles for update using (auth.uid() = owner_id);
create policy "круги только свои удалять" on public.krug_circles for delete using (auth.uid() = owner_id);

drop policy if exists "места круга читать свои" on public.krug_places;
drop policy if exists "места круга добавлять свои" on public.krug_places;
drop policy if exists "места круга менять свои" on public.krug_places;
drop policy if exists "места круга удалять свои" on public.krug_places;
create policy "места круга читать свои"   on public.krug_places for select using (auth.uid() = user_id);
create policy "места круга добавлять свои" on public.krug_places for insert with check (auth.uid() = user_id);
create policy "места круга менять свои"   on public.krug_places for update using (auth.uid() = user_id);
create policy "места круга удалять свои"   on public.krug_places for delete using (auth.uid() = user_id);

-- авто-создание круга при первом входе
create or replace function public.ensure_my_circle() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.krug_circles(owner_id) values (new.id)
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists krug_on_new_user on auth.users;
create trigger krug_on_new_user after insert on auth.users for each row execute function public.ensure_my_circle();
