import React, { useRef, useState } from 'react';
import { Check, CheckCircle2, GripHorizontal, Sparkles, XCircle } from 'lucide-react';
import { MathRichText } from './MathRichText';
import type { QuizQuestion } from '../types/models';

const BLANK_SPLIT_REGEX = /(_{3,}|\.{4,})/;

interface FillBlankSentenceProps {
  question: QuizQuestion;
  chosenIndex: number | undefined;
  isHoveredDrop?: boolean;
  plainText?: boolean;
  questionFontPx?: number;
  questionLineHeight?: number;
}

/**
 * Renders a Fill-in-the-Blank question sentence with an inline interactive
 * blank drop-zone pill that highlights during drag-and-drop and fills with the chosen word.
 */
export const FillBlankSentenceCard: React.FC<FillBlankSentenceProps> = ({
  question,
  chosenIndex,
  isHoveredDrop = false,
  plainText = false,
  questionFontPx,
  questionLineHeight = 1.85,
}) => {
  const isAnswered = chosenIndex !== undefined;
  const chosenText = isAnswered ? question.options[chosenIndex] ?? '' : '';
  const correctText = question.options[question.correctIndex] ?? '';
  const isCorrect = isAnswered && chosenIndex === question.correctIndex;

  const match = question.questionText.match(BLANK_SPLIT_REGEX);
  const parts = match
    ? [
        question.questionText.slice(0, match.index ?? 0),
        question.questionText.slice((match.index ?? 0) + match[0].length),
      ]
    : [question.questionText, ''];

  return (
    <div
      data-testid="fill_blank_sentence"
      style={{
        fontSize: questionFontPx ? `${questionFontPx}px` : undefined,
        lineHeight: Math.max(1.85, questionLineHeight),
      }}
      className="font-bold text-[#0F172A] dark:text-[#F8FAFC] quiz-readable-text min-w-0"
    >
      <MathRichText text={parts[0]} plainText={plainText} />

      {/* Interactive Inline Blank Drop-Zone Pill */}
      {!isAnswered ? (
        <span
          data-fill-blank-dropzone="true"
          data-testid="fill_blank_dropzone"
          className={`inline-flex items-center justify-center align-baseline mx-1.5 px-3 py-0.5 min-w-[104px] min-h-[36px] rounded-xl border-2 border-dashed transition-all duration-150 ${
            isHoveredDrop
              ? 'bg-[#CCFBF1] dark:bg-[#134E4A] border-[#0F766E] dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#99F6E4] scale-105 shadow-md ring-2 ring-[#14B8A6]/40'
              : 'bg-[#EFF6FF] dark:bg-[#1E3A5F]/60 border-[#3B82F6] dark:border-[#60A5FA] text-[#1D4ED8] dark:text-[#93C5FD]'
          }`}
        >
          <span className="text-[0.78em] font-extrabold tracking-wide">
            {isHoveredDrop ? 'અહીં મૂકો' : '________'}
          </span>
        </span>
      ) : isCorrect ? (
        <span
          data-testid="fill_blank_filled_correct"
          className="inline-flex items-center gap-1 align-baseline mx-1.5 px-3 py-0.5 rounded-xl bg-[#DCFCE7] dark:bg-[#14532D] border-2 border-[#16A34A] text-[#14532D] dark:text-[#DCFCE7] font-extrabold"
        >
          <Check className="h-4 w-4 shrink-0 text-[#16A34A]" />
          <MathRichText text={chosenText} plainText={plainText} />
        </span>
      ) : (
        <span
          data-testid="fill_blank_filled_wrong"
          className="inline-flex flex-wrap items-center gap-1.5 align-baseline mx-1.5"
        >
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-xl bg-[#FEE2E2] dark:bg-[#7F1D1D] border border-[#DC2626] text-[#991B1B] dark:text-[#FECACA] line-through font-bold">
            <MathRichText text={chosenText} plainText={plainText} />
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl bg-[#DCFCE7] dark:bg-[#14532D] border-2 border-[#16A34A] text-[#14532D] dark:text-[#DCFCE7] font-extrabold">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
            <MathRichText text={correctText} plainText={plainText} />
          </span>
        </span>
      )}

      {parts[1] && <MathRichText text={parts[1]} plainText={plainText} />}
    </div>
  );
};

interface DragWordState {
  optionIdx: number;
  text: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  isDragging: boolean;
}

interface FillBlankWordChipsPanelProps {
  question: QuizQuestion;
  chosenIndex: number | undefined;
  plainText?: boolean;
  optionFontPx?: number;
  optionMinHeightPx?: number;
  useThreeCol?: boolean;
  onSelectWord: (optionIdx: number) => void;
  onHoverDropZoneChange?: (hovered: boolean) => void;
}

/**
 * Displays ONLY the 3 clean word chips (NO A/B/C letters!) for Fill-in-the-Blank questions.
 * Supports BOTH instant single-tap AND smooth touch/mouse Drag-and-Drop onto the blank slot!
 */
export const FillBlankWordChipsPanel: React.FC<FillBlankWordChipsPanelProps> = ({
  question,
  chosenIndex,
  plainText = false,
  optionFontPx,
  optionMinHeightPx = 54,
  useThreeCol,
  onSelectWord,
  onHoverDropZoneChange,
}) => {
  const [dragState, setDragState] = useState<DragWordState | null>(null);
  const suppressClickRef = useRef(false);
  const isAnswered = chosenIndex !== undefined;

  const isOverDropZone = (x: number, y: number): boolean => {
    const dropEl = document.querySelector('[data-fill-blank-dropzone="true"]');
    if (dropEl) {
      const r = dropEl.getBoundingClientRect();
      if (x >= r.left - 34 && x <= r.right + 34 && y >= r.top - 34 && y <= r.bottom + 34) {
        return true;
      }
    }
    const cardEl = document.querySelector('[data-testid="quiz_question_card"]');
    if (cardEl) {
      const r = cardEl.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return true;
      }
    }
    return false;
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    optionIdx: number,
    text: string
  ) => {
    if (isAnswered) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragState({
      optionIdx,
      text,
      x: e.clientX,
      y: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      isDragging: false,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState || isAnswered) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    const draggingNow = dragState.isDragging || Math.hypot(dx, dy) > 10;
    if (!draggingNow) return;

    const over = isOverDropZone(e.clientX, e.clientY);
    onHoverDropZoneChange?.(over);
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            isDragging: true,
          }
        : null
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const wasDragging = dragState.isDragging;
    const pickedIdx = dragState.optionIdx;
    onHoverDropZoneChange?.(false);
    setDragState(null);

    if (wasDragging) {
      suppressClickRef.current = true;
      if (isOverDropZone(e.clientX, e.clientY)) {
        onSelectWord(pickedIdx);
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  const hasLongOption = question.options.some((opt) => opt.trim().length > 16);
  const gridColsClass =
    useThreeCol !== undefined
      ? useThreeCol
        ? 'grid-cols-3'
        : 'grid-cols-1'
      : hasLongOption
        ? 'grid-cols-1'
        : 'grid-cols-1 sm:grid-cols-3';

  return (
    <div
      data-testid="fill_blank_chips_panel"
      className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] p-3.5 sm:p-4 space-y-3 shadow-xs select-none"
    >
      {!isAnswered && (
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0F766E] dark:text-[#5EEAD4]">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className="quiz-readable-text">
            સાચો શબ્દ ટૅપ કરો અથવા ખેંચીને (Drag) ખાલી જગ્યામાં મૂકો:
          </span>
        </div>
      )}

      {/* Exactly 3 Word Chips — NO A/B/C letter badges */}
      <div className={`grid gap-2.5 sm:gap-3 ${gridColsClass}`}>
        {question.options.map((word, idx) => {
          const isSelected = chosenIndex === idx;
          const isCorrect = idx === question.correctIndex;
          const isBeingDragged = dragState?.isDragging && dragState.optionIdx === idx;

          let chipCls =
            'bg-[#F8FAFC] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#475569] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#0F766E] hover:bg-[#F0FDFA] dark:hover:bg-[#134E4A]/40';
          if (isAnswered) {
            if (isCorrect) {
              chipCls =
                'bg-[#DCFCE7] dark:bg-[#14532D] border-2 border-[#16A34A] text-[#14532D] dark:text-[#DCFCE7] font-extrabold';
            } else if (isSelected) {
              chipCls =
                'bg-[#FEE2E2] dark:bg-[#7F1D1D] border-2 border-[#DC2626] text-[#7F1D1D] dark:text-[#FEE2E2] font-extrabold';
            } else {
              chipCls =
                'bg-[#F8FAFC] dark:bg-[#0F172A]/60 border-[#E2E8F0] dark:border-[#334155] text-[#64748B] opacity-65';
            }
          } else if (isBeingDragged) {
            chipCls =
              'bg-[#CCFBF1]/60 dark:bg-[#134E4A]/40 border-2 border-dashed border-[#0F766E] text-[#0F766E] opacity-55';
          }

          return (
            <button
              key={`${word}_${idx}`}
              type="button"
              data-testid={`fill_blank_word_${idx}`}
              disabled={isAnswered}
              onPointerDown={(e) => handlePointerDown(e, idx, word)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                onHoverDropZoneChange?.(false);
                setDragState(null);
              }}
              onClick={() => {
                if (suppressClickRef.current || isAnswered) return;
                onSelectWord(idx);
              }}
              style={{
                touchAction: isAnswered ? 'auto' : 'none',
                minHeight: `${Math.max(50, optionMinHeightPx)}px`,
                fontSize: optionFontPx ? `${optionFontPx}px` : undefined,
                lineHeight: 1.55,
              }}
              className={`w-full min-w-0 rounded-xl border-2 px-4 py-2.5 font-bold flex items-center justify-center gap-2 text-center transition-all shadow-2xs ${chipCls} ${
                isAnswered ? 'cursor-default' : 'cursor-grab active:cursor-grabbing active:scale-[0.98]'
              }`}
            >
              {!isAnswered && (
                <GripHorizontal className="h-4 w-4 text-[#94A3B8] shrink-0" />
              )}
              <span className="min-w-0 quiz-readable-text">
                <MathRichText text={word} plainText={plainText} />
              </span>
              {isAnswered && isCorrect && (
                <CheckCircle2 className="h-4.5 w-4.5 text-[#16A34A] shrink-0" />
              )}
              {isAnswered && isSelected && !isCorrect && (
                <XCircle className="h-4.5 w-4.5 text-[#DC2626] shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Floating Touch/Pointer Drag Ghost Chip */}
      {dragState?.isDragging && (
        <div
          style={{
            position: 'fixed',
            left: `${dragState.x}px`,
            top: `${dragState.y}px`,
            transform: 'translate(-50%, -125%)',
            zIndex: 9999,
            pointerEvents: 'none',
          }}
          className="rounded-xl bg-[#0F766E] text-white px-4 py-2.5 shadow-2xl border-2 border-white/80 text-sm sm:text-base font-extrabold"
        >
          <MathRichText text={dragState.text} plainText={plainText} />
        </div>
      )}
    </div>
  );
};
