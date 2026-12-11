-- Проверка защиты «Круга». Запустить в Supabase SQL Editor ПОСЛЕ миграции.
-- Всё откатывается в конце (rollback), данные не остаются.
-- Успех: в конце результат «KRUG: ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ». Любая ошибка = защита не работает.
begin;

insert into auth.users (id) values
  ('00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-00000000000b'),
  ('00000000-0000-0000-0000-00000000000c');

create function pg_temp.who(p text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub','00000000-0000-0000-0000-00000000000'||p,'role','authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000'||p, true);
end $$;

create function pg_temp.must_fail(q text, code text) returns void language plpgsql as $$
begin
  begin execute q;
  exception when others then
    if position(code in sqlerrm) > 0 then return; end if;
    raise exception 'ожидали %, получили: %', code, sqlerrm;
  end;
  raise exception 'ДЫРА: запрос прошёл, а должен был упасть: %', q;
end $$;

set local role authenticated;

do $$
declare r jsonb; rid uuid; v int; tok text := 'testtoken_0123456789abcdef';
begin
  perform pg_temp.who('a');
  r := public.krug_create(tok, '{"city":"nsk","evil":"x"}', '{"budget":1000}');
  rid := (r->>'id')::uuid;
  assert r->>'me' = 'a', 'создатель должен быть a';
  assert not (r->'state' ? 'evil'), 'лишние ключи должны отбрасываться';
  assert (public.krug_create(tok, '{}', '{}')->>'id')::uuid = rid, 'повтор создания даёт ту же комнату';
  perform pg_temp.must_fail(format('select public.krug_approve(%L, 1, array[''x''])', rid), 'KRUG_WAIT');

  -- посторонний: прямые запросы к таблицам и чужие id
  perform pg_temp.who('c');
  perform pg_temp.must_fail('select * from public.krug_rooms', 'permission denied');
  perform pg_temp.must_fail('select * from public.krug_members', 'permission denied');
  perform pg_temp.must_fail(format('insert into public.krug_members(room_id,user_id,slot) values (%L, auth.uid(), ''b'')', rid), 'permission denied');
  perform pg_temp.must_fail(format('select public.krug_get(%L)', rid), 'KRUG_NOT_FOUND');
  perform pg_temp.must_fail(format('select public.krug_update(%L, ''{"city":"x"}'', null)', rid), 'KRUG_NOT_FOUND');
  perform pg_temp.must_fail(format('select public.krug_approve(%L, 1, null)', rid), 'KRUG_NOT_FOUND');
  perform pg_temp.must_fail(format('select public.krug_feedback(%L, ''yes'')', rid), 'KRUG_NOT_FOUND');
  perform pg_temp.must_fail(format('select public.krug_leave(%L)', rid), 'KRUG_NOT_FOUND');
  perform pg_temp.must_fail(format('select public.krug__view(%L)', rid), 'permission denied');
  perform pg_temp.must_fail('select public.krug_join(''wrongtoken_0123456789abcd'')', 'KRUG_NOT_FOUND');

  -- второй участник
  perform pg_temp.who('b');
  r := public.krug_join(tok);
  assert r->>'me' = 'b', 'второй должен быть b';
  r := public.krug_update(rid, null, '{"budget":2000}');
  v := (r->>'version')::int;
  assert r->'members'->'a'->'wishes'->>'budget' = '1000', 'b не меняет пожелания a';
  perform public.krug_approve(rid, v, array['p1','p2']);
  perform pg_temp.must_fail(format('select public.krug_approve(%L, %s, array[''p1''])', rid, v - 1), 'KRUG_STALE');

  -- третий не может занять место
  perform pg_temp.who('c');
  perform pg_temp.must_fail(format('select public.krug_join(%L)', tok), 'KRUG_FULL');

  -- изменение условий сбрасывает согласия
  perform pg_temp.who('a');
  r := public.krug_approve(rid, v, array['p1','p2']);
  assert r->'members'->'b'->'approved' = '["p1","p2"]'::jsonb, 'согласие b видно a';
  r := public.krug_update(rid, '{"time":"20:00"}', null);
  assert r->'members'->'a'->>'approved' is null and r->'members'->'b'->>'approved' is null, 'согласия должны сгореть';

  -- b выходит, но комнату удалить не может; a удаляет
  perform pg_temp.who('b');
  perform public.krug_leave(rid);
  perform pg_temp.must_fail(format('select public.krug_get(%L)', rid), 'KRUG_NOT_FOUND');
  perform pg_temp.who('a');
  assert public.krug_get(rid) is not null, 'комната должна остаться у a';
  perform public.krug_leave(rid);
  perform pg_temp.must_fail(format('select public.krug_get(%L)', rid), 'KRUG_NOT_FOUND');
end $$;

-- без входа функции недоступны
set local role anon;
do $$ begin
  begin perform public.krug_join('testtoken_0123456789abcdef');
  exception when insufficient_privilege then return;
  end;
  raise exception 'ДЫРА: роль anon может вызывать функции';
end $$;

reset role;
select 'KRUG: ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ' as result;
rollback;
