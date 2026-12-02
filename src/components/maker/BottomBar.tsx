import React from 'react';
import { CheckCircle2, Redo2, Save, Undo2 } from 'lucide-react';

interface BottomBarProps {
  canUndo: boolean;
  canRedo: boolean;
  lastSavedAt: string | null;
  onUndo: () => void;
  onRedo: () => void;
  onSaveDraft: () => void;
  onOpenSubmit: () => void;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  canUndo,
  canRedo,
  lastSavedAt,
  onUndo,
  onRedo,
  onSaveDraft,
  onOpenSubmit,
}) => {
  return (
    <footer className="z-20 flex shrink-0 flex-col gap-2 border-t border-violet-200/80 bg-white/95 px-3 py-2 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-2.5">
      <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-violet-200 bg-white px-2.5 py-2 text-xs font-bold text-violet-800 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
        >
          <Undo2 className="h-3.5 w-3.5 shrink-0" />
          <span>실행 취소</span>
        </button>

        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-violet-200 bg-white px-2.5 py-2 text-xs font-bold text-violet-800 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
        >
          <Redo2 className="h-3.5 w-3.5 shrink-0" />
          <span>다시 실행</span>
        </button>

        <button
          type="button"
          onClick={onSaveDraft}
          className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-violet-200 bg-violet-50 px-2.5 py-2 text-xs font-bold text-violet-800 transition hover:bg-violet-100 sm:px-3"
        >
          <Save className="h-3.5 w-3.5 shrink-0" />
          <span>임시 저장</span>
        </button>

        {lastSavedAt && (
          <span className="hidden whitespace-nowrap text-[11px] font-medium text-violet-600/80 md:inline">
            자동 저장됨 ({lastSavedAt})
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenSubmit}
        className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-105 active:scale-[0.98] sm:w-auto"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>완성 및 제출하기</span>
      </button>
    </footer>
  );
};
