# 유희왕 MT CHARACTER MAKER

대학교 보드게임 중앙동아리 **'유희왕'**의 MT 기념 개인별 카드 굿즈 제작을 위한 3D 블록형 캐릭터 커스터마이징 & 제출 웹 애플리케이션입니다.

## 주요 기능

- **실시간 3D 블록형 캐릭터 커스터마이징** (Three.js + React Three Fiber + Drei)
  - 360° 회전, 확대/축소, 정면 보기, 랜덤 캐릭터 생성
  - 피부·체형(4종, 얼굴·손 색상 개별 지정 가능), 얼굴(5종 표정, 눈/눈썹/입/볼터치/주근깨/수염), 헤어(10종), 상의(9종, 동아리 단체복 포함), 하의(6종), 신발(4종), 액세서리(10종, 다중 착용 및 충돌 방지), 보드게임 소품(8종 + 없음), 포즈(7종)
  - 모든 색상 카테고리별 기본 팔레트 + HEX 컬러 피커 지원
  - 실행 취소(Undo), 다시 실행(Redo), LocalStorage 자동 임시 저장
- **인쇄용 고해상도 2048×2048 투명 PNG 생성**
  - 미리보기 카메라와 분리된 전용 `OrthographicCamera` + 고정 3/4 시점 + 동일 조명
  - 알파 채널 완전 투명 배경(배경/바닥/UI/워터마크 미포함)
- **운영진 전용 관리자 페이지 (`/admin`)**
  - Supabase Auth 기반 로그인 및 서버 측 JWT + `admin_users` 권한 검증
  - 전체/오늘 제출 인원 통계, 검색, 시간순/이름순 정렬
  - 상세 정보 및 원본 커스터마이징 JSON 확인
  - 개별 PNG 다운로드 (`닉네임.png`, 중복 시 고유 ID 자동 부여), 선택 일괄 다운로드, 전체 ZIP(PNG + CSV) 다운로드, 제출자 목록 CSV 다운로드
  - 삭제 시 확인 모달 및 DB + 비공개 Storage 동시 삭제

---

## 기술 스택

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **3D Rendering**: Three.js, React Three Fiber, Drei
- **Backend / Serverless**: Vercel Serverless Functions (`api/*.ts`)
- **Database / Storage / Auth**: Supabase (PostgreSQL, Private Storage Bucket, Auth, RLS)

---

## 1. Supabase 설정 방법

1. [Supabase](https://supabase.com/)에서 새 프로젝트를 생성합니다.
2. **SQL Editor**를 열고 [`supabase/schema.sql`](./supabase/schema.sql) 파일의 전체 SQL을 붙여넣고 실행합니다.
   - `public.submissions` 테이블 및 인덱스 생성
   - `public.admin_users` 테이블 및 `public.is_admin()` 검증 함수 생성
   - RLS 정책 적용 (일반 사용자는 타인의 제출물 조회/삭제 불가, 관리자만 조회/삭제 가능)
   - 비공개(`public = false`) `character-images` Storage 버킷 및 RLS 정책 생성

---

## 2. 운영진 관리자 계정 생성 방법

1. Supabase 대시보드 → **Authentication** → **Users** → **Add user** → **Create new user**에서 운영진 이메일/비밀번호를 생성합니다. (`Auto Confirm User` 체크)
2. 생성된 사용자의 **User UID**를 복사합니다.
3. Supabase **SQL Editor**에서 아래 SQL을 실행하여 해당 사용자를 운영진으로 등록합니다.

```sql
INSERT INTO public.admin_users (user_id, email)
VALUES ('여기에-복사한-USER-UID', 'admin@example.com');
```

> 참고: 서버 환경 변수 `ADMIN_EMAILS`에 쉼표로 구분된 이메일을 추가해 두는 것도 보조 검증으로 지원됩니다.

---

## 3. 로컬 실행 방법

### 환경 변수 설정

`.env.example`을 복사하여 `.env` 파일을 생성하고 Supabase 프로젝트 정보를 입력합니다.

```bash
cp .env.example .env
```

```env
# 브라우저 공개 키 (Anon Key만 사용)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# 서버 전용 비밀 키 (절대 VITE_ 접두사를 붙이지 마세요)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
ADMIN_EMAILS=admin@example.com
```

### 패키지 설치 및 개발 서버 실행

```bash
npm install
npm run dev
```

- 사용자 캐릭터 메이커: `http://localhost:5173/`
- 운영진 관리자 페이지: `http://localhost:5173/admin`

> `vite.config.ts`에 로컬 API 브릿지가 포함되어 있어, 별도 명령어 없이 `npm run dev`만으로 `/api/submit`, `/api/admin/*` 서버 검증 엔드포인트가 함께 동작합니다.

### 프로덕션 빌드 확인

```bash
npm run typecheck
npm run build
```

---

## 4. Vercel 배포 방법

1. 이 저장소를 GitHub에 푸시합니다.
2. [Vercel](https://vercel.com/)에서 프로젝트를 Import합니다. (Framework Preset: **Vite**)
3. Vercel 프로젝트 **Settings → Environment Variables**에 `.env`의 5개 변수를 모두 등록합니다:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAILS`
4. **Deploy**를 클릭하면 프론트엔드와 `api/` 서버리스 함수가 함께 배포됩니다. (`vercel.json`이 `/admin` SPA 라우팅과 `/api/*` 분기를 자동으로 처리합니다.)

---

## 5. 새로운 캐릭터 파츠 추가 가이드

파츠는 모듈화되어 있어 쉽게 확장할 수 있습니다.

1. `src/types/character.ts`: 해당 카테고리 유니온 타입에 새 파츠 ID 추가
2. `src/data/partsCatalog.ts`: 라벨 및 카탈로그 항목 추가
3. `src/three/parts/*.ts`: 해당 파츠의 Three.js 3D 지오메트리 케이스 추가
4. `src/components/maker/PartThumbnail.tsx`: 오른쪽 선택 패널용 SVG 썸네일 추가
5. `api/_lib/validation.ts`: 서버 허용 목록(`Set`)에 새 파츠 ID 추가
