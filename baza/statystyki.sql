-- wdrożone 2 stycznia 2027 (migracja sp_statystyki)
create table public.sp_s_gracze(
  id uuid primary key, od date not null, kraj text not null default 'XX' check (kraj ~ '^[A-Z0-9]{2}$'),
  jezyk text not null check (jezyk ~ '^[a-z]{2,3}$'), wersja int not null, kanal text not null check (kanal in ('sklep','test','www')),
  grafika smallint not null default 2, stary boolean not null default false, utworzony timestamptz not null default now(), widziany timestamptz not null default now());
create index sp_s_gracze_od on public.sp_s_gracze(od);
create index sp_s_gracze_utworzony on public.sp_s_gracze(utworzony);
create index sp_s_gracze_widziany on public.sp_s_gracze(widziany);
create table public.sp_s_dni(
  id uuid not null references public.sp_s_gracze on delete cascade, dzien date not null,
  sesje int not null, sek int not null, loty int not null, wygrane int not null, porazki int not null,
  bezkonca int not null, wspolne int not null, reklamy int not null, nagrody int not null, zakupy int not null, poziom int not null,
  primary key (id, dzien));
create index sp_s_dni_dzien on public.sp_s_dni(dzien);
create table public.sp_s_poz(
  id uuid not null references public.sp_s_gracze on delete cascade, gal smallint not null, poziom smallint not null,
  starty int not null, wygrane int not null, porazki int not null, primary key (id, gal, poziom));
alter table public.sp_s_gracze enable row level security;
alter table public.sp_s_dni enable row level security;
alter table public.sp_s_poz enable row level security;
revoke all on public.sp_s_gracze, public.sp_s_dni, public.sp_s_poz from anon, authenticated;

-- liczba z paczki, przycięta do zakresu; cokolwiek innego daje 0
create function public.sp_s_n(p jsonb, k text, m int) returns int language sql immutable set search_path to '' as
$$ select case when jsonb_typeof(p -> k) = 'number' then least(m, greatest(0, trunc((p ->> k)::numeric)))::int else 0 end $$;

create function public.sp_stat(p jsonb) returns boolean language plpgsql security definer set search_path to '' as $function$
declare v_id uuid; v_od date; v_dzis date := (now() at time zone 'utc')::date; v_kraj text;
begin
  if jsonb_typeof(p) is distinct from 'object' or length(p::text) > 20000 or coalesce(p ->> 'id', '') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    or coalesce(p ->> 'jez', '') !~ '^[a-z]{2,3}$' or coalesce(p ->> 'kan', '') not in ('sklep', 'test', 'www') or coalesce(p ->> 'od', '') !~ '^20\d\d-(0\d|1[0-2])-([01]\d|2\d|3[01])$'
  then raise exception 'zle dane' using errcode = '22023'; end if;
  v_id := (p ->> 'id')::uuid;
  v_kraj := upper(coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-ipcountry', 'XX'));
  if v_kraj !~ '^[A-Z0-9]{2}$' then v_kraj := 'XX'; end if;
  select od into v_od from public.sp_s_gracze where id = v_id;
  if v_od is null then
    if (select count(*) from public.sp_s_gracze where utworzony > now() - interval '1 hour') >= 20000 then
      raise exception 'za duzo' using errcode = '53400'; end if;
    v_od := greatest(v_dzis - 30, least(v_dzis, (p ->> 'od')::date));
    insert into public.sp_s_gracze (id, od, kraj, jezyk, wersja, kanal, grafika, stary)
      values (v_id, v_od, v_kraj, p ->> 'jez', public.sp_s_n(p, 'ver', 99999), p ->> 'kan', public.sp_s_n(p, 'gra', 2), coalesce(p ->> 'st', '') = 'true')
      on conflict (id) do nothing;
  else
    update public.sp_s_gracze set widziany = now(), jezyk = p ->> 'jez', wersja = public.sp_s_n(p, 'ver', 99999), grafika = public.sp_s_n(p, 'gra', 2),
      kraj = case when kraj = 'XX' then v_kraj else kraj end where id = v_id;
  end if;
  -- gra wysyła sumy, nie przyrosty, więc ponowiona paczka niczego nie podwaja
  insert into public.sp_s_dni as d (id, dzien, sesje, sek, loty, wygrane, porazki, bezkonca, wspolne, reklamy, nagrody, zakupy, poziom)
    select v_id, k.key::date, public.sp_s_n(k.value, 's', 200), public.sp_s_n(k.value, 't', 86400), public.sp_s_n(k.value, 'l', 2000), public.sp_s_n(k.value, 'w', 2000),
      public.sp_s_n(k.value, 'p', 2000), public.sp_s_n(k.value, 'e', 2000), public.sp_s_n(k.value, 'c', 2000),
      public.sp_s_n(k.value, 'r', 500), public.sp_s_n(k.value, 'n', 50), public.sp_s_n(k.value, 'z', 50), public.sp_s_n(k.value, 'm', 9999)
    from jsonb_each(case when jsonb_typeof(p -> 'dni') = 'object' then p -> 'dni' else '{}'::jsonb end) k
    where k.key in (select to_char(x, 'YYYY-MM-DD') from generate_series(v_od, v_dzis, interval '1 day') x where x >= v_dzis - 60) and jsonb_typeof(k.value) = 'object'
  on conflict (id, dzien) do update set sesje = greatest(d.sesje, excluded.sesje), sek = greatest(d.sek, excluded.sek), loty = greatest(d.loty, excluded.loty),
    wygrane = greatest(d.wygrane, excluded.wygrane), porazki = greatest(d.porazki, excluded.porazki),
    bezkonca = greatest(d.bezkonca, excluded.bezkonca), wspolne = greatest(d.wspolne, excluded.wspolne), reklamy = greatest(d.reklamy, excluded.reklamy),
    nagrody = greatest(d.nagrody, excluded.nagrody), zakupy = greatest(d.zakupy, excluded.zakupy), poziom = greatest(d.poziom, excluded.poziom);
  insert into public.sp_s_poz as z (id, gal, poziom, starty, wygrane, porazki)
    select v_id, split_part(k.key, ':', 1)::smallint, split_part(k.key, ':', 2)::smallint, public.sp_s_n(k.value, 's', 9999), public.sp_s_n(k.value, 'w', 9999), public.sp_s_n(k.value, 'p', 9999)
    from jsonb_each(case when jsonb_typeof(p -> 'poz') = 'object' then p -> 'poz' else '{}'::jsonb end) k
    where k.key ~ '^(0|[1-9]\d?):([1-9]|[1-9]\d|[1-3]\d\d|4[0-7]\d|480)$' and jsonb_typeof(k.value) = 'object'
  on conflict (id, gal, poziom) do update set starty = greatest(z.starty, excluded.starty), wygrane = greatest(z.wygrane, excluded.wygrane), porazki = greatest(z.porazki, excluded.porazki);
  -- sprzątanie: 13 miesięcy od ostatniej gry
  if random() < 0.002 then delete from public.sp_s_gracze where widziany < now() - interval '13 months'; end if;
  return true;
end $function$;

create function public.sp_stat_usun(p_id uuid) returns boolean language plpgsql security definer set search_path to '' as
$$ begin delete from public.sp_s_gracze where id = p_id; return found; end $$;

revoke all on function public.sp_s_n(jsonb, text, int), public.sp_stat(jsonb), public.sp_stat_usun(uuid) from public, anon, authenticated;
grant execute on function public.sp_stat(jsonb), public.sp_stat_usun(uuid) to anon, authenticated;
