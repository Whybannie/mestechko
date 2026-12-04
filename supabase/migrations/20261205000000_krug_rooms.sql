-- Месте4ко · «Круг»: комната на двоих.
-- Применить: Supabase -> SQL Editor -> New query -> вставить весь файл -> Run.
-- И включить: Authentication -> Sign In / Providers -> Allow anonymous sign-ins.
-- Старый supabase/krug.schema.sql (личный круг) этот файл не трогает.
--
-- Принцип: у таблиц включён RLS и НЕТ ни одной политики, прямой доступ из браузера
-- закрыт полностью. Всё идёт через функции ниже, каждая проверяет auth.uid().

create table if not exists public.krug_rooms (
  id          uuid primary key default gen_random_uuid(),
  invite_hash bytea not null unique,                -- sha256 от токена, сам токен не хранится
  state       jsonb not null default '{}'::jsonb,   -- город, дата, время, повод, компромиссы
  version     integer not null default 1,           -- растёт при смене условий, старые согласия сгорают
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '30 days'
);

create table if not exists public.krug_members (
  room_id          uuid not null references public.krug_rooms(id) on delete cascade,
  user_id          uuid not null references auth.users(id) on delete cascade,
  slot             text not null check (slot in ('a','b')),
  wishes           jsonb,                           -- null = ещё не заполнил
  approved_version integer,                         -- согласие с планом конкретной версии
  approved_places  text[],                          -- какой план согласован (id мест из каталога)
  feedback         text check (feedback in ('yes','no')),
  joined_at        timestamptz not null default now(),
  primary key (room_id, user_id),
  unique (room_id, slot)
);

create index if not exists krug_members_user_idx  on public.krug_members (user_id);
create index if not exists krug_rooms_expires_idx on public.krug_rooms (expires_at);

alter table public.krug_rooms   enable row level security;
alter table public.krug_members enable row level security;
revoke all on public.krug_rooms, public.krug_members from public, anon, authenticated;

-- ---------- внутренние помощники (из браузера не вызываются) ----------

create or replace function public.krug__uid() returns uuid
language plpgsql stable set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'KRUG_AUTH'; end if;
  return u;
end $$;

create or replace function public.krug__hash(p_token text) returns bytea
language plpgsql immutable set search_path = '' as $$
begin
  if p_token is null or p_token !~ '^[A-Za-z0-9_-]{22,64}$' then raise exception 'KRUG_NOT_FOUND'; end if;
  return pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8'));
end $$;

-- оставляем только разрешённые ключи и ограничиваем размер
create or replace function public.krug__pick(p jsonb, p_keys text[]) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare r jsonb;
begin
  if p is null then return '{}'::jsonb; end if;
  if pg_catalog.jsonb_typeof(p) <> 'object' or pg_catalog.octet_length(p::text) > 4000 then
    raise exception 'KRUG_BAD_DATA';
  end if;
  select coalesce(pg_catalog.jsonb_object_agg(e.key, e.value), '{}'::jsonb) into r
    from pg_catalog.jsonb_each(p) e where e.key = any(p_keys);
  return r;
end $$;

-- находит комнату, проверяет участие и срок, блокирует строку на время изменения
create or replace function public.krug__member(p_room uuid) returns text
language plpgsql volatile set search_path = '' as $$
declare s text; u uuid := public.krug__uid();
begin
  perform 1 from public.krug_rooms r where r.id = p_room and r.expires_at > now() for update;
  if not found then raise exception 'KRUG_NOT_FOUND'; end if;
  select m.slot into s from public.krug_members m where m.room_id = p_room and m.user_id = u;
  if s is null then raise exception 'KRUG_NOT_FOUND'; end if;   -- чужим не говорим, что комната есть
  return s;
end $$;

create or replace function public.krug__view(p_room uuid) returns jsonb
language plpgsql stable set search_path = '' as $$
declare u uuid := public.krug__uid(); res jsonb;
begin
  select pg_catalog.jsonb_build_object(
    'id', r.id, 'version', r.version, 'state', r.state,
    'updated_at', r.updated_at, 'expires_at', r.expires_at,
    'me', (select m.slot from public.krug_members m where m.room_id = r.id and m.user_id = u),
    'members', (select coalesce(pg_catalog.jsonb_object_agg(m.slot, pg_catalog.jsonb_build_object(
        'wishes', m.wishes,
        'approved', case when m.approved_version = r.version then pg_catalog.to_jsonb(m.approved_places) end,
        'feedback', case when m.user_id = u then m.feedback end
      )), '{}'::jsonb) from public.krug_members m where m.room_id = r.id)
  ) into res from public.krug_rooms r where r.id = p_room;
  return res;
end $$;

-- ---------- то, что вызывает сайт ----------

create or replace function public.krug_create(p_token text, p_state jsonb, p_wishes jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.krug__uid(); h bytea := public.krug__hash(p_token); rid uuid;
begin
  delete from public.krug_rooms where expires_at < now();      -- уборка просроченных
  -- повтор того же запроса (двойное нажатие) возвращает ту же комнату
  select r.id into rid from public.krug_rooms r
    join public.krug_members m on m.room_id = r.id and m.user_id = u
    where r.invite_hash = h;
  if rid is not null then return public.krug__view(rid); end if;
  if (select count(*) from public.krug_members m where m.user_id = u and m.slot = 'a'
        and m.joined_at > now() - interval '1 day') >= 20 then
    raise exception 'KRUG_LIMIT';
  end if;
  insert into public.krug_rooms (invite_hash, state)
    values (h, public.krug__pick(p_state, array['city','date','time','occasion','compromise']))
    returning id into rid;
  insert into public.krug_members (room_id, user_id, slot, wishes)
    values (rid, u, 'a', public.krug__pick(p_wishes, array['budget','total','setting','mood','acts','avoid','area','note','hours']));
  return public.krug__view(rid);
end $$;

create or replace function public.krug_join(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.krug__uid(); h bytea := public.krug__hash(p_token); rid uuid;
begin
  select r.id into rid from public.krug_rooms r where r.invite_hash = h and r.expires_at > now() for update;
  if rid is null then raise exception 'KRUG_NOT_FOUND'; end if;
  if exists (select 1 from public.krug_members m where m.room_id = rid and m.user_id = u) then
    return public.krug__view(rid);
  end if;
  if exists (select 1 from public.krug_members m where m.room_id = rid and m.slot = 'b') then
    raise exception 'KRUG_FULL';
  end if;
  insert into public.krug_members (room_id, user_id, slot) values (rid, u, 'b');
  update public.krug_rooms set updated_at = now(), expires_at = now() + interval '30 days' where id = rid;
  return public.krug__view(rid);
end $$;

create or replace function public.krug_get(p_room uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.krug__uid();
begin
  if not exists (select 1 from public.krug_members m join public.krug_rooms r on r.id = m.room_id
                 where m.room_id = p_room and m.user_id = u and r.expires_at > now()) then
    raise exception 'KRUG_NOT_FOUND';
  end if;
  return public.krug__view(p_room);
end $$;

-- p_state: общие условия (может менять любой из двоих); p_wishes: только свои пожелания
create or replace function public.krug_update(p_room uuid, p_state jsonb default null, p_wishes jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.krug__uid(); changed boolean := false; n int;
begin
  perform public.krug__member(p_room);
  if p_state is not null then
    update public.krug_rooms r
       set state = r.state || public.krug__pick(p_state, array['city','date','time','occasion','compromise'])
     where r.id = p_room
       and r.state is distinct from r.state || public.krug__pick(p_state, array['city','date','time','occasion','compromise']);
    get diagnostics n = row_count; changed := n > 0;
  end if;
  if p_wishes is not null then
    update public.krug_members m
       set wishes = public.krug__pick(p_wishes, array['budget','total','setting','mood','acts','avoid','area','note','hours'])
     where m.room_id = p_room and m.user_id = u
       and m.wishes is distinct from public.krug__pick(p_wishes, array['budget','total','setting','mood','acts','avoid','area','note','hours']);
    get diagnostics n = row_count; changed := changed or n > 0;
  end if;
  if changed then
    update public.krug_rooms set version = version + 1, updated_at = now(),
      expires_at = now() + interval '30 days' where id = p_room;
  end if;
  return public.krug__view(p_room);
end $$;

-- p_places = null снимает своё согласие
create or replace function public.krug_approve(p_room uuid, p_version int, p_places text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.krug__uid();
begin
  perform public.krug__member(p_room);
  if p_places is not null then
    if (select r.version from public.krug_rooms r where r.id = p_room) <> p_version then
      raise exception 'KRUG_STALE';
    end if;
    if (select count(*) from public.krug_members m where m.room_id = p_room and m.wishes is not null) < 2 then
      raise exception 'KRUG_WAIT';
    end if;
    if pg_catalog.cardinality(p_places) not between 1 and 6
       or pg_catalog.octet_length(pg_catalog.array_to_string(p_places, ',')) > 400 then
      raise exception 'KRUG_BAD_DATA';
    end if;
  end if;
  update public.krug_members m
     set approved_places = p_places, approved_version = case when p_places is null then null else p_version end
   where m.room_id = p_room and m.user_id = u;
  update public.krug_rooms set updated_at = now(), expires_at = now() + interval '30 days' where id = p_room;
  return public.krug__view(p_room);
end $$;

create or replace function public.krug_feedback(p_room uuid, p_liked text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.krug__uid();
begin
  perform public.krug__member(p_room);
  update public.krug_members m set feedback = p_liked where m.room_id = p_room and m.user_id = u;
  return public.krug__view(p_room);
end $$;

-- создатель закрывает комнату целиком; второй участник только выходит из неё
create or replace function public.krug_leave(p_room uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public.krug__uid(); s text;
begin
  s := public.krug__member(p_room);
  if s = 'a' then
    delete from public.krug_rooms where id = p_room;
  else
    delete from public.krug_members m where m.room_id = p_room and m.user_id = u;
    update public.krug_rooms set version = version + 1, updated_at = now() where id = p_room;
  end if;
end $$;

-- ---------- права: помощники закрыты, функции сайта только после (анонимного) входа ----------

revoke all on function
  public.krug__uid(), public.krug__hash(text), public.krug__pick(jsonb, text[]),
  public.krug__member(uuid), public.krug__view(uuid),
  public.krug_create(text, jsonb, jsonb), public.krug_join(text), public.krug_get(uuid),
  public.krug_update(uuid, jsonb, jsonb), public.krug_approve(uuid, int, text[]),
  public.krug_feedback(uuid, text), public.krug_leave(uuid)
from public, anon, authenticated;

grant execute on function
  public.krug_create(text, jsonb, jsonb), public.krug_join(text), public.krug_get(uuid),
  public.krug_update(uuid, jsonb, jsonb), public.krug_approve(uuid, int, text[]),
  public.krug_feedback(uuid, text), public.krug_leave(uuid)
to authenticated;
