import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, Sparkles, X } from 'lucide-react';
import { submitCharacter, type SubmitResponse } from '../../lib/api';
import { sanitizeFilenameBase, triggerBlobDownload } from '../../lib/downloadHelpers';
import { exportCharacterPng, type ExportPngResult } from '../../three/exportPng';
import type { CharacterConfig } from '../../types/character';

interface SubmitModalProps {
  isOpen: boolean;
  config: CharacterConfig;
  onClose: () => void;
  onStartNew: () => void;
}

export const SubmitModal: React.FC<SubmitModalProps> = ({
  isOpen,
  config,
  onClose,
  onStartNew,
}) => {
  const [nickname, setNickname] = useState('');
  const [renderResult, setRenderResult] = useState<ExportPngResult | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmitResponse['submission'] | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    setSubmitted(null);
    setSubmitError(null);
    setRenderError(null);
    setRenderResult(null);
    setIsRendering(true);
    setIdempotencyKey(
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    );

    exportCharacterPng(config)
      .then((res) => {
        if (!cancelled) {
          setRenderResult(res);
          setIsRendering(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRenderError(
            err instanceof Error ? err.message : '고해상도 PNG 이미지를 생성하지 못했습니다.',
          );
          setIsRendering(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isRendering || !renderResult) return;

    const trimmed = nickname.trim();
    if (!trimmed) {
      setSubmitError('이름 또는 닉네임을 반드시 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await submitCharacter({
        nickname: trimmed,
        config,
        imageBase64: renderResult.dataUrl,
        idempotencyKey,
      });
      setSubmitted(response.submission);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : '제출 중 오류가 발생했습니다. 다시 시도해 주세요.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-violet-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-violet-200 bg-white p-5 shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="모달 닫기"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-700 disabled:opacity-40"
        >
          <X className="h-5 w-5" />
        </button>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
                <Sparkles className="h-3 w-3" />
                유희왕 MT 굿즈 제출
              </span>
              <h2 className="mt-1.5 text-lg font-black text-violet-950">
                캐릭터 최종 확인 및 제출
              </h2>
            </div>

            {/* Final 2048x2048 transparent PNG preview */}
            <div className="checkerboard-bg relative flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-violet-200">
              {isRendering && (
                <div className="flex flex-col items-center gap-2 text-violet-700">
                  <Loader2 className="h-7 w-7 animate-spin" />
                  <span className="text-xs font-bold">2048×2048 투명 PNG 생성 중...</span>
                </div>
              )}
              {renderError && (
                <div className="flex flex-col items-center gap-1.5 px-4 text-center text-rose-600">
                  <AlertCircle className="h-6 w-6" />
                  <span className="text-xs font-semibold">{renderError}</span>
                </div>
              )}
              {renderResult && (
                <>
                  <img
                    src={renderResult.dataUrl}
                    alt="최종 제출 캐릭터 미리보기"
                    className="h-full w-full object-contain p-2"
                  />
                  <span className="absolute bottom-2 right-2 rounded-full bg-violet-900/75 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {renderResult.width}×{renderResult.height} PNG · 투명배경
                  </span>
                </>
              )}
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-amber-900">
              완성된 캐릭터는 유희왕 MT 기념 굿즈 제작에 사용됩니다. 이름과 캐릭터 디자인을 다시 한번 확인해 주세요!
            </div>

            <div>
              <label htmlFor="nickname-input" className="mb-1.5 block text-xs font-extrabold text-violet-950">
                이름 또는 닉네임 <span className="text-rose-500">*</span>
              </label>
              <input
                id="nickname-input"
                type="text"
                required
                maxLength={30}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="예: 홍길동 / 보드게임왕"
                className="w-full rounded-xl border border-violet-200 bg-violet-50/40 px-3.5 py-2.5 text-sm font-semibold text-violet-950 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-200"
              />
            </div>

            {submitError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                다시 수정하기
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isRendering || !renderResult}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>제출 저장 중...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>제출 확인</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-black text-violet-950">제출이 완료되었어요!</h2>
              <p className="mt-1 text-xs font-medium text-violet-700">
                <span className="font-extrabold text-violet-900">{submitted.nickname}</span>님의 캐릭터가 안전하게 저장되었습니다.
              </p>
            </div>

            {renderResult && (
              <div className="checkerboard-bg flex h-56 w-full items-center justify-center rounded-2xl border border-violet-200">
                <img
                  src={renderResult.dataUrl}
                  alt={submitted.nickname}
                  className="h-full w-full object-contain p-2"
                />
              </div>
            )}

            <div className="w-full rounded-2xl bg-violet-50 p-3 text-left text-[11px] text-violet-900">
              <div className="flex justify-between gap-2 py-0.5">
                <span className="font-semibold text-violet-600">제출 ID</span>
                <span className="font-mono font-bold">{submitted.id}</span>
              </div>
              <div className="flex justify-between gap-2 py-0.5">
                <span className="font-semibold text-violet-600">제출 일시</span>
                <span className="font-bold">
                  {new Date(submitted.created_at).toLocaleString('ko-KR')}
                </span>
              </div>
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row">
              {renderResult && (
                <button
                  type="button"
                  onClick={() =>
                    triggerBlobDownload(
                      renderResult.blob,
                      `${sanitizeFilenameBase(submitted.nickname)}.png`,
                    )
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-800 hover:bg-violet-100"
                >
                  <Download className="h-4 w-4" />
                  내 캐릭터 PNG 저장
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onStartNew();
                  onClose();
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-105"
              >
                확인 및 돌아가기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
