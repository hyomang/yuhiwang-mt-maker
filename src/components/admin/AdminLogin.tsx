import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabaseClient';

interface AdminLoginProps {
  onSuccess: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Supabase 클라이언트 환경 변수가 설정되지 않았습니다. (.env 파일 확인 필요)');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(`로그인 실패: ${authErr.message}`);
        return;
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-violet-100 via-purple-50 to-fuchsia-50 p-4">
      <div className="w-full max-w-md rounded-3xl border border-violet-200 bg-white p-6 shadow-xl shadow-violet-900/10 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-md">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-black text-violet-950">운영진 관리자 로그인</h1>
              <p className="text-xs text-violet-600">유희왕 MT CHARACTER MAKER</p>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded-xl border border-violet-200 px-2.5 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            메이커
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-bold text-violet-950">
              운영진 이메일
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yuhiwang.club"
              className="w-full rounded-xl border border-violet-200 bg-violet-50/40 px-3.5 py-2.5 text-sm font-medium text-violet-950 outline-none focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-200"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold text-violet-950">
              비밀번호
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-violet-200 bg-violet-50/40 px-3.5 py-2.5 text-sm font-medium text-violet-950 outline-none focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-200"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-105 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>인증 확인 중...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>관리자 로그인</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
