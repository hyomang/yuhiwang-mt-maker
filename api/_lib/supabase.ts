import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

export const STORAGE_BUCKET = 'character-images';

function normalizeSupabaseUrl(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname === 'supabase.com' && parsed.pathname.includes('/project/')) {
      const match = parsed.pathname.match(/\/project\/([a-z0-9]+)/i);
      if (match?.[1]) {
        return `https://${match[1]}.supabase.co`;
      }
    }
    return parsed.origin;
  } catch {
    return trimmed;
  }
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    throw new HttpError(
      503,
      '서버 데이터베이스 환경 변수(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.',
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function verifyAdminRequest(
  authHeader: string | undefined,
): Promise<{ supabase: SupabaseClient; user: User }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new HttpError(401, '관리자 인증 토큰이 필요합니다.');
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new HttpError(401, '유효하지 않은 인증 토큰입니다.');
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    throw new HttpError(401, '인증 세션이 만료되었거나 유효하지 않습니다.');
  }

  const user = data.user;

  // Check 1: app_metadata.role === 'admin'
  if (user.app_metadata?.role === 'admin') {
    return { supabase, user };
  }

  // Check 2: public.admin_users table
  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminRow) {
    return { supabase, user };
  }

  // Check 3: ADMIN_EMAILS env allowlist
  const allowlist = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (user.email && allowlist.includes(user.email.toLowerCase())) {
    return { supabase, user };
  }

  throw new HttpError(403, '운영진 관리자 권한이 없는 계정입니다.');
}
