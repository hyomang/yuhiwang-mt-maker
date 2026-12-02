import React from 'react';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import type { SubmissionRecord } from '../../types/character';

interface DeleteModalProps {
  submission: SubmissionRecord | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({
  submission,
  deleting,
  onCancel,
  onConfirm,
}) => {
  if (!submission) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-violet-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-3 text-rose-600">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900">제출물을 삭제하시겠습니까?</h2>
            <p className="text-xs text-slate-500">이 작업은 되돌릴 수 없습니다.</p>
          </div>
        </div>

        <p className="mt-4 rounded-2xl bg-rose-50 px-3.5 py-3 text-xs font-medium leading-relaxed text-rose-900">
          <span className="font-extrabold">{submission.nickname}</span>님의 제출 데이터와 저장된
          PNG 이미지 파일이 데이터베이스 및 스토리지에서 영구 삭제됩니다.
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {deleting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>삭제 중...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                <span>영구 삭제</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
