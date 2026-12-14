# 모션 동아리 웹사이트 — 설치·운영 안내서

배재대학교 중앙동아리 모션의 공식 웹사이트예요.
이 문서는 **처음 사이트를 여는 방법**과 **다음 임원진에게 넘겨주는 방법**을 적어 둔 것이에요.

---

## 사이트에 들어 있는 것

| 주소 | 누가 볼 수 있나 | 내용 |
|---|---|---|
| `/` | 누구나 | 동아리 소개, 활동, 연간 일정, 가입 안내, 최근 소식 |
| `/login` | 누구나 | 디스코드로 로그인 |
| `/members` | 승인된 부원 | 공지사항, 다가오는 일정, 마인크래프트 서버 정보, 서류함 |
| `/admin` | 임원(관리자) | 공지·일정·서류 등록, 사이트 설정, 회원 승인 |

- 디스코드로 처음 로그인한 사람은 **승인 대기** 상태가 돼요. 임원이 관리자 화면에서 승인해야 부원 공간이 열려요.
- 공지·일정·회비·동아리방 위치·서버 주소 같은 내용은 **관리자 화면에서 고치면 바로 반영**돼요. 코드를 건드릴 필요가 없어요.
- 해마다 바뀌는 소개 문구와 연간 일정만 `app/page.tsx` 맨 위에 있어요. (아래 "자주 하는 수정" 참고)

## 사용하는 서비스

| 서비스 | 하는 일 | 비용 |
|---|---|---|
| GitHub | 사이트 코드 보관 | 무료 |
| Supabase | 로그인, 데이터베이스 | 무료 요금제로 시작 |
| Vercel | 사이트를 인터넷에 올림 | 무료 요금제(Hobby)로 시작 |
| Discord 개발자 포털 | "디스코드로 로그인" 기능 | 무료 |
| 도메인 업체 (가비아 등) | `pcumotion.kr` 같은 주소 | 매년 결제 |

> ⚠️ **모든 서비스는 개인 계정이 아니라 동아리 전용 구글 계정으로 가입하세요.**
> 그래야 졸업할 때 구글 계정 하나만 넘기면 모든 관리 권한이 같이 넘어가요.
>
> 각 서비스의 무료 범위와 요금은 바뀔 수 있으니 가입할 때 요금 페이지를 한 번 확인하세요.
> Supabase 무료 프로젝트는 오랫동안 아무도 접속하지 않으면 일시 정지될 수 있어요. 방학 중에는 가끔 사이트에 들어가 주세요.

---

## 처음 사이트 여는 순서 (약 1~2시간)

### 1단계. 동아리 구글 계정으로 GitHub 가입, 코드 올리기
1. https://github.com 에 동아리 구글 메일로 가입해요.
2. 오른쪽 위 **+ → New repository**를 누르고, 이름을 `pcu-motion`으로, 공개 범위를 **Private**로 정해서 만들어요.
3. 만든 저장소 화면의 **uploading an existing file** 링크를 눌러 이 폴더 안의 파일을 모두 끌어다 놓고 **Commit changes**를 눌러요.
   (`node_modules`, `.next` 폴더가 있다면 그건 올리지 마세요.)

### 2단계. Supabase 프로젝트 만들기
1. https://supabase.com 에 GitHub 계정으로 가입하고 **New project**를 만들어요. 지역(Region)은 **Northeast Asia (Seoul)**를 고르세요.
   데이터베이스 비밀번호는 동아리 비밀번호 관리 문서에 적어 두세요.
2. 왼쪽 메뉴 **SQL Editor**에 `supabase/schema.sql` 파일 내용을 통째로 붙여 넣고 **Run**을 눌러요.
3. **Project Settings → API**(또는 Data API)에서 아래 두 값을 복사해 둬요.
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public 키 → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3단계. 디스코드 로그인 연결
1. https://discord.com/developers/applications 에서 **New Application**을 눌러 `모션 웹사이트` 같은 이름으로 만들어요.
2. 왼쪽 **OAuth2** 메뉴에서 **Client ID**와 **Client Secret**(Reset Secret을 눌러 생성)을 복사해요.
3. 같은 화면의 **Redirects**에 아래 주소를 추가하고 저장해요. (`xxxx`는 2단계 Project URL의 앞부분이에요.)
   ```
   https://xxxx.supabase.co/auth/v1/callback
   ```
4. Supabase로 돌아가 **Authentication → Sign In / Providers → Discord**를 켜고, Client ID와 Secret을 붙여 넣은 뒤 저장해요.

### 4단계. Vercel로 사이트 올리기
1. https://vercel.com 에 GitHub 계정으로 가입해요.
2. **Add New → Project**에서 `pcu-motion` 저장소를 **Import**해요.
3. **Environment Variables**에 아래 세 가지를 넣고 **Deploy**를 눌러요.
   ```
   NEXT_PUBLIC_SUPABASE_URL      = (2단계에서 복사한 값)
   NEXT_PUBLIC_SUPABASE_ANON_KEY = (2단계에서 복사한 값)
   NEXT_PUBLIC_SITE_URL          = https://pcu-motion.vercel.app  (Vercel이 준 주소)
   ```
4. 배포가 끝나면 Supabase **Authentication → URL Configuration**으로 가서
   - **Site URL**: Vercel 주소
   - **Redirect URLs**: `Vercel 주소/auth/callback` 추가

### 5단계. 회장 본인을 첫 관리자로 지정
1. 사이트의 **부원 공간**에서 디스코드로 로그인해요. "승인을 기다리고 있어요"가 나오면 정상이에요.
2. Supabase **SQL Editor**에서 아래 한 줄만 실행해요.
   ```sql
   update public.profiles set status = 'approved', role = 'admin'
     where id = (select id from auth.users order by created_at limit 1);
   ```
3. 사이트를 새로고침하면 **관리자 화면** 버튼이 보여요. 이후 다른 임원은 관리자 화면의 **회원 승인** 메뉴에서 "임원(관리자)"로 바꿔 주면 돼요.

### 6단계. 내용 채우기
관리자 화면 → **사이트 설정**에서 회비, 동아리방 위치, 가입 대상, 지원서 링크, 서버 주소를 채워요.
지원서 링크를 비워 두면 가입 버튼 대신 "가입 신청 기간이 아니에요"가 보여요.

### 7단계. 도메인 연결 (선택)
1. 가비아 같은 도메인 업체에서 동아리 구글 계정으로 도메인을 사요.
2. Vercel 프로젝트 → **Settings → Domains**에 도메인을 입력하면, 도메인 업체에 넣어야 할 값(DNS)을 알려 줘요. 그대로 입력해요.
3. 연결이 끝나면 아래 세 곳의 주소를 새 도메인으로 바꿔요.
   - Vercel 환경변수 `NEXT_PUBLIC_SITE_URL` (바꾼 뒤 **Redeploy**)
   - Supabase **Site URL**
   - Supabase **Redirect URLs**에 `https://새도메인/auth/callback` 추가

---

## 자주 하는 수정

- **공지·일정·서류·회비·서버 주소**: 관리자 화면에서 바꿔요.
- **소개 문구, 활동 목록, 연간 일정**: GitHub에서 `app/page.tsx`를 열고 연필(Edit) 버튼을 눌러, 맨 위 `해마다 바뀌는 글은 여기서` 부분의 글자만 고친 뒤 **Commit changes**를 눌러요. 1~2분 뒤 사이트에 자동으로 반영돼요.
- **색깔**: `app/globals.css` 맨 위 `:root` 안의 색상 코드를 바꿔요.

## 안전 수칙

- 회원명부, 연락처처럼 **개인정보가 담긴 서류는 서류함에 올리지 마세요.** 서류함 링크를 누가 밖으로 옮기면 그대로 노출될 수 있어요.
- 구글 드라이브 서류는 "링크가 있는 모든 사용자"가 아니라 부원에게만 공유하세요.
- `.env` 파일이나 Supabase **service_role 키**는 절대 GitHub나 단톡방에 올리지 마세요. (이 사이트는 service_role 키를 쓰지 않아요.)
- 임원 임기가 끝나면 그 사람의 역할을 **부원**으로 바꿔 주세요.

## 인수인계 체크리스트 (회장이 바뀔 때)

- [ ] 동아리 구글 계정 비밀번호와 2단계 인증 기기 넘기기
- [ ] GitHub · Supabase · Vercel · Discord 개발자 포털 · 도메인 업체 로그인 확인
- [ ] 도메인 만료일과 결제 수단 확인 (만료되면 사이트 주소가 사라져요)
- [ ] 새 회장을 관리자 화면에서 "임원(관리자)"로 지정, 전 회장은 "부원"으로 변경
- [ ] 이 안내서를 새 회장과 함께 한 번 읽기

## 개발자용 메모

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev                  # http://localhost:3000
```
Next.js 16 (App Router) + Supabase(@supabase/ssr). 권한은 데이터베이스의 Row Level Security로 막혀 있어서, 화면 코드를 잘못 고쳐도 부원 전용 데이터가 밖으로 새지 않아요.
로컬에서 로그인을 테스트하려면 Supabase Redirect URLs에 `http://localhost:3000/auth/callback`도 추가하세요.
