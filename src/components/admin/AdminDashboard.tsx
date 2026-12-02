import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CalendarCheck,
  CheckSquare,
  Download,
  FileSpreadsheet,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Square,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  deleteAdminSubmission,
  fetchAdminImageBlob,
  fetchAdminSubmissions,
} from '../../lib/api';
import {
  buildSubmissionFilenameMap,
  downloadSubmissionsCsv,
  downloadSubmissionsZip,
  triggerBlobDownload,
} from '../../lib/downloadHelpers';
import { getSupabaseClient } from '../../lib/supabaseClient';
import type { SubmissionRecord } from '../../types/character';
import { DeleteModal } from './DeleteModal';
import { DetailModal } from './DetailModal';
import { SubmissionCard } from './SubmissionCard';

interface AdminDashboardProps {
  accessToken: string;
  onSignedOut: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

type SortMode = 'newest' | 'oldest' | 'name';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  accessToken,
  onSignedOut,
  onToast,
}) => {
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [detailTarget, setDetailTarget] = useState<SubmissionRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SubmissionRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [zipProgress, setZipProgress] = useState<{ done: number; total: number } | null>(null);
  const [batchDownloading, setBatchDownloading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminSubmissions(accessToken);
      setAdminEmail(data.adminEmail);
      setSubmissions(data.submissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filenameMap = useMemo(() => buildSubmissionFilenameMap(submissions), [submissions]);

  const todayCount = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    return submissions.filter((s) => {
      const dt = new Date(s.created_at);
      return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
    }).length;
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? submissions.filter((s) => s.nickname.toLowerCase().includes(q))
      : [...submissions];

    list.sort((a, b) => {
      if (sortMode === 'name') {
        return a.nickname.localeCompare(b.nickname, 'ko-KR');
      }
      const ta = new Date(a.created_at).getTime();
      const tb = new Date(b.created_at).getTime();
      return sortMode === 'oldest' ? ta - tb : tb - ta;
    });

    return list;
  }, [submissions, searchQuery, sortMode]);

  const allFilteredSelected =
    filteredSubmissions.length > 0 &&
    filteredSubmissions.every((s) => selectedIds.has(s.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const s of filteredSubmissions) next.delete(s.id);
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const s of filteredSubmissions) next.add(s.id);
        return next;
      });
    }
  };

  const handleDownloadSinglePng = async (s: SubmissionRecord) => {
    try {
      const blob = await fetchAdminImageBlob(accessToken, s.image_path);
      const filename = filenameMap.get(s.id) || `${s.nickname}.png`;
      triggerBlobDownload(blob, filename);
      onToast(`${filename} 다운로드를 시작했습니다.`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'PNG 다운로드 실패', 'error');
    }
  };

  const handleBatchDownload = async () => {
    const targets = submissions.filter((s) => selectedIds.has(s.id));
    if (targets.length === 0) {
      onToast('다운로드할 캐릭터를 먼저 선택해 주세요.', 'info');
      return;
    }

    setBatchDownloading(true);
    try {
      for (const s of targets) {
        const blob = await fetchAdminImageBlob(accessToken, s.image_path);
        const filename = filenameMap.get(s.id) || `${s.nickname}.png`;
        triggerBlobDownload(blob, filename);
        await new Promise((r) => setTimeout(r, 180));
      }
      onToast(`선택한 ${targets.length}개 캐릭터 PNG 다운로드를 완료했습니다.`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : '일괄 다운로드 중 오류 발생', 'error');
    } finally {
      setBatchDownloading(false);
    }
  };

  const handleZipDownload = async () => {
    if (submissions.length === 0) {
      onToast('다운로드할 제출물이 없습니다.', 'info');
      return;
    }
    setZipProgress({ done: 0, total: submissions.length });
    try {
      await downloadSubmissionsZip(accessToken, submissions, (done, total) => {
        setZipProgress({ done, total });
      });
      onToast('전체 캐릭터 ZIP(PNG + CSV) 다운로드를 완료했습니다.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'ZIP 생성 중 오류가 발생했습니다.', 'error');
    } finally {
      setZipProgress(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteAdminSubmission(accessToken, deleteTarget.id);
      setSubmissions((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.id);
        return next;
      });
      onToast(`"${deleteTarget.nickname}" 제출물이 삭제되었습니다.`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : '삭제에 실패했습니다.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if test token
    }
    onSignedOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-violet-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-md">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-black text-violet-950 sm:text-lg">
                유희왕 MT 운영진 관리자 대시보드
              </h1>
              <p className="text-xs text-violet-600">
                {adminEmail ? `로그인 계정: ${adminEmail}` : '인증된 운영진 세션'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-violet-800 hover:bg-violet-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              캐릭터 메이커로
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-5 p-4 sm:p-6">
        {/* Stats row */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-violet-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-violet-600">
              <Users className="h-4 w-4" />
              <span>전체 제출 인원</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-violet-950">{submissions.length}명</p>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-fuchsia-600">
              <CalendarCheck className="h-4 w-4" />
              <span>오늘 제출 인원</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-violet-950">{todayCount}명</p>
          </div>

          <div className="col-span-2 rounded-2xl border border-violet-200 bg-white p-4 shadow-xs sm:col-span-1">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-600">
              <CheckSquare className="h-4 w-4" />
              <span>선택된 캐릭터</span>
            </div>
            <p className="mt-1.5 text-2xl font-black text-violet-950">{selectedIds.size}개</p>
          </div>
        </section>

        {/* Controls & Export Toolbar */}
        <section className="flex flex-col gap-3 rounded-2xl border border-violet-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-52 flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="이름 또는 닉네임 검색..."
                  className="w-full rounded-xl border border-violet-200 bg-violet-50/40 py-2 pl-9 pr-3 text-xs font-semibold text-violet-950 outline-none focus:border-violet-500 focus:bg-white"
                />
              </div>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="정렬 기준"
                className="rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-violet-900 outline-none focus:border-violet-500"
              >
                <option value="newest">제출 최신순</option>
                <option value="oldest">제출 오래된순</option>
                <option value="name">이름/닉네임순</option>
              </select>

              <button
                type="button"
                onClick={toggleSelectAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800 hover:bg-violet-100"
              >
                {allFilteredSelected ? (
                  <CheckSquare className="h-3.5 w-3.5" />
                ) : (
                  <Square className="h-3.5 w-3.5" />
                )}
                <span>{allFilteredSelected ? '선택 해제' : '전체 선택'}</span>
              </button>

              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-violet-700 hover:bg-violet-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>새로고침</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleBatchDownload}
                disabled={selectedIds.size === 0 || batchDownloading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-900 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {batchDownloading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span>선택 일괄 다운로드 ({selectedIds.size})</span>
              </button>

              <button
                type="button"
                onClick={() => downloadSubmissionsCsv(submissions)}
                disabled={submissions.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-40"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>제출자 CSV 다운로드</span>
              </button>

              <button
                type="button"
                onClick={handleZipDownload}
                disabled={submissions.length === 0 || zipProgress !== null}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:brightness-105 disabled:opacity-40"
              >
                {zipProgress ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>
                      ZIP 생성 중 ({zipProgress.done}/{zipProgress.total})
                    </span>
                  </>
                ) : (
                  <>
                    <Archive className="h-3.5 w-3.5" />
                    <span>전체 ZIP 다운로드</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Error state */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p>{error}</p>
              <p className="mt-1 text-xs font-normal text-rose-700">
                운영진 계정 권한 또는 Supabase 연결 상태를 확인한 뒤 새로고침을 눌러 주세요.
              </p>
            </div>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center gap-2 py-20 text-violet-700">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="text-sm font-bold">제출된 캐릭터 목록을 불러오는 중...</span>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredSubmissions.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-violet-300 bg-white/70 py-16 text-center">
            <p className="text-sm font-bold text-violet-900">
              {searchQuery ? '검색 결과와 일치하는 제출물이 없습니다.' : '아직 제출된 캐릭터가 없습니다.'}
            </p>
            <p className="mt-1 text-xs text-violet-600">
              부원들이 캐릭터를 제출하면 이곳에서 고해상도 투명 PNG로 확인할 수 있습니다.
            </p>
          </div>
        )}

        {/* Cards grid */}
        {!loading && filteredSubmissions.length > 0 && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredSubmissions.map((item) => (
              <SubmissionCard
                key={item.id}
                submission={item}
                selected={selectedIds.has(item.id)}
                filename={filenameMap.get(item.id) || `${item.nickname}.png`}
                onToggleSelect={toggleSelect}
                onViewDetail={setDetailTarget}
                onDownloadPng={handleDownloadSinglePng}
                onRequestDelete={setDeleteTarget}
              />
            ))}
          </section>
        )}
      </main>

      <DetailModal
        submission={detailTarget}
        filename={detailTarget ? filenameMap.get(detailTarget.id) || `${detailTarget.nickname}.png` : ''}
        onClose={() => setDetailTarget(null)}
        onDownloadPng={handleDownloadSinglePng}
      />

      <DeleteModal
        submission={deleteTarget}
        deleting={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
