import React, { useState } from 'react';
import { BottomBar } from '../components/maker/BottomBar';
import { CategorySidebar } from '../components/maker/CategorySidebar';
import { PartPanel } from '../components/maker/PartPanel';
import { SubmitModal } from '../components/maker/SubmitModal';
import { TopBar } from '../components/maker/TopBar';
import { Viewport3D } from '../components/maker/Viewport3D';
import { useCharacterHistory } from '../hooks/useCharacterHistory';
import { useToast } from '../hooks/useToast';
import { generateRandomCharacter } from '../lib/randomizer';
import type { CategoryId } from '../types/character';

export const MakerPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('face');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const { toasts, showToast } = useToast();

  const {
    config,
    canUndo,
    canRedo,
    lastSavedAt,
    updateConfig,
    undo,
    redo,
    reset,
    saveDraftNow,
  } = useCharacterHistory();

  const handleReset = () => {
    reset();
    showToast('캐릭터가 기본 상태로 초기화되었습니다.', 'info');
  };

  const handleRandomize = () => {
    const random = generateRandomCharacter();
    updateConfig(() => random);
    showToast('랜덤 캐릭터가 생성되었어요!', 'success');
  };

  const handleSaveDraft = () => {
    const ok = saveDraftNow();
    if (ok) {
      showToast('현재 캐릭터가 브라우저에 임시 저장되었습니다.', 'success');
    } else {
      showToast('임시 저장 중 오류가 발생했습니다.', 'error');
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f5f3ff]">
      <TopBar onReset={handleReset} />

      {/* Main workspace:
          Mobile: Sticky/fixed 3D viewport on top (~42% height), scrollable customization menu below
          Desktop (lg+): Left CategorySidebar | Center 3D Viewport | Right PartPanel */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <CategorySidebar activeCategory={activeCategory} onSelect={setActiveCategory} />

        {/* Center 3D preview (appears above category strip on mobile via order-first) */}
        <main className="order-first h-[40vh] min-h-60 w-full shrink-0 lg:order-none lg:h-auto lg:min-h-0 lg:flex-1">
          <Viewport3D config={config} onRandomize={handleRandomize} />
        </main>

        {/* Right / Bottom customization panel */}
        <div className="flex min-h-0 flex-1 overflow-y-auto lg:flex-none">
          <PartPanel category={activeCategory} config={config} onUpdate={updateConfig} />
        </div>
      </div>

      <BottomBar
        canUndo={canUndo}
        canRedo={canRedo}
        lastSavedAt={lastSavedAt}
        onUndo={undo}
        onRedo={redo}
        onSaveDraft={handleSaveDraft}
        onOpenSubmit={() => setSubmitModalOpen(true)}
      />

      <SubmitModal
        isOpen={submitModalOpen}
        config={config}
        onClose={() => setSubmitModalOpen(false)}
        onStartNew={reset}
      />

      {/* Toast notifications */}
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
    </div>
  );
};
