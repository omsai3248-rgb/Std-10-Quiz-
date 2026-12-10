import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Link2,
  RotateCcw,
  Sparkles,
  Unlink2,
  XCircle,
} from 'lucide-react';
import { MathRichText } from './MathRichText';
import type { InteractiveMatchingSpec } from '../types/models';

const PAIR_PALETTES = [
  {
    bg: 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/45',
    border: 'border-[#2563EB] dark:border-[#60A5FA]',
    badge: 'bg-[#2563EB] text-white',
    pill: 'bg-[#DBEAFE] dark:bg-[#1E3A8A] text-[#1E40AF] dark:text-[#BFDBFE]',
  },
  {
    bg: 'bg-[#F0FDFA] dark:bg-[#134E4A]/50',
    border: 'border-[#0D9488] dark:border-[#2DD4BF]',
    badge: 'bg-[#0D9488] text-white',
    pill: 'bg-[#CCFBF1] dark:bg-[#115E59] text-[#115E59] dark:text-[#99F6E4]',
  },
  {
    bg: 'bg-[#FFFBEB] dark:bg-[#78350F]/45',
    border: 'border-[#D97706] dark:border-[#FBBF24]',
    badge: 'bg-[#D97706] text-white',
    pill: 'bg-[#FEF3C7] dark:bg-[#78350F] text-[#92400E] dark:text-[#FDE68A]',
  },
  {
    bg: 'bg-[#F5F3FF] dark:bg-[#4C1D95]/45',
    border: 'border-[#7C3AED] dark:border-[#A78BFA]',
    badge: 'bg-[#7C3AED] text-white',
    pill: 'bg-[#EDE9FE] dark:bg-[#4C1D95] text-[#5B21B6] dark:text-[#DDD6FE]',
  },
  {
    bg: 'bg-[#FFF1F2] dark:bg-[#881337]/45',
    border: 'border-[#E11D48] dark:border-[#FB7185]',
    badge: 'bg-[#E11D48] text-white',
    pill: 'bg-[#FFE4E6] dark:bg-[#881337] text-[#9F1239] dark:text-[#FECDD3]',
  },
];

interface DragState {
  leftIdx: number;
  label: string;
  text: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  isDragging: boolean;
  hoveredRightIdx: number | null;
}

interface InteractiveMatchingCardProps {
  spec: InteractiveMatchingSpec;
  /** Array of length spec.colA.length where value is matched colB index or null */
  userMapping: Array<number | null>;
  isSubmitted: boolean;
  plainText?: boolean;
  headerFontPx?: number;
  cellFontPx?: number;
  onChangeMapping: (nextMapping: Array<number | null>) => void;
  onSubmitMatch: () => void;
}

export const InteractiveMatchingCard: React.FC<InteractiveMatchingCardProps> = ({
  spec,
  userMapping,
  isSubmitted,
  plainText = false,
  headerFontPx,
  cellFontPx,
  onChangeMapping,
  onSubmitMatch,
}) => {
  const [activeLeftIdx, setActiveLeftIdx] = useState<number>(0);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const rightRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const suppressNextClickRef = useRef(false);

  // Reset active left focus whenever spec changes
  useEffect(() => {
    const firstUnmatched = userMapping.findIndex((m) => m === null);
    setActiveLeftIdx(firstUnmatched >= 0 ? firstUnmatched : 0);
  }, [spec]);

  const totalPairs = spec.colA.length;
  const matchedCount = userMapping.filter((v) => v !== null).length;
  const allMatched = matchedCount === totalPairs && totalPairs > 0;
  const isEnglish = spec.colATitle.toLowerCase().includes('column');

  const findNextUnmatched = (mapping: Array<number | null>, afterIdx: number): number => {
    for (let i = afterIdx + 1; i < mapping.length; i++) {
      if (mapping[i] === null) return i;
    }
    for (let i = 0; i < afterIdx; i++) {
      if (mapping[i] === null) return i;
    }
    return afterIdx;
  };

  const linkLeftToRight = (leftIdx: number, rightIdx: number) => {
    if (isSubmitted) return;
    const next = [...userMapping];
    // If clicking the exact same pair already linked, toggle unlink
    if (next[leftIdx] === rightIdx) {
      next[leftIdx] = null;
      onChangeMapping(next);
      setActiveLeftIdx(leftIdx);
      return;
    }
    // Remove rightIdx from any other left item first (1-to-1 matching)
    for (let i = 0; i < next.length; i++) {
      if (next[i] === rightIdx) next[i] = null;
    }
    next[leftIdx] = rightIdx;
    onChangeMapping(next);
    setActiveLeftIdx(findNextUnmatched(next, leftIdx));
  };

  const unlinkLeft = (leftIdx: number) => {
    if (isSubmitted) return;
    const next = [...userMapping];
    next[leftIdx] = null;
    onChangeMapping(next);
    setActiveLeftIdx(leftIdx);
  };

  const handleReset = () => {
    if (isSubmitted) return;
    onChangeMapping(Array.from({ length: totalPairs }, () => null));
    setActiveLeftIdx(0);
  };

  // Hit-test pointer coordinates against right column buttons
  const findRightIdxAtPoint = (x: number, y: number): number | null => {
    for (let i = 0; i < spec.colB.length; i++) {
      const el = rightRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (x >= rect.left - 8 && x <= rect.right + 8 && y >= rect.top - 6 && y <= rect.bottom + 6) {
        return i;
      }
    }
    return null;
  };

  const handleLeftPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    leftIdx: number
  ) => {
    if (isSubmitted) return;
    const item = spec.colA[leftIdx];
    if (!item) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      leftIdx,
      label: item.label,
      text: item.text,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      isDragging: false,
      hoveredRightIdx: null,
    });
  };

  const handleLeftPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || isSubmitted) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const movedEnough = dragState.isDragging || Math.hypot(dx, dy) > 12;
    if (!movedEnough) return;

    const hoveredRightIdx = findRightIdxAtPoint(e.clientX, e.clientY);
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            isDragging: true,
            hoveredRightIdx,
          }
        : null
    );
  };

  const handleLeftPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (dragState.isDragging) {
      suppressNextClickRef.current = true;
      const dropRightIdx = findRightIdxAtPoint(e.clientX, e.clientY);
      if (dropRightIdx !== null) {
        linkLeftToRight(dragState.leftIdx, dropRightIdx);
      }
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);
    }
    setDragState(null);
  };

  const correctPairCount = isSubmitted
    ? spec.correctMapping.reduce(
        (acc, expectedB, aIdx) => (userMapping[aIdx] === expectedB ? acc + 1 : acc),
        0
      )
    : 0;

  return (
    <div data-testid="interactive_matching_card" className="space-y-3 min-w-0 select-none">
      {/* Header & Instruction */}
      <div className="space-y-1">
        <div
          style={
            headerFontPx ? { fontSize: `${headerFontPx}px`, lineHeight: 1.45 } : undefined
          }
          className="font-bold text-[#0F172A] dark:text-[#F8FAFC] quiz-readable-text"
        >
          <MathRichText text={spec.header} plainText={plainText} />
        </div>

        {!isSubmitted ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#0F766E] dark:text-[#5EEAD4]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isEnglish
                  ? `Tap or drag ${spec.colA[activeLeftIdx]?.label ?? 'item'} to its match on the right`
                  : `ડાબી બાજુનો ક્રમ (${spec.colA[activeLeftIdx]?.label ?? '1.'}) પસંદ કરી જમણી બાજુ સાચો જવાબ ટૅપ કરો અથવા ખેંચીને જોડો`}
              </span>
            </div>
            {matchedCount > 0 && (
              <button
                type="button"
                data-testid="matching_reset_btn"
                onClick={handleReset}
                className="min-h-[34px] px-2.5 rounded-lg text-xs font-bold text-[#64748B] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>રીસેટ</span>
              </button>
            )}
          </div>
        ) : (
          <div
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs sm:text-sm font-extrabold ${
              correctPairCount === totalPairs
                ? 'bg-[#DCFCE7] dark:bg-[#14532D] text-[#14532D] dark:text-[#DCFCE7]'
                : 'bg-[#FEF3C7] dark:bg-[#78350F]/70 text-[#92400E] dark:text-[#FDE68A]'
            }`}
          >
            {correctPairCount === totalPairs ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
            )}
            <span>
              {correctPairCount === totalPairs
                ? `બધા ${totalPairs}/${totalPairs} જોડકાં સાચા! (+${totalPairs})`
                : `${correctPairCount} / ${totalPairs} જોડકાં સાચા`}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Two-Column Board */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 items-start">
        {/* Left Column: વિભાગ A */}
        <div className="space-y-2 min-w-0">
          <div className="rounded-lg bg-[#DBEAFE]/85 dark:bg-[#1E3A5F] px-2.5 py-1.5 text-center text-xs sm:text-sm font-extrabold text-[#1E3A8A] dark:text-[#DBEAFE]">
            {spec.colATitle}
          </div>

          {spec.colA.map((item, leftIdx) => {
            const linkedRightIdx = userMapping[leftIdx];
            const linkedRightItem =
              linkedRightIdx !== null ? spec.colB[linkedRightIdx] : null;
            const expectedRightIdx = spec.correctMapping[leftIdx];
            const expectedRightItem = spec.colB[expectedRightIdx];
            const isActive = !isSubmitted && activeLeftIdx === leftIdx;
            const palette = PAIR_PALETTES[leftIdx % PAIR_PALETTES.length];
            const isRightPair = isSubmitted && linkedRightIdx === expectedRightIdx;

            let cardClasses =
              'bg-white dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155]';
            if (isSubmitted) {
              cardClasses = isRightPair
                ? 'bg-[#DCFCE7]/90 dark:bg-[#14532D]/80 border-2 border-[#16A34A]'
                : 'bg-[#FEE2E2]/90 dark:bg-[#7F1D1D]/75 border-2 border-[#DC2626]';
            } else if (isActive) {
              cardClasses = `${palette.bg} border-2 ${palette.border} ring-2 ring-[#0F766E]/35 shadow-sm`;
            } else if (linkedRightIdx !== null) {
              cardClasses = `${palette.bg} border-2 ${palette.border}`;
            }

            return (
              <button
                key={item.id}
                type="button"
                data-testid={`match_left_${leftIdx}`}
                disabled={isSubmitted}
                onPointerDown={(e) => handleLeftPointerDown(e, leftIdx)}
                onPointerMove={handleLeftPointerMove}
                onPointerUp={handleLeftPointerUp}
                onPointerCancel={() => setDragState(null)}
                onClick={() => {
                  if (suppressNextClickRef.current || isSubmitted) return;
                  if (activeLeftIdx === leftIdx && linkedRightIdx !== null) {
                    unlinkLeft(leftIdx);
                  } else {
                    setActiveLeftIdx(leftIdx);
                  }
                }}
                style={{
                  touchAction: isSubmitted ? 'auto' : 'none',
                  fontSize: cellFontPx ? `${cellFontPx}px` : undefined,
                }}
                className={`w-full min-h-[54px] text-left rounded-xl border p-2.5 sm:p-3 transition-all space-y-1.5 ${cardClasses} ${
                  isSubmitted ? 'cursor-default' : 'cursor-pointer active:scale-[0.98]'
                }`}
              >
                <div className="flex items-start gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md text-xs font-extrabold shrink-0 tabular-nums ${
                      isSubmitted
                        ? isRightPair
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#DC2626] text-white'
                        : linkedRightIdx !== null || isActive
                          ? palette.badge
                          : 'bg-[#DBEAFE] dark:bg-[#1E3A5F] text-[#1E3A8A] dark:text-[#93C5FD]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="min-w-0 flex-1 font-semibold leading-snug text-[#0F172A] dark:text-[#F8FAFC] quiz-readable-text">
                    <MathRichText text={item.text} plainText={plainText} />
                  </span>
                </div>

                {/* Live link status pill */}
                {!isSubmitted && linkedRightItem && (
                  <div
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-extrabold ${palette.pill}`}
                  >
                    <Link2 className="h-3 w-3 shrink-0" />
                    <span className="truncate">જોડ્યું: {linkedRightItem.label}</span>
                  </div>
                )}

                {!isSubmitted && !linkedRightItem && isActive && (
                  <div className="inline-flex items-center gap-1 rounded-md bg-[#0F766E]/10 dark:bg-[#14B8A6]/20 px-2 py-0.5 text-[11px] font-bold text-[#0F766E] dark:text-[#5EEAD4]">
                    <span>જમણી બાજુ પસંદ કરો →</span>
                  </div>
                )}

                {/* Submitted Result */}
                {isSubmitted && (
                  <div className="space-y-1 pt-0.5">
                    {isRightPair ? (
                      <div className="inline-flex items-center gap-1 rounded-md bg-[#16A34A]/15 px-2 py-0.5 text-[11px] font-extrabold text-[#14532D] dark:text-[#DCFCE7]">
                        <Check className="h-3.5 w-3.5 shrink-0" />
                        <span>સાચો જોડ: {expectedRightItem?.label}</span>
                      </div>
                    ) : (
                      <div className="space-y-1 text-[11px]">
                        {linkedRightItem && (
                          <div className="inline-flex items-center gap-1 rounded-md bg-[#DC2626]/15 px-2 py-0.5 font-bold text-[#991B1B] dark:text-[#FECACA] line-through">
                            <Unlink2 className="h-3 w-3 shrink-0" />
                            <span>તમારો જોડ: {linkedRightItem.label}</span>
                          </div>
                        )}
                        {expectedRightItem && (
                          <div className="rounded-md bg-[#DCFCE7] dark:bg-[#14532D] border border-[#16A34A]/40 px-2 py-1 font-extrabold text-[#14532D] dark:text-[#DCFCE7] leading-snug">
                            ✓ સાચો: {expectedRightItem.label}{' '}
                            <MathRichText text={expectedRightItem.text} plainText={plainText} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Column: વિભાગ B */}
        <div className="space-y-2 min-w-0">
          <div className="rounded-lg bg-[#E0E7FF]/90 dark:bg-[#312E81] px-2.5 py-1.5 text-center text-xs sm:text-sm font-extrabold text-[#3730A3] dark:text-[#E0E7FF]">
            {spec.colBTitle}
          </div>

          {spec.colB.map((item, rightIdx) => {
            const pairedLeftIdx = userMapping.findIndex((m) => m === rightIdx);
            const isPaired = pairedLeftIdx !== -1;
            const palette = isPaired ? PAIR_PALETTES[pairedLeftIdx % PAIR_PALETTES.length] : null;
            const isHoveredDrop = dragState?.isDragging && dragState.hoveredRightIdx === rightIdx;

            const correctLeftIdxForThisRight = spec.correctMapping.findIndex((m) => m === rightIdx);
            const isCorrectlyPaired =
              isSubmitted && isPaired && spec.correctMapping[pairedLeftIdx] === rightIdx;

            let rightCls =
              'bg-white dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155] hover:border-[#0F766E]';
            if (isSubmitted) {
              if (isCorrectlyPaired) {
                rightCls = 'bg-[#DCFCE7]/90 dark:bg-[#14532D]/80 border-2 border-[#16A34A]';
              } else if (isPaired) {
                rightCls = 'bg-[#FEE2E2]/85 dark:bg-[#7F1D1D]/70 border-2 border-[#DC2626]';
              } else if (correctLeftIdxForThisRight !== -1) {
                rightCls =
                  'bg-[#ECFDF5]/80 dark:bg-[#064E3B]/40 border border-dashed border-[#16A34A]';
              } else {
                rightCls = 'bg-[#F8FAFC] dark:bg-[#0F172A]/60 border-[#E2E8F0] dark:border-[#334155] opacity-65';
              }
            } else if (isHoveredDrop) {
              rightCls =
                'bg-[#CCFBF1] dark:bg-[#134E4A] border-2 border-[#0F766E] scale-[1.02] shadow-md';
            } else if (isPaired && palette) {
              rightCls = `${palette.bg} border-2 ${palette.border}`;
            }

            return (
              <button
                key={item.id}
                ref={(el) => {
                  rightRefs.current[rightIdx] = el;
                }}
                type="button"
                data-testid={`match_right_${rightIdx}`}
                disabled={isSubmitted}
                onClick={() => {
                  if (isSubmitted) return;
                  linkLeftToRight(activeLeftIdx, rightIdx);
                }}
                style={{
                  fontSize: cellFontPx ? `${cellFontPx}px` : undefined,
                }}
                className={`w-full min-h-[54px] text-left rounded-xl border p-2.5 sm:p-3 transition-all space-y-1.5 ${rightCls} ${
                  isSubmitted ? 'cursor-default' : 'cursor-pointer active:scale-[0.98]'
                }`}
              >
                <div className="flex items-start gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 rounded-md text-xs font-extrabold shrink-0 ${
                      isSubmitted && isCorrectlyPaired
                        ? 'bg-[#16A34A] text-white'
                        : isSubmitted && isPaired
                          ? 'bg-[#DC2626] text-white'
                          : isPaired && palette
                            ? palette.badge
                            : 'bg-[#E0E7FF] dark:bg-[#312E81] text-[#3730A3] dark:text-[#C7D2FE]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="min-w-0 flex-1 font-semibold leading-snug text-[#0F172A] dark:text-[#F8FAFC] quiz-readable-text">
                    <MathRichText text={item.text} plainText={plainText} />
                  </span>
                </div>

                {isPaired && palette && !isSubmitted && (
                  <div
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-extrabold ${palette.pill}`}
                  >
                    <Link2 className="h-3 w-3 shrink-0" />
                    <span>{spec.colA[pairedLeftIdx]?.label} સાથે જોડેલ</span>
                  </div>
                )}

                {isSubmitted && correctLeftIdxForThisRight !== -1 && (
                  <div className="inline-flex items-center gap-1 rounded-md bg-[#16A34A]/15 px-2 py-0.5 text-[11px] font-extrabold text-[#14532D] dark:text-[#DCFCE7]">
                    <Check className="h-3 w-3 shrink-0" />
                    <span>{spec.colA[correctLeftIdxForThisRight]?.label} નો સાચો જવાબ</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Done / Check All Pairs Button */}
      {!isSubmitted && (
        <button
          type="button"
          data-testid="matching_done_btn"
          disabled={!allMatched}
          onClick={onSubmitMatch}
          className="w-full min-h-[50px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white disabled:text-slate-500 dark:disabled:text-slate-400 text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed px-4 shadow-xs"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>
            {allMatched
              ? `બધા ${totalPairs} જોડકાં ચકાસો (Done)`
              : `બધા ${totalPairs} જોડકાં જોડો (${matchedCount}/${totalPairs})`}
          </span>
        </button>
      )}

      {/* Touch/Pointer Drag Floating Ghost Pill */}
      {dragState?.isDragging && (
        <div
          style={{
            position: 'fixed',
            left: `${dragState.x}px`,
            top: `${dragState.y}px`,
            transform: 'translate(-50%, -120%)',
            zIndex: 9999,
            pointerEvents: 'none',
          }}
          className="max-w-[240px] rounded-xl bg-[#0F766E] text-white px-3 py-2 shadow-2xl border-2 border-white/70 text-xs sm:text-sm font-extrabold flex items-center gap-1.5"
        >
          <span className="rounded bg-white/25 px-1.5 py-0.5">{dragState.label}</span>
          <span className="truncate">{dragState.text}</span>
        </div>
      )}
    </div>
  );
};
