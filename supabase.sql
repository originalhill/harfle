-- Harfle veritabanı. Supabase > SQL Editor'a tamamını yapıştırıp bir kez "Run" deyin.
-- Tekrar çalıştırmak güvenlidir.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-z0-9ÇĞİÖŞÜçğıöşü_ ]{3,16}$' and nickname = btrim(nickname)),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_nickname_key on public.profiles (lower(nickname));

create table if not exists public.games (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day int not null check (day >= 1),
  guesses text[] not null check (cardinality(guesses) between 1 and 6),
  won boolean not null default false,
  finished boolean not null default false,
  imported boolean not null default false,   -- misafirken oynanan geçmiş: sıralamaya girmez
  updated_at timestamptz not null default now(),
  primary key (user_id, day),
  check (finished = (won or cardinality(guesses) = 6))
);

-- Çözüm süresi (saniye). Eski kurulumlara da eklenir.
alter table public.games add column if not exists seconds int check (seconds between 0 and 86400);

-- Arşivden (sonradan) oynanan bulmacalar: seriye, puana ve sıralamaya girmez.
alter table public.games add column if not exists archive boolean not null default false;

-- Bugünün bulmaca numarası (İstanbul saati). Tarih config.js ile aynı olmalı.
create or replace function public.harfle_today() returns int
language sql stable set search_path = '' as $$
  select ((now() at time zone 'Europe/Istanbul')::date - date '2026-12-26') + 1
$$;

-- Kelime uzunluğu. app.js içindeki lengthOf() ve config.js (SIX_START, SEVEN_START) ile AYNI olmalı.
-- 2027-01-03'ten itibaren: pazar 7, pazartesi-çarşamba-cuma 6, salı-perşembe-cumartesi 5 harf.
-- Öncesi: 2026-12-30'dan itibaren bir gün 6, bir gün 5.
create or replace function public.harfle_length(d int) returns int
language sql immutable set search_path = '' as $$
  select case
    when date '2026-12-26' + (d - 1) >= date '2027-01-03' then
      case extract(isodow from date '2026-12-26' + (d - 1))::int
        when 7 then 7 when 1 then 6 when 3 then 6 when 5 then 6 else 5 end
    when date '2026-12-26' + (d - 1) >= date '2026-12-30'
         and ((date '2026-12-26' + (d - 1)) - date '2026-12-30') % 2 = 0 then 6
    else 5 end
$$;

-- Tahminler günün uzunluğunda Türkçe harfler olmalı ve eski tahminler değiştirilememeli.
create or replace function public.harfle_check_game() returns trigger
language plpgsql set search_path = '' as $$
declare g text;
begin
  foreach g in array new.guesses loop
    if g is null or g !~ ('^[abcçdefgğhıijklmnoöprsştuüvyz]{' || public.harfle_length(new.day) || '}$') then
      raise exception 'gecersiz tahmin';
    end if;
  end loop;
  if tg_op = 'UPDATE' then
    if old.finished
       or (old.archive and not new.archive)
       or cardinality(new.guesses) < cardinality(old.guesses)
       or new.guesses[1:cardinality(old.guesses)] <> old.guesses
       or new.day <> old.day or new.user_id <> old.user_id then
      raise exception 'oyun degistirilemez';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists harfle_check_game on public.games;
create trigger harfle_check_game before insert or update on public.games
  for each row execute function public.harfle_check_game();

-- Altın harcamaları. Kazanılan altın oyunlardan hesaplanır, ayrıca saklanmaz.
create table if not exists public.spends (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day int not null check (day >= 1),       -- ipucunda oyunun günü, kurtarmada kaçırılan gün
  kind text not null check (kind in ('hint', 'restore')),
  letter text check (letter ~ '^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]$'),
  created_at timestamptz not null default now(),
  primary key (user_id, day, kind)
);
alter table public.spends enable row level security;
drop policy if exists "kendi harcamalarini gor" on public.spends;
create policy "kendi harcamalarini gor" on public.spends for select to authenticated using (user_id = auth.uid());
revoke all on public.spends from anon, authenticated;
grant select on public.spends to authenticated;    -- yazma yalnızca aşağıdaki fonksiyonlarla

-- Altın bakiyesi: (uzunluk - 1 - tahmin sayısı), arşiv hariç; ipucu 2, kurtarma 5. app.js ile AYNI.
create or replace function public.harfle_gold(u uuid) returns int
language sql stable set search_path = '' as $$
  select (select coalesce(sum(greatest(0, public.harfle_length(day) - 1 - cardinality(guesses))), 0)
            from public.games where user_id = u and won and not archive)::int
       - (select coalesce(sum(case kind when 'hint' then 2 else 5 end), 0)
            from public.spends where user_id = u)::int
$$;

create or replace function public.buy_hint(d int, l text) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); had text;
begin
  if u is null then raise exception 'giris gerekli'; end if;
  perform pg_advisory_xact_lock(hashtext(u::text));
  select letter into had from public.spends where user_id = u and day = d and kind = 'hint';
  if had is not null then return had; end if;
  if d is distinct from public.harfle_today() or l is null
     or exists (select 1 from public.games where user_id = u and day = d and finished) then
    raise exception 'ipucu alinamaz';
  end if;
  if public.harfle_gold(u) < 2 then raise exception 'altin yetersiz'; end if;
  insert into public.spends (user_id, day, kind, letter) values (u, d, 'hint', l);
  return l;
end $$;

create or replace function public.restore_streak(d int) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'giris gerekli'; end if;
  perform pg_advisory_xact_lock(hashtext(u::text));
  if exists (select 1 from public.spends where user_id = u and day = d and kind = 'restore') then return; end if;
  if d is distinct from public.harfle_today() - 1
     or exists (select 1 from public.games where user_id = u and day = d and finished and not archive)
     or not exists (select 1 from public.games where user_id = u and day = d - 1 and won and not archive) then
    raise exception 'seri kurtarilamaz';
  end if;
  if public.harfle_gold(u) < 5 then raise exception 'altin yetersiz'; end if;
  insert into public.spends (user_id, day, kind) values (u, d, 'restore');
end $$;

-- Misafirken yapılan harcamaları yeni hesaba bir kez aktarır.
create or replace function public.import_spends(items jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); item jsonb;
begin
  if u is null then raise exception 'giris gerekli'; end if;
  if exists (select 1 from public.spends where user_id = u)
     or exists (select 1 from public.games where user_id = u and not imported) then return; end if;
  for item in select * from jsonb_array_elements(items) limit 1000 loop
    if (item->>'day')::int between 1 and public.harfle_today() then
      insert into public.spends (user_id, day, kind, letter)
      values (u, (item->>'day')::int, item->>'kind', item->>'letter') on conflict do nothing;
    end if;
  end loop;
end $$;

revoke all on function public.harfle_gold(uuid), public.buy_hint(int, text), public.restore_streak(int), public.import_spends(jsonb)
  from public, anon, authenticated;
grant execute on function public.buy_hint(int, text), public.restore_streak(int), public.import_spends(jsonb) to authenticated;

-- Güvenlik (RLS): herkes yalnızca kendi verisini görür ve yazar.
alter table public.profiles enable row level security;
alter table public.games enable row level security;

drop policy if exists "kendi profilini gor" on public.profiles;
create policy "kendi profilini gor" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "kendi profilini ekle" on public.profiles;
create policy "kendi profilini ekle" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "kendi profilini guncelle" on public.profiles;
create policy "kendi profilini guncelle" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "kendi oyunlarini gor" on public.games;
create policy "kendi oyunlarini gor" on public.games for select to authenticated using (user_id = auth.uid());
drop policy if exists "bugunun oyununu ekle" on public.games;
create policy "bugunun oyununu ekle" on public.games for insert to authenticated
  with check (user_id = auth.uid() and not imported
              and ((not archive and day between public.harfle_today() - 1 and public.harfle_today())
                or (archive and day < public.harfle_today())));
drop policy if exists "bugunun oyununu guncelle" on public.games;
create policy "bugunun oyununu guncelle" on public.games for update to authenticated
  using (user_id = auth.uid() and day <= public.harfle_today())
  with check (user_id = auth.uid() and not imported
              and ((not archive and day between public.harfle_today() - 1 and public.harfle_today())
                or (archive and day < public.harfle_today())));

revoke all on public.profiles, public.games from anon, authenticated;
grant select, insert, update on public.profiles, public.games to authenticated;

-- Misafir geçmişini hesaba bir kez aktarır (yalnızca hesapta hiç oyun yoksa).
create or replace function public.import_history(history jsonb) returns int
language plpgsql security definer set search_path = '' as $$
declare item jsonb; n int := 0; gs text[]; w boolean; d int;
begin
  if auth.uid() is null then raise exception 'giris gerekli'; end if;
  if exists (select 1 from public.games where user_id = auth.uid()) then return 0; end if;
  for item in select * from jsonb_array_elements(history) limit 1000 loop
    d := (item->>'day')::int;
    gs := array(select jsonb_array_elements_text(item->'guesses'));
    w := coalesce((item->>'won')::boolean, false);
    if d >= 1 and d < public.harfle_today() and (w or cardinality(gs) = 6) then
      insert into public.games (user_id, day, guesses, won, finished, imported, seconds, archive)
      values (auth.uid(), d, gs, w, true, true, (item->>'seconds')::int, coalesce((item->>'archive')::boolean, false))
      on conflict do nothing;
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;

-- Puan: tahmin (6..1) + uzunluk (6 harf +2, 7 harf +4) + hız + seri. app.js içindeki points() ile AYNI olmalı.
create or replace function public.harfle_points(tries int, secs int, run bigint, len int) returns int
language sql immutable set search_path = '' as $$
  select (7 - tries)
    + (len - 5) * 2
    + case when secs <= (len - 4) * 60 then 2 when secs <= (len - 4) * 60 + 120 then 1 else 0 end
    + case when run >= 7 then 2 when run >= 3 then 1 else 0 end
$$;

-- Sıralama. Yalnızca takma ad ve sayılar döner; e-posta veya kimlik dönmez.
-- kind: 'week' | 'streak' | 'all'  (hafta: pazartesi-pazar, İstanbul saati)
create or replace function public.leaderboard(kind text)
returns table (rank bigint, nickname text, value int, detail int, is_me boolean)
language sql stable security definer set search_path = '' as $$
  with t as (
    select public.harfle_today() as today,
           public.harfle_today() - (extract(isodow from now() at time zone 'Europe/Istanbul')::int - 1) as week_start
  ),
  g as (select * from public.games where finished and not imported and not archive),
  -- Altınla kurtarılan günler seriyi bozmaz (seriyi uzatmaz da)
  saved as (
    select s.user_id, s.day from public.spends s where s.kind = 'restore'
      and not exists (select 1 from g x where x.user_id = s.user_id and x.day = s.day)
  ),
  wins as (
    select w.user_id, w.day, cardinality(w.guesses) as tries, w.seconds,
           w.day - row_number() over (partition by w.user_id order by w.day)
             - (select count(*) from saved v where v.user_id = w.user_id and v.day < w.day) as grp
    from g w where w.won
  ),
  scored as (
    select user_id, day, public.harfle_points(tries, seconds,
             row_number() over (partition by user_id, grp order by day), public.harfle_length(day)) as pts
    from wins
  ),
  runs as (
    select user_id, count(*)::int as len, max(day) as last_day from wins group by user_id, grp
  ),
  streaks as (
    select r.user_id,
      max(r.len) as best,
      coalesce(max(r.len) filter (where r.last_day
          + (exists (select 1 from saved v where v.user_id = r.user_id and v.day = r.last_day + 1))::int >= t.today - 1
        and not exists (select 1 from g x where x.user_id = r.user_id and x.day > r.last_day)), 0) as cur
    from runs r cross join t group by r.user_id
  ),
  rows as (
    -- hafta: bu haftanın puanları, eşitlikte galibiyet sayısı
    select w.user_id, w.points as value, w.wins as detail,
           rank() over (order by w.points desc, w.wins desc) as rank
    from (select s.user_id, sum(s.pts)::int as points, count(*)::int as wins
          from scored s cross join t where s.day between t.week_start and t.today
          group by s.user_id) w
    where kind = 'week'
    union all
    -- seri: güncel seri, eşitlikte en iyi seri
    select s.user_id, s.cur, s.best, rank() over (order by s.cur desc, s.best desc)
    from streaks s where kind = 'streak'
    union all
    -- puan: tahmin + hız + seri
    select a.user_id, a.points, a.wins, rank() over (order by a.points desc, a.wins desc)
    from (select user_id, sum(pts)::int as points, count(*)::int as wins
          from scored group by user_id) a
    where kind = 'all'
  )
  select r.rank, p.nickname, r.value, r.detail, coalesce(p.id = auth.uid(), false)
  from rows r join public.profiles p on p.id = r.user_id
  where r.rank <= 50 or p.id = auth.uid()
  order by r.rank, p.nickname
$$;

-- Oyuncu kendi hesabını siler; profil ve oyunlar da birlikte silinir (on delete cascade).
create or replace function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'giris gerekli'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_account() from public, anon, authenticated;
grant execute on function public.delete_account() to authenticated;

revoke all on function public.import_history(jsonb), public.leaderboard(text) from public, anon, authenticated;
grant execute on function public.import_history(jsonb) to authenticated;
grant execute on function public.leaderboard(text) to anon, authenticated;

-- Sizin için oyuncu özeti: Table Editor'da "player_stats" olarak görünür.
-- Oyuncular bunu okuyamaz.
create or replace view public.player_stats with (security_invoker = true) as
  with wins as (
    select w.user_id, w.day, cardinality(w.guesses) as tries, w.seconds,
           w.day - row_number() over (partition by w.user_id order by w.day)
             - (select count(*) from public.spends v
                 where v.user_id = w.user_id and v.kind = 'restore' and v.day < w.day) as grp
    from public.games w where w.won and not w.archive
  ),
  scored as (
    select user_id, day, public.harfle_points(tries, seconds,
             row_number() over (partition by user_id, grp order by day), public.harfle_length(day)) as pts
    from wins
  )
  select p.nickname,
    count(g.day) filter (where g.finished) as played,
    count(g.day) filter (where g.won) as wins,
    round(100.0 * count(g.day) filter (where g.won) / nullif(count(g.day) filter (where g.finished), 0)) as win_percent,
    round(avg(cardinality(g.guesses)) filter (where g.won), 2) as avg_guesses,
    coalesce(sum(s.pts), 0) as points,
    round(avg(g.seconds) filter (where g.won)) as avg_seconds,
    min(g.seconds) filter (where g.won) as best_seconds,
    max(g.updated_at) as last_played
  from public.profiles p left join public.games g on g.user_id = p.id and not g.archive
    left join scored s on s.user_id = g.user_id and s.day = g.day
  group by p.id, p.nickname;
revoke all on public.player_stats from anon, authenticated;

-- Eski (uzunluk bilmeyen) puan fonksiyonu artık kullanılmıyor.
drop function if exists public.harfle_points(int, int, bigint);
