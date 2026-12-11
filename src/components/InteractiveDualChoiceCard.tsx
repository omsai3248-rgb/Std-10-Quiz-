import React from 'react';
import { CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import type { DualChoiceSpec } from '../types/models';

interface InteractiveDualChoiceCardProps {
  spec: DualChoiceSpec;
  /** Selected option index for each part (length = spec.parts.length, null until tapped) */
  selections: Array<number | null>;
  isSubmitted: boolean;
  optionFontPx?: number;
  optionMinHeightPx?: number;
  onSelectPartOption: (partIdx: number, optionIdx: number) => void;
}

/**
 * Renders Gujarati dual-word questions (e.g., "હાર | મસાણ — સમાનાર્થી શબ્દો શોધો",
 * "ઉપહાર | ઉપાહાર — અર્થભેદ", "કુતુહલ | ઊજાણી — સાચી જોડણી")
 * with 3 clean selectable options beside/below EACH word (NO A/B/C letters).
 * Automatically checks both together once both words are selected.
 */
export const InteractiveDualChoiceCard: React.FC<InteractiveDualChoiceCardProps> = ({
  spec,
  selections,
  isSubmitted,
  optionFontPx,
  optionMinHeightPx = 48,
  onSelectPartOption,
}) => {
  const selectedCount = selections.filter((v) => v !== null).length;

  return (
    <div data-testid="interactive_dual_choice_card" className="space-y-3 min-w-0">
      {!isSubmitted && (
        <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#0F766E] dark:text-[#5EEAD4]">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>
            દરેક શબ્દ સામે તેના 3 વિકલ્પમાંથી સાચો જવાબ પસંદ કરો ({selectedCount}/{spec.parts.length}):
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {spec.parts.map((part, partIdx) => {
          const pickedIdx = selections[partIdx];
          const isPartRight = isSubmitted && pickedIdx === part.correctIndex;
          const isPartWrong = isSubmitted && pickedIdx !== part.correctIndex;

          return (
            <div
              key={`${part.promptWord}_${partIdx}`}
              data-testid={`dual_part_row_${partIdx}`}
              className={`rounded-2xl border p-3 sm:p-3.5 space-y-2.5 transition-all shadow-2xs ${
                isSubmitted
                  ? isPartRight
                    ? 'bg-[#DCFCE7]/55 dark:bg-[#14532D]/45 border-[#16A34A]/60'
                    : 'bg-[#FEE2E2]/55 dark:bg-[#7F1D1D]/45 border-[#DC2626]/60'
                  : pickedIdx !== null
                    ? 'bg-[#F0FDFA]/70 dark:bg-[#134E4A]/35 border-[#0F766E]/55'
                    : 'bg-white dark:bg-[#1E293B] border-[#CBD5E1] dark:border-[#334155]'
              }`}
            >
              {/* Prompt Word Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center h-6 min-w-[24px] px-1.5 rounded-lg bg-[#1E3A8A] dark:bg-[#2563EB] text-white text-xs font-extrabold tabular-nums shrink-0">
                    {partIdx + 1}
                  </span>
                  <span className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] quiz-readable-text">
                    {part.promptWord}
                  </span>
                </div>

                {!isSubmitted && pickedIdx !== null && (
                  <span className="rounded-md bg-[#CCFBF1] dark:bg-[#115E59] text-[#0F766E] dark:text-[#99F6E4] px-2 py-0.5 text-[11px] font-extrabold shrink-0">
                    પસંદ કરેલ ✓
                  </span>
                )}
                {isPartRight && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#DCFCE7] dark:bg-[#14532D] text-[#14532D] dark:text-[#DCFCE7] px-2 py-0.5 text-[11px] font-extrabold shrink-0">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                    <span>સાચું</span>
                  </span>
                )}
                {isPartWrong && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FECACA] px-2 py-0.5 text-[11px] font-extrabold shrink-0">
                    <XCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                    <span>સાચું: {part.options[part.correctIndex]}</span>
                  </span>
                )}
              </div>

              {/* Exactly 3 Clean Word Buttons for this prompt word — NO A/B/C */}
              <div
                className={`grid gap-2 sm:gap-2.5 ${
                  part.options.some((o) => o.trim().length > 14)
                    ? 'grid-cols-1 sm:grid-cols-3'
                    : 'grid-cols-1 min-[420px]:grid-cols-3'
                }`}
              >
                {part.options.map((optText, optIdx) => {
                  const isChosen = pickedIdx === optIdx;
                  const isCorrectOpt = optIdx === part.correctIndex;

                  let btnCls =
                    'bg-[#F8FAFC] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#475569] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#0F766E] hover:bg-[#F0FDFA] dark:hover:bg-[#134E4A]/40';
                  if (isSubmitted) {
                    if (isCorrectOpt) {
                      btnCls =
                        'bg-[#DCFCE7] dark:bg-[#14532D] border-2 border-[#16A34A] text-[#14532D] dark:text-[#DCFCE7] font-extrabold';
                    } else if (isChosen) {
                      btnCls =
                        'bg-[#FEE2E2] dark:bg-[#7F1D1D] border-2 border-[#DC2626] text-[#7F1D1D] dark:text-[#FEE2E2] font-extrabold';
                    } else {
                      btnCls =
                        'bg-[#F8FAFC] dark:bg-[#0F172A]/60 border-[#E2E8F0] dark:border-[#334155] text-[#64748B] opacity-65';
                    }
                  } else if (isChosen) {
                    btnCls =
                      'bg-[#0F766E] border-2 border-[#0F766E] text-white font-extrabold shadow-xs';
                  }

                  return (
                    <button
                      key={`${optText}_${optIdx}`}
                      type="button"
                      data-testid={`dual_part_${partIdx}_opt_${optIdx}`}
                      disabled={isSubmitted}
                      onClick={() => onSelectPartOption(partIdx, optIdx)}
                      style={{
                        minHeight: `${Math.max(48, optionMinHeightPx - 2)}px`,
                        fontSize: optionFontPx ? `${optionFontPx}px` : undefined,
                        lineHeight: 1.55,
                      }}
                      className={`w-full min-w-0 rounded-xl border-2 px-3 py-2.5 font-bold flex items-center justify-center gap-1.5 text-center transition-all ${btnCls} ${
                        isSubmitted ? 'cursor-default' : 'cursor-pointer active:scale-[0.98]'
                      }`}
                    >
                      <span className="min-w-0 quiz-readable-text">{optText}</span>
                      {isSubmitted && isCorrectOpt && (
                        <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                      )}
                      {isSubmitted && isChosen && !isCorrectOpt && (
                        <XCircle className="h-4 w-4 text-[#DC2626] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
