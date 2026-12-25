import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
    stroke: '#2563EB',
  },
  {
    bg: 'bg-[#F0FDFA] dark:bg-[#134E4A]/50',
    border: 'border-[#0D9488] dark:border-[#2DD4BF]',
    badge: 'bg-[#0D9488] text-white',
    pill: 'bg-[#CCFBF1] dark:bg-[#115E59] text-[#115E59] dark:text-[#99F6E4]',
    stroke: '#0D9488',
  },
  {
    bg: 'bg-[#FFFBEB] dark:bg-[#78350F]/45',
    border: 'border-[#D97706] dark:border-[#FBBF24]',
    badge: 'bg-[#D97706] text-white',
    pill: 'bg-[#FEF3C7] dark:bg-[#78350F] text-[#92400E] dark:text-[#FDE68A]',
    stroke: '#D97706',
  },
  {
    bg: 'bg-[#F5F3FF] dark:bg-[#4C1D95]/45',
    border: 'border-[#7C3AED] dark:border-[#A78BFA]',
    badge: 'bg-[#7C3AED] text-white',
    pill: 'bg-[#EDE9FE] dark:bg-[#4C1D95] text-[#5B21B6] dark:text-[#DDD6FE]',
    stroke: '#7C3AED',
  },
  {
    bg: 'bg-[#FFF1F2] dark:bg-[#881337]/45',
    border: 'border-[#E11D48] dark:border-[#FB7185]',
    badge: 'bg-[#E11D48] text-white',
    pill: 'bg-[#FFE4E6] dark:bg-[#881337] text-[#9F1239] dark:text-[#FECDD3]',
    stroke: '#E11D48',
  },
];

type DragSide = 'left' | 'right';

interface DragState {
  side: DragSide;
  sourceIdx: number;
  label: string;
  text: string;
  startClientX: number;
  startClientY: number;
  clientX: number;
  clientY: number;
  anchorX: number;
  anchorY: number;
  targetX: number;
  targetY: number;
  isDragging: boolean;
  hoveredTargetIdx: number | null;
}

interface LineSegment {
  key: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  dashed?: boolean;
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

function triggerMatchHaptic(durationMs = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Haptics optional
  }
}

function buildCurvePath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(24, Math.abs(x2 - x1) * 0.55);
  const cx1 = x1 <= x2 ? x1 + dx : x1 - dx;
  const cx2 = x1 <= x2 ? x2 - dx : x2 + dx;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${cx1.toFixed(1)} ${y1.toFixed(1)}, ${cx2.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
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
  const [pairLines, setPairLines] = useState<LineSegment[]>([]);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rightRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const suppressNextClickRef = useRef(false);
  const lastHoveredRef = useRef<number | null>(null);

  // Reset active left focus whenever spec changes
  useEffect(() => {
    const firstUnmatched = userMapping.findIndex((m) => m === null);
    setActiveLeftIdx(firstUnmatched >= 0 ? firstUnmatched : 0);
  }, [spec]);

  const totalPairs = spec.colA.length;
  const matchedCount = userMapping.filter((v) => v !== null).length;
  const allMatched = matchedCount === totalPairs && totalPairs > 0;
  const isEnglish = spec.colATitle.toLowerCase().includes('column');

  const computePairLines = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const boardRect = board.getBoundingClientRect();
    const lines: LineSegment[] = [];

    for (let leftIdx = 0; leftIdx < spec.colA.length; leftIdx++) {
      const rightIdx = userMapping[leftIdx];
      if (rightIdx === null || rightIdx === undefined) continue;
      const leftEl = leftRefs.current[leftIdx];
      const rightEl = rightRefs.current[rightIdx];
      if (!leftEl || !rightEl) continue;

      const lRect = leftEl.getBoundingClientRect();
      const rRect = rightEl.getBoundingClientRect();
      const palette = PAIR_PALETTES[leftIdx % PAIR_PALETTES.length];
      const isRightPair = isSubmitted && spec.correctMapping[leftIdx] === rightIdx;

      lines.push({
        key: `${leftIdx}_${rightIdx}`,
        x1: lRect.right - boardRect.left - 1,
        y1: lRect.top + lRect.height / 2 - boardRect.top,
        x2: rRect.left - boardRect.left + 1,
        y2: rRect.top + rRect.height / 2 - boardRect.top,
        stroke: isSubmitted ? (isRightPair ? '#16A34A' : '#DC2626') : palette.stroke,
        dashed: isSubmitted && !isRightPair,
      });
    }
    setPairLines(lines);
  }, [isSubmitted, spec.colA.length, spec.correctMapping, userMapping]);

  useLayoutEffect(() => {
    computePairLines();
  }, [computePairLines, cellFontPx, headerFontPx]);

  useEffect(() => {
    const board = boardRef.current;
    if (!board || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', computePairLines);
      return () => window.removeEventListener('resize', computePairLines);
    }
    const ro = new ResizeObserver(() => computePairLines());
    ro.observe(board);
    return () => ro.disconnect();
  }, [computePairLines]);

  const findNextUnmatched = (mapping: Array<number | null>, afterIdx: number): number => {
    for (let i = afterIdx + 1; i < mapping.length; i++) {
      if (mapping[i] === null) return i;
    }
    for (let i = 0; i < afterIdx; i++) {
      if (mapping[i] === null) return i;
    }
    return afterIdx;
  };

  const linkLeftToRight = (leftIdx: number, rightIdx: number, toggleIfSame = true) => {
    if (isSubmitted) return;
    const next = [...userMapping];
    if (toggleIfSame && next[leftIdx] === rightIdx) {
      next[leftIdx] = null;
      onChangeMapping(next);
      setActiveLeftIdx(leftIdx);
      return;
    }
    // Enforce 1-to-1 matching
    for (let i = 0; i < next.length; i++) {
      if (next[i] === rightIdx) next[i] = null;
    }
    next[leftIdx] = rightIdx;
    onChangeMapping(next);
    triggerMatchHaptic(14);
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

  // Generous magnetic hit-test against opposite column cards (even across center gap)
  const findTargetIdxAtPoint = (
    clientX: number,
    clientY: number,
    sourceSide: DragSide
  ): number | null => {
    const board = boardRef.current;
    if (!board) return null;
    const boardRect = board.getBoundingClientRect();
    const targetSideIsRight = sourceSide === 'left';
    const refs = targetSideIsRight ? rightRefs.current : leftRefs.current;
    const count = targetSideIsRight ? spec.colB.length : spec.colA.length;

    // Require dragging noticeably towards the opposite column before snapping
    const midX = boardRect.left + boardRect.width * 0.5;
    const crossedThreshold = targetSideIsRight
      ? clientX >= midX - 28
      : clientX <= midX + 28;
    if (!crossedThreshold) return null;

    let bestIdx: number | null = null;
    let bestDist = Infinity;

    for (let i = 0; i < count; i++) {
      const el = refs[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      // Direct or padded vertical hit
      if (clientY >= rect.top - 10 && clientY <= rect.bottom + 10) {
        return i;
      }
      const centerY = rect.top + rect.height / 2;
      const dist = Math.abs(clientY - centerY);
      if (dist < 42 && dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const getAnchorPoint = (side: DragSide, idx: number): { x: number; y: number } | null => {
    const board = boardRef.current;
    const el = side === 'left' ? leftRefs.current[idx] : rightRefs.current[idx];
    if (!board || !el) return null;
    const boardRect = board.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    return {
      x: (side === 'left' ? rect.right : rect.left) - boardRect.left,
      y: rect.top + rect.height / 2 - boardRect.top,
    };
  };

  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    side: DragSide,
    sourceIdx: number
  ) => {
    if (isSubmitted) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const item = side === 'left' ? spec.colA[sourceIdx] : spec.colB[sourceIdx];
    const anchor = getAnchorPoint(side, sourceIdx);
    const board = boardRef.current;
    if (!item || !anchor || !board) return;

    const boardRect = board.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    lastHoveredRef.current = null;

    setDragState({
      side,
      sourceIdx,
      label: item.label,
      text: item.text,
      startClientX: e.clientX,
      startClientY: e.clientY,
      clientX: e.clientX,
      clientY: e.clientY,
      anchorX: anchor.x,
      anchorY: anchor.y,
      targetX: e.clientX - boardRect.left,
      targetY: e.clientY - boardRect.top,
      isDragging: false,
      hoveredTargetIdx: null,
    });
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || isSubmitted) return;
    const board = boardRef.current;
    if (!board) return;
    const dx = e.clientX - dragState.startClientX;
    const dy = e.clientY - dragState.startClientY;
    const movedEnough = dragState.isDragging || Math.hypot(dx, dy) > 8;
    if (!movedEnough) return;

    const boardRect = board.getBoundingClientRect();
    const hoveredTargetIdx = findTargetIdxAtPoint(e.clientX, e.clientY, dragState.side);

    let targetX = e.clientX - boardRect.left;
    let targetY = e.clientY - boardRect.top;

    if (hoveredTargetIdx !== null) {
      const targetAnchor = getAnchorPoint(
        dragState.side === 'left' ? 'right' : 'left',
        hoveredTargetIdx
      );
      if (targetAnchor) {
        targetX = targetAnchor.x;
        targetY = targetAnchor.y;
      }
      if (lastHoveredRef.current !== hoveredTargetIdx) {
        triggerMatchHaptic(8);
      }
    }
    lastHoveredRef.current = hoveredTargetIdx;

    setDragState((prev) =>
      prev
        ? {
            ...prev,
            clientX: e.clientX,
            clientY: e.clientY,
            targetX,
            targetY,
            isDragging: true,
            hoveredTargetIdx,
          }
        : null
    );
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (dragState.isDragging) {
      suppressNextClickRef.current = true;
      const dropTargetIdx = findTargetIdxAtPoint(e.clientX, e.clientY, dragState.side);
      if (dropTargetIdx !== null) {
        if (dragState.side === 'left') {
          linkLeftToRight(dragState.sourceIdx, dropTargetIdx, false);
        } else {
          linkLeftToRight(dropTargetIdx, dragState.sourceIdx, false);
        }
      }
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 80);
    }

    lastHoveredRef.current = null;
    setDragState(null);
  };

  const handleCardPointerCancel = () => {
    lastHoveredRef.current = null;
    setDragState(null);
  };

  const activeDragColor =
    dragState?.side === 'left'
      ? PAIR_PALETTES[dragState.sourceIdx % PAIR_PALETTES.length].stroke
      : '#0F766E';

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
                  ? `Swipe/drag a line between either side — or tap ${spec.colA[activeLeftIdx]?.label ?? 'item'} then its match`
                  : `બંને બાજુથી આંગળી સ્વાઇપ/ડ્રેગ કરીને લાઇન જોડો — અથવા (${spec.colA[activeLeftIdx]?.label ?? '1.'}) ટૅપ કરીને જોડો`}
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

      {/* Interactive Two-Column Board with SVG Live Connector Overlay */}
      <div
        ref={boardRef}
        className="relative grid grid-cols-2 gap-6 sm:gap-9 items-start"
      >
        {/* SVG Connector Overlay */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          style={{ zIndex: 1 }}
        >
          {pairLines.map((line) => (
            <g key={line.key}>
              <path
                d={buildCurvePath(line.x1, line.y1, line.x2, line.y2)}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={0.65}
                strokeWidth={5.5}
                strokeLinecap="round"
              />
              <path
                d={buildCurvePath(line.x1, line.y1, line.x2, line.y2)}
                fill="none"
                stroke={line.stroke}
                strokeWidth={3}
                strokeLinecap="round"
                strokeDasharray={line.dashed ? '6 5' : undefined}
              />
              <circle cx={line.x1} cy={line.y1} r={4} fill={line.stroke} />
              <circle cx={line.x2} cy={line.y2} r={4} fill={line.stroke} />
            </g>
          ))}

          {dragState?.isDragging && (
            <g>
              <path
                d={buildCurvePath(
                  dragState.anchorX,
                  dragState.anchorY,
                  dragState.targetX,
                  dragState.targetY
                )}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={0.75}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <path
                d={buildCurvePath(
                  dragState.anchorX,
                  dragState.anchorY,
                  dragState.targetX,
                  dragState.targetY
                )}
                fill="none"
                stroke={activeDragColor}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={dragState.hoveredTargetIdx !== null ? undefined : '7 5'}
              />
              <circle
                cx={dragState.anchorX}
                cy={dragState.anchorY}
                r={5.5}
                fill={activeDragColor}
              />
              <circle
                cx={dragState.targetX}
                cy={dragState.targetY}
                r={dragState.hoveredTargetIdx !== null ? 7 : 5}
                fill={activeDragColor}
                fillOpacity={dragState.hoveredTargetIdx !== null ? 1 : 0.75}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          )}
        </svg>

        {/* Left Column: વિભાગ A */}
        <div className="space-y-2.5 min-w-0 relative" style={{ zIndex: 2 }}>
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
            const isBeingDragged =
              dragState?.isDragging &&
              dragState.side === 'left' &&
              dragState.sourceIdx === leftIdx;
            const isHoveredDrop =
              dragState?.isDragging &&
              dragState.side === 'right' &&
              dragState.hoveredTargetIdx === leftIdx;
            const palette = PAIR_PALETTES[leftIdx % PAIR_PALETTES.length];
            const isRightPair = isSubmitted && linkedRightIdx === expectedRightIdx;

            let cardClasses =
              'bg-white dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155]';
            if (isSubmitted) {
              cardClasses = isRightPair
                ? 'bg-[#DCFCE7]/90 dark:bg-[#14532D]/80 border-2 border-[#16A34A]'
                : 'bg-[#FEE2E2]/90 dark:bg-[#7F1D1D]/75 border-2 border-[#DC2626]';
            } else if (isHoveredDrop) {
              cardClasses =
                'bg-[#CCFBF1] dark:bg-[#134E4A] border-2 border-[#0F766E] scale-[1.02] shadow-md';
            } else if (isBeingDragged) {
              cardClasses = `${palette.bg} border-2 ${palette.border} ring-2 ring-[#0F766E]/40 shadow-md scale-[1.01]`;
            } else if (isActive) {
              cardClasses = `${palette.bg} border-2 ${palette.border} ring-2 ring-[#0F766E]/35 shadow-sm`;
            } else if (linkedRightIdx !== null) {
              cardClasses = `${palette.bg} border-2 ${palette.border}`;
            }

            return (
              <button
                key={item.id}
                ref={(el) => {
                  leftRefs.current[leftIdx] = el;
                }}
                type="button"
                data-testid={`match_left_${leftIdx}`}
                disabled={isSubmitted}
                onPointerDown={(e) => handleCardPointerDown(e, 'left', leftIdx)}
                onPointerMove={handleCardPointerMove}
                onPointerUp={handleCardPointerUp}
                onPointerCancel={handleCardPointerCancel}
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
                className={`relative w-full min-h-[54px] text-left rounded-xl border p-2.5 sm:p-3 pr-3.5 transition-all space-y-1.5 ${cardClasses} ${
                  isSubmitted ? 'cursor-default' : 'cursor-grab active:cursor-grabbing active:scale-[0.99]'
                }`}
              >
                {/* Right-edge connector anchor dot */}
                <span
                  aria-hidden="true"
                  className={`absolute -right-[7px] top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-[#0F172A] shadow-xs transition-transform ${
                    isSubmitted
                      ? isRightPair
                        ? 'bg-[#16A34A]'
                        : 'bg-[#DC2626]'
                      : isHoveredDrop
                        ? 'bg-[#0F766E] scale-125'
                        : linkedRightIdx !== null || isActive || isBeingDragged
                          ? palette.badge.split(' ')[0]
                          : 'bg-[#94A3B8] dark:bg-[#475569]'
                  }`}
                />

                <div className="flex items-start gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md text-xs font-extrabold shrink-0 tabular-nums ${
                      isSubmitted
                        ? isRightPair
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#DC2626] text-white'
                        : linkedRightIdx !== null || isActive || isBeingDragged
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
                    <span>ડ્રેગ કરો →</span>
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
        <div className="space-y-2.5 min-w-0 relative" style={{ zIndex: 2 }}>
          <div className="rounded-lg bg-[#E0E7FF]/90 dark:bg-[#312E81] px-2.5 py-1.5 text-center text-xs sm:text-sm font-extrabold text-[#3730A3] dark:text-[#E0E7FF]">
            {spec.colBTitle}
          </div>

          {spec.colB.map((item, rightIdx) => {
            const pairedLeftIdx = userMapping.findIndex((m) => m === rightIdx);
            const isPaired = pairedLeftIdx !== -1;
            const palette = isPaired ? PAIR_PALETTES[pairedLeftIdx % PAIR_PALETTES.length] : null;
            const isBeingDragged =
              dragState?.isDragging &&
              dragState.side === 'right' &&
              dragState.sourceIdx === rightIdx;
            const isHoveredDrop =
              dragState?.isDragging &&
              dragState.side === 'left' &&
              dragState.hoveredTargetIdx === rightIdx;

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
            } else if (isBeingDragged) {
              rightCls =
                'bg-[#F0FDFA] dark:bg-[#134E4A] border-2 border-[#0F766E] ring-2 ring-[#0F766E]/40 shadow-md scale-[1.01]';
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
                onPointerDown={(e) => handleCardPointerDown(e, 'right', rightIdx)}
                onPointerMove={handleCardPointerMove}
                onPointerUp={handleCardPointerUp}
                onPointerCancel={handleCardPointerCancel}
                onClick={() => {
                  if (suppressNextClickRef.current || isSubmitted) return;
                  linkLeftToRight(activeLeftIdx, rightIdx, true);
                }}
                style={{
                  touchAction: isSubmitted ? 'auto' : 'none',
                  fontSize: cellFontPx ? `${cellFontPx}px` : undefined,
                }}
                className={`relative w-full min-h-[54px] text-left rounded-xl border p-2.5 sm:p-3 pl-3.5 transition-all space-y-1.5 ${rightCls} ${
                  isSubmitted ? 'cursor-default' : 'cursor-grab active:cursor-grabbing active:scale-[0.99]'
                }`}
              >
                {/* Left-edge connector anchor dot */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[7px] top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-[#0F172A] shadow-xs transition-transform ${
                    isSubmitted
                      ? isCorrectlyPaired
                        ? 'bg-[#16A34A]'
                        : isPaired
                          ? 'bg-[#DC2626]'
                          : 'bg-[#94A3B8] dark:bg-[#475569]'
                      : isHoveredDrop || isBeingDragged
                        ? 'bg-[#0F766E] scale-125'
                        : isPaired && palette
                          ? palette.badge.split(' ')[0]
                          : 'bg-[#94A3B8] dark:bg-[#475569]'
                  }`}
                />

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
    </div>
  );
};
