-- =====================================================================
-- 모션 동아리 웹사이트 데이터베이스
-- Supabase 대시보드 → SQL Editor 에 이 파일 내용을 통째로 붙여넣고 Run 하세요.
-- (처음 한 번만 실행하면 됩니다)
-- =====================================================================

-- 1. 회원 정보 ---------------------------------------------------------
-- 디스코드로 처음 로그인하면 자동으로 한 줄이 생깁니다.
-- status: pending(승인 대기) / approved(승인됨) / rejected(거절됨)
-- role:   member(일반 부원) / admin(임원, 관리자 화면 사용 가능)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text,
  avatar_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

-- 새 사용자가 로그인하면 profiles 에 자동으로 추가
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, nickname, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '이름 없음'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 권한 확인용 함수
create or replace function public.is_approved()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'approved');
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'approved' and role = 'admin');
$$;

-- 2. 공지사항 ----------------------------------------------------------
-- is_public = true 이면 공개 페이지에도 보이고, false 이면 부원만 봅니다.
create table if not exists public.notices (
  id bigint generated always as identity primary key,
  title text not null,
  body text not null default '',
  is_public boolean not null default false,
  pinned boolean not null default false,
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. 일정 --------------------------------------------------------------
create table if not exists public.events (
  id bigint generated always as identity primary key,
  title text not null,
  event_date date not null,
  description text not null default '',
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. 서류함 (구글 드라이브 등 링크) -----------------------------------
create table if not exists public.documents (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 5. 사이트 설정 (회비, 동아리방 위치, 서버 주소 등) ------------------
create table if not exists public.settings (
  key text primary key,
  label text not null,
  value text not null default '',
  is_public boolean not null default true,
  sort_order int not null default 0
);

insert into public.settings (key, label, value, is_public, sort_order) values
  ('join_target', '가입 대상', '배재대학교 재학생 누구나 [가입 가능 학년·시기]', true, 1),
  ('fee',         '회비',      '[회비 금액 / 납부 주기]', true, 2),
  ('room',        '동아리방',  '[건물 · 호수]', true, 3),
  ('contact',     '문의',      '인스타그램 · X DM @pcu_motion', true, 4),
  ('apply_url',   '지원서 링크 (https:// 로 시작)', '', true, 5),
  ('server_address', '마인크래프트 서버 주소', '[서버 주소]', false, 10),
  ('server_version', '서버 버전', '[버전]', false, 11),
  ('server_period',  '서버 운영 기간', '[기간]', false, 12),
  ('server_rules_url', '서버 규칙 링크 (https:// 로 시작)', '', false, 13),
  ('discord_url',    '동아리 디스코드 초대 링크', '', false, 14)
on conflict (key) do nothing;

-- 6. 접근 권한 (Row Level Security) ------------------------------------
-- 데이터베이스 자체에서 "누가 무엇을 볼 수 있는지"를 막아 둡니다.
alter table public.profiles  enable row level security;
alter table public.notices   enable row level security;
alter table public.events    enable row level security;
alter table public.documents enable row level security;
alter table public.settings  enable row level security;

-- profiles: 본인 것은 볼 수 있고, 관리자는 전체를 보고 수정 가능
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

-- notices / events: 공개 글은 누구나, 나머지는 승인된 부원만. 쓰기는 관리자만.
drop policy if exists "notices_select" on public.notices;
create policy "notices_select" on public.notices for select
  using (is_public or public.is_approved());
drop policy if exists "notices_admin_all" on public.notices;
create policy "notices_admin_all" on public.notices for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "events_select" on public.events;
create policy "events_select" on public.events for select
  using (is_public or public.is_approved());
drop policy if exists "events_admin_all" on public.events;
create policy "events_admin_all" on public.events for all
  using (public.is_admin()) with check (public.is_admin());

-- documents: 승인된 부원만 보기, 관리자만 쓰기
drop policy if exists "documents_select" on public.documents;
create policy "documents_select" on public.documents for select
  using (public.is_approved());
drop policy if exists "documents_admin_all" on public.documents;
create policy "documents_admin_all" on public.documents for all
  using (public.is_admin()) with check (public.is_admin());

-- settings: 공개 항목은 누구나, 나머지는 승인된 부원만. 수정은 관리자만.
drop policy if exists "settings_select" on public.settings;
create policy "settings_select" on public.settings for select
  using (is_public or public.is_approved());
drop policy if exists "settings_admin_update" on public.settings;
create policy "settings_admin_update" on public.settings for update
  using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
-- [첫 관리자 지정] 사이트에 디스코드로 처음 로그인한 뒤, 아래 한 줄만 따로 실행하세요.
-- 가장 먼저 가입한 사람(=회장 본인)을 승인 + 관리자로 만듭니다.
--
-- update public.profiles set status = 'approved', role = 'admin'
--   where id = (select id from auth.users order by created_at limit 1);
-- =====================================================================
