import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminLogin } from '../components/admin/AdminLogin';
import { useToast } from '../hooks/useToast';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';

export const AdminPage: React.FC = () => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const { toasts, showToast } = useToast();

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setCheckingSession(false);
      return;
    }

    const supabase = getSupabaseClient();
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setAccessToken(data.session?.access_token ?? null);
      })
      .finally(() => {
        setCheckingSession(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccessToken(session?.access_token ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const refreshSessionToken = async () => {
    if (!isSupabaseConfigured) return;
    const supabase = getSupabaseClient();
    const { data } = await supabase.auth.getSession();
    setAccessToken(data.session?.access_token ?? null);
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-violet-50 text-violet-700">
        <Loader2 className="h-7 w-7 animate-spin" />
        <span className="text-xs font-bold">관리자 인증 세션 확인 중...</span>
      </div>
    );
  }

  return (
    <>
      {accessToken ? (
        <AdminDashboard
          accessToken={accessToken}
          onSignedOut={() => setAccessToken(null)}
          onToast={showToast}
        />
      ) : (
        <AdminLogin onSuccess={refreshSessionToken} />
      )}

      <div className="pointer-events-none fixed right-4 top-16 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-2xl border px-3.5 py-2 text-xs font-bold shadow-lg backdrop-blur-md ${
              t.type === 'success'
                ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900'
                : t.type === 'error'
                  ? 'border-rose-200 bg-rose-50/95 text-rose-900'
                  : 'border-violet-200 bg-white/95 text-violet-900'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
};
