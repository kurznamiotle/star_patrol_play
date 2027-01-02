-- wdrożone 2 stycznia 2027 (migracja sp_imiona_hindi_limit_300, razem z limitem 300 nowych kont na godzinę z jednego adresu)
-- imiona pisane dewanagari (hindi) mają znaki samogłosek, których [[:alnum:]] nie obejmuje
create or replace function public.sp_nick_ok(p text) returns boolean language sql stable set search_path to '' as $function$
 select p ~ '^[[:alnum:]][[:alnum:]\u0900-\u0963 -]{0,14}$' and not exists (
     select 1 from public.sp_zakazane z where translate(lower(p), 'ąćęłńóśźż013457 -', 'acelnoszzoieast') like '%' || z.slowo || '%') $function$;
alter table public.sp_gracze drop constraint sp_gracze_nick_check, add constraint sp_gracze_nick_check check (nick ~ '^[[:alnum:]][[:alnum:]\u0900-\u0963 -]{0,14}$');
