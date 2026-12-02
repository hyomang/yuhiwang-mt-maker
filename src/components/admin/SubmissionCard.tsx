import React from 'react';
import { Calendar, Check, Download, Eye, Trash2 } from 'lucide-react';
import type { SubmissionRecord } from '../../types/character';

interface SubmissionCardProps {
  submission: SubmissionRecord;
  selected: boolean;
  filename: string;
  onToggleSelect: (id: string) => void;
  onViewDetail: (submission: SubmissionRecord) => void;
  onDownloadPng: (submission: SubmissionRecord) => void;
  onRequestDelete: (submission: SubmissionRecord) => void;
}

export const SubmissionCard: React.FC<SubmissionCardProps> = ({
  submission,
  selected,
  filename,
  onToggleSelect,
  onViewDetail,
  onDownloadPng,
  onRequestDelete,
}) => {
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-all hover:shadow-md ${
        selected
          ? 'border-violet-600 ring-2 ring-violet-200'
          : 'border-violet-200/80 hover:border-violet-300'
      }`}
    >
      {/* Multi-select checkbox */}
      <button
        type="button"
        onClick={() => onToggleSelect(submission.id)}
        aria-label={`${submission.nickname} 선택`}
        className={`absolute left-3 top-3 z-10 flex h-6 w-6 items-center justify-center rounded-lg border transition ${
          selected
            ? 'border-violet-600 bg-violet-600 text-white'
            : 'border-violet-300 bg-white/90 text-transparent hover:border-violet-500'
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[3]" />
      </button>

      {/* Transparent PNG thumbnail */}
      <div
        onClick={() => onViewDetail(submission)}
        className="checkerboard-bg relative flex h-52 cursor-pointer items-center justify-center overflow-hidden border-b border-violet-100 p-3"
      >
        {submission.image_url ? (
          <img
            src={submission.image_url}
            alt={submission.nickname}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <span className="text-xs font-semibold text-violet-400">이미지 미리보기 불가</span>
        )}
      </div>

      {/* Info & actions */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-extrabold text-violet-950">
              {submission.nickname}
            </h3>
            <span className="shrink-0 rounded-md bg-violet-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-violet-700">
              {filename}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Calendar className="h-3 w-3 text-violet-500" />
            {new Date(submission.created_at).toLocaleString('ko-KR')}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onViewDetail(submission)}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-violet-200 bg-violet-50 py-2 text-[11px] font-bold text-violet-800 hover:bg-violet-100"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>상세</span>
          </button>

          <button
            type="button"
            onClick={() => onDownloadPng(submission)}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-violet-600 py-2 text-[11px] font-bold text-white hover:bg-violet-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            onClick={() => onRequestDelete(submission)}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>삭제</span>
          </button>
        </div>
      </div>
    </article>
  );
};
