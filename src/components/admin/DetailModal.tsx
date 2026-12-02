import React, { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { SubmissionRecord } from '../../types/character';

interface DetailModalProps {
  submission: SubmissionRecord | null;
  filename: string;
  onClose: () => void;
  onDownloadPng: (submission: SubmissionRecord) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  submission,
  filename,
  onClose,
  onDownloadPng,
}) => {
  const [copied, setCopied] = useState(false);

  if (!submission) return null;

  const formattedJson = JSON.stringify(submission.config, null, 2);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-violet-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-violet-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-violet-100 px-5 py-4">
          <div>
            <h2 className="text-base font-black text-violet-950">
              {submission.nickname} — 상세 정보
            </h2>
            <p className="text-xs text-violet-600">
              제출 ID: <span className="font-mono">{submission.id}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="상세 모달 닫기"
            className="rounded-full p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-5 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <div className="checkerboard-bg flex h-72 items-center justify-center rounded-2xl border border-violet-200 p-3">
              {submission.image_url ? (
                <img
                  src={submission.image_url}
                  alt={submission.nickname}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-xs text-violet-400">이미지 없음</span>
              )}
            </div>

            <div className="rounded-2xl bg-violet-50 p-3 text-xs text-violet-900">
              <div className="flex justify-between py-1">
                <span className="font-semibold text-violet-600">다운로드 파일명</span>
                <span className="font-mono font-bold">{filename}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-semibold text-violet-600">제출 일시</span>
                <span className="font-bold">
                  {new Date(submission.created_at).toLocaleString('ko-KR')}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1">
                <span className="shrink-0 font-semibold text-violet-600">저장 경로</span>
                <span className="truncate font-mono text-[11px]">{submission.image_path}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDownloadPng(submission)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-105"
            >
              <Download className="h-4 w-4" />
              고해상도 2048×2048 PNG 다운로드
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-violet-950">
                원본 커스터마이징 데이터 (JSON)
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? '복사됨' : 'JSON 복사'}
              </button>
            </div>
            <pre className="max-h-96 flex-1 overflow-auto rounded-2xl border border-violet-200 bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-violet-100">
              {formattedJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
