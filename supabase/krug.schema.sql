create extension if not exists pgcrypto;
create table if not exists public.krug_circles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Мой круг',
  created_at timestamptz not null default now(),
  unique(owner_id)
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
drop policy if exists "c_read" on public.krug_circles;
drop policy if exists "c_write" on public.krug_circles;
drop policy if exists "c_upd" on public.krug_circles;
drop policy if exists "c_del" on public.krug_circles;
create policy "c_read" on public.krug_circles for select using (auth.uid()=owner_id);
create policy "c_write" on public.krug_circles for insert with check (auth.uid()=owner_id);
create policy "c_upd" on public.krug_circles for update using (auth.uid()=owner_id);
create policy "c_del" on public.krug_circles for delete using (auth.uid()=owner_id);
drop policy if exists "p_read" on public.krug_places;
drop policy if exists "p_write" on public.krug_places;
drop policy if exists "p_upd" on public.krug_places;
drop policy if exists "p_del" on public.krug_places;
create policy "p_read" on public.krug_places for select using (auth.uid()=user_id);
create policy "p_write" on public.krug_places for insert with check (auth.uid()=user_id);
create policy "p_upd" on public.krug_places for update using (auth.uid()=user_id);
create policy "p_del" on public.krug_places for delete using (auth.uid()=user_id);
create index if not exists krug_places_user_idx on public.krug_places(user_id);
create or replace function public.ensure_my_circle() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.krug_circles(owner_id,name) values (new.id,'Мой круг') on conflict (owner_id) do nothing;
  return new;
end $$;
drop trigger if exists krug_on_new_user on auth.users;
create trigger krug_on_new_user after insert on auth.users for each row execute function public.ensure_my_circle();
