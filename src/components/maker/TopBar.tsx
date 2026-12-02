import React from 'react';
import { Dices, RotateCcw, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopBarProps {
  onReset: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onReset }) => {
  return (
    <header className="z-20 flex shrink-0 items-center justify-between gap-3 border-b border-violet-200/80 bg-white/90 px-3 py-2.5 backdrop-blur-md sm:px-5">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 text-white shadow-md shadow-violet-500/25">
          <Dices className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-black tracking-tight text-violet-950 sm:text-base">
              유희왕 MT <span className="text-violet-600">CHARACTER MAKER</span>
            </h1>
            <span className="hidden rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700 md:inline-block">
              GOODS EDITION
            </span>
          </div>
          <p className="hidden truncate text-xs text-violet-700/80 sm:block">
            나만의 캐릭터를 꾸며 닉네임과 함께 제출해 주세요! 개인별 MT 카드 굿즈로 제작됩니다.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-800 transition hover:bg-violet-100 active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>초기화</span>
        </button>

        <Link
          to="/admin"
          title="운영진 관리자 페이지"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-700"
        >
          <Shield className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">운영진</span>
        </Link>
      </div>
    </header>
  );
};
