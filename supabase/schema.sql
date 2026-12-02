-- ============================================================================
-- 유희왕 MT CHARACTER MAKER - Supabase Database & Storage Security Schema
-- ============================================================================
-- Supabase Dashboard -> SQL Editor 에서 전체 스크립트를 한 번에 실행해 주세요.
-- (PostgreSQL 13+ 기본 내장 gen_random_uuid() 사용)

-- 1. Admin Users Table
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin users can view own record" ON public.admin_users;
CREATE POLICY "Admin users can view own record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 2. Admin Verification Helper Function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  )
  OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', FALSE);
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 3. Submissions Table
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname TEXT NOT NULL CHECK (char_length(btrim(nickname)) BETWEEN 1 AND 30),
  config JSONB NOT NULL,
  image_path TEXT NOT NULL,
  client_hash TEXT,
  idempotency_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 기존 submissions 테이블이 이미 있던 경우에도 누락 컬럼이 없도록 보강
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS client_hash TEXT;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_submissions_created_at
  ON public.submissions (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_nickname
  ON public.submissions (nickname);

CREATE INDEX IF NOT EXISTS idx_submissions_rate_limit
  ON public.submissions (client_hash, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_submissions_idempotency_key
  ON public.submissions (idempotency_key)
  WHERE idempotency_key IS NOT NULL;

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- 테이블 권한 명시 (service_role 전용 쓰기, authenticated는 RLS로 관리자만 조회/삭제)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
REVOKE ALL ON TABLE public.admin_users FROM anon;
REVOKE ALL ON TABLE public.submissions FROM anon;
GRANT ALL ON TABLE public.admin_users TO service_role;
GRANT ALL ON TABLE public.submissions TO service_role;
GRANT SELECT ON TABLE public.admin_users TO authenticated;
GRANT SELECT, DELETE ON TABLE public.submissions TO authenticated;

-- 일반 사용자(anon)는 타인의 제출물을 조회/수정/삭제할 수 없음
-- 제출 INSERT는 서버 API(/api/submit)가 검증 후 service_role로만 수행
DROP POLICY IF EXISTS "Admins can view all submissions" ON public.submissions;
CREATE POLICY "Admins can view all submissions"
  ON public.submissions
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete submissions" ON public.submissions;
CREATE POLICY "Admins can delete submissions"
  ON public.submissions
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. Private Storage Bucket for 2048x2048 Transparent PNGs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'character-images',
  'character-images',
  FALSE,
  10485760, -- 10 MB max
  ARRAY['image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = FALSE,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/png'];

-- Storage RLS Policies (Private bucket: admin read/delete only)
DROP POLICY IF EXISTS "Admins can read character images" ON storage.objects;
CREATE POLICY "Admins can read character images"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'character-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete character images" ON storage.objects;
CREATE POLICY "Admins can delete character images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'character-images' AND public.is_admin());
