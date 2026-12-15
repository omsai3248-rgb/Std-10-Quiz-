import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  ListChecks,
  Minus,
  Play,
  Plus,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { useTranslation } from '../i18n/translations';
import type { QuizChapter, QuizSubject } from '../types/models';
import type { EffectiveStreakSnapshot } from '../utils/streakUtils';

interface QuestionCountSelectorModalProps {
  isOpen: boolean;
  chapter: QuizChapter | null;
  subject: QuizSubject;
  totalAvailable: number;
  streakSnapshot?: EffectiveStreakSnapshot | null;
  onClose: () => void;
  onConfirm: (questionCount: number | undefined, shuffleQuestions: boolean) => void;
}

export const QuestionCountSelectorModal: React.FC<QuestionCountSelectorModalProps> = ({
  isOpen,
  chapter,
  subject,
  totalAvailable,
  streakSnapshot = null,
  onClose,
  onConfirm,
}) => {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const safeTotal = Math.max(1, totalAvailable);

  const presetOptions = useMemo(() => {
    const presets: number[] = [];
    if (safeTotal > 5 && safeTotal <= 10) {
      presets.push(5);
    } else {
      for (const candidate of [10, 20, 30]) {
        if (candidate < safeTotal) {
          presets.push(candidate);
        }
      }
    }
    return presets;
  }, [safeTotal]);

  const [selectedCount, setSelectedCount] = useState<number>(safeTotal);
  const [customInputText, setCustomInputText] = useState<string>(String(safeTotal));
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(false);
  const [hasManuallyToggledShuffle, setHasManuallyToggledShuffle] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedCount(safeTotal);
    setCustomInputText(String(safeTotal));
    setShuffleQuestions(false);
    setHasManuallyToggledShuffle(false);
  }, [isOpen, chapter?.id, safeTotal]);

  if (!isOpen || !chapter) return null;

  const isAllSelected = selectedCount >= safeTotal;

  const applySelectedCount = (nextVal: number) => {
    const clamped = Math.max(1, Math.min(safeTotal, Math.round(nextVal)));
    setSelectedCount(clamped);
    setCustomInputText(String(clamped));
    if (!hasManuallyToggledShuffle) {
      setShuffleQuestions(clamped < safeTotal);
    }
  };

  const handleCustomInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, '');
    setCustomInputText(digitsOnly);
    if (!digitsOnly) return;
    const parsed = parseInt(digitsOnly, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      const clamped = Math.min(safeTotal, parsed);
      setSelectedCount(clamped);
      if (!hasManuallyToggledShuffle) {
        setShuffleQuestions(clamped < safeTotal);
      }
    }
  };

  const handleCustomInputBlur = () => {
    const parsed = parseInt(customInputText, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      applySelectedCount(1);
    } else {
      applySelectedCount(parsed);
    }
  };

  const handleConfirm = () => {
    const parsed = parseInt(customInputText, 10);
    const finalCount =
      !Number.isNaN(parsed) && parsed >= 1
        ? Math.max(1, Math.min(safeTotal, parsed))
        : selectedCount;
    const limit = finalCount >= safeTotal ? undefined : finalCount;
    onConfirm(limit, shuffleQuestions);
  };

  const completesStreakToday =
    streakSnapshot !== null &&
    !streakSnapshot.completedToday &&
    selectedCount >= streakSnapshot.remainingToday;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Select number of questions' : 'પ્રશ્નોની સંખ્યા પસંદ કરો'}
    >
      <div
        className="w-full sm:max-w-[440px] max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] shadow-2xl p-4 sm:p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
              style={{ backgroundColor: `${subject.accentHex}1A` }}
            >
              <ListChecks className="h-5 w-5" style={{ color: subject.accentHex }} />
            </div>
            <div className="min-w-0">
              <p
                className="text-[11px] font-extrabold uppercase tracking-wide"
                style={{ color: subject.accentHex }}
              >
                {chapter.chapterNumber} • {safeTotal} {isEn ? 'Questions' : 'પ્રશ્નો'}
              </p>
              <h2 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug line-clamp-2">
                {chapter.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'બંધ કરો'}
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Prompt Subtitle */}
        <p className="text-xs sm:text-sm font-bold text-[#475569] dark:text-[#CBD5E1]">
          {isEn
            ? 'How many questions do you want to practice?'
            : 'તમે કેટલા પ્રશ્નોની પ્રેક્ટિસ કરવા માંગો છો?'}
        </p>

        {/* Dynamic Preset Options (10, 20, 30, All based on totalAvailable) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {presetOptions.map((preset) => {
            const isSelected = selectedCount === preset;
            return (
              <button
                key={preset}
                type="button"
                data-testid={`question_count_preset_${preset}`}
                onClick={() => applySelectedCount(preset)}
                className={`min-h-[52px] rounded-2xl border px-3 py-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isSelected
                    ? 'text-white border-transparent shadow-md scale-[1.01]'
                    : 'bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:border-slate-400'
                }`}
                style={isSelected ? { backgroundColor: subject.accentHex } : undefined}
              >
                <span className="text-base font-black tabular-nums leading-none">{preset}</span>
                <span
                  className={`text-[10px] font-bold mt-1 ${
                    isSelected ? 'text-white/90' : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  {isEn ? 'Questions' : 'પ્રશ્નો'}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            data-testid="question_count_preset_all"
            onClick={() => applySelectedCount(safeTotal)}
            className={`min-h-[52px] rounded-2xl border px-3 py-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
              presetOptions.length === 0 ? 'col-span-2 sm:col-span-4' : ''
            } ${
              isAllSelected
                ? 'text-white border-transparent shadow-md scale-[1.01]'
                : 'bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:border-slate-400'
            }`}
            style={isAllSelected ? { backgroundColor: subject.accentHex } : undefined}
          >
            <span className="text-sm font-black leading-none">
              {isEn ? 'All' : 'બધા'} ({safeTotal})
            </span>
            <span
              className={`text-[10px] font-bold mt-1 ${
                isAllSelected ? 'text-white/90' : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              {isEn ? 'Full Set' : 'પૂર્ણ પ્રકરણ'}
            </span>
          </button>
        </div>

        {/* Custom Question Count Picker */}
        <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="custom-question-count-input"
              className="text-xs font-extrabold text-[#334155] dark:text-[#E2E8F0]"
            >
              {isEn
                ? `Custom Count (1 – ${safeTotal})`
                : `મનપસંદ સંખ્યા પસંદ કરો (1 થી ${safeTotal})`}
            </label>
            <span
              className="text-xs font-black tabular-nums px-2 py-0.5 rounded-lg"
              style={{
                backgroundColor: `${subject.accentHex}18`,
                color: subject.accentHex,
              }}
            >
              {selectedCount} / {safeTotal}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="question_count_decrease_btn"
              onClick={() => applySelectedCount(selectedCount - 1)}
              disabled={selectedCount <= 1}
              aria-label={isEn ? 'Decrease questions' : 'પ્રશ્નો ઘટાડો'}
              className="h-11 w-11 rounded-xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center text-[#0F172A] dark:text-[#F8FAFC] disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Minus className="h-4 w-4" />
            </button>

            <input
              id="custom-question-count-input"
              data-testid="question_count_custom_input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={customInputText}
              onChange={(e) => handleCustomInputChange(e.target.value)}
              onBlur={handleCustomInputBlur}
              className="h-11 flex-1 min-w-0 rounded-xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] px-3 text-center text-base font-black tabular-nums text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            />

            <button
              type="button"
              data-testid="question_count_increase_btn"
              onClick={() => applySelectedCount(selectedCount + 1)}
              disabled={selectedCount >= safeTotal}
              aria-label={isEn ? 'Increase questions' : 'પ્રશ્નો વધારો'}
              className="h-11 w-11 rounded-xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center text-[#0F172A] dark:text-[#F8FAFC] disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {safeTotal > 1 && (
            <input
              type="range"
              min={1}
              max={safeTotal}
              value={selectedCount}
              onChange={(e) => applySelectedCount(Number(e.target.value))}
              aria-label={isEn ? 'Question count slider' : 'પ્રશ્નોની સંખ્યા સ્લાઇડર'}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          )}
        </div>

        {/* Shuffle Toggle */}
        <button
          type="button"
          data-testid="question_count_shuffle_toggle"
          onClick={() => {
            setHasManuallyToggledShuffle(true);
            setShuffleQuestions((prev) => !prev);
          }}
          className="w-full min-h-[48px] rounded-2xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0 text-left">
            <Shuffle className="h-4 w-4 text-[#475569] dark:text-[#94A3B8] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                {isEn ? 'Shuffle Questions' : 'પ્રશ્નોનો ક્રમ બદલો (Shuffle)'}
              </p>
              <p className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
                {isEn
                  ? 'Pick random questions from this section'
                  : 'આ વિભાગમાંથી રેન્ડમ પ્રશ્નો પૂછશે'}
              </p>
            </div>
          </div>
          <span
            className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
              shuffleQuestions ? 'bg-[#10B981] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white shadow-xs block" />
          </span>
        </button>

        {/* Daily Streak Hint Strip */}
        {streakSnapshot && (
          <div
            className={`rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold border ${
              streakSnapshot.completedToday || completesStreakToday
                ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border-[#10B981]/35 text-[#065F46] dark:text-[#A7F3D0]'
                : 'bg-[#FFF7ED] dark:bg-[#431407]/50 border-[#F97316]/35 text-[#9A3412] dark:text-[#FDBA74]'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0 text-[#EA580C] dark:text-[#FB923C]" />
            <span className="flex-1 leading-snug">
              {streakSnapshot.completedToday
                ? isEn
                  ? `Today's streak complete! (${streakSnapshot.todayQuestions} questions played today)`
                  : `આજની સ્ટ્રીક પૂર્ણ થઈ ગઈ છે! (આજે ${streakSnapshot.todayQuestions} પ્રશ્નો રમાયા)`
                : completesStreakToday
                  ? isEn
                    ? `Playing ${selectedCount} questions will complete your 20-question daily streak!`
                    : `${selectedCount} પ્રશ્નો રમવાથી તમારી આજની 20 પ્રશ્નોની સ્ટ્રીક પૂર્ણ થશે!`
                  : isEn
                    ? `${streakSnapshot.todayQuestions}/${streakSnapshot.minQuestions} played today • ${streakSnapshot.remainingToday} more needed for daily streak.`
                    : `આજે ${streakSnapshot.todayQuestions}/${streakSnapshot.minQuestions} પ્રશ્નો રમાયા • દૈનિક સ્ટ્રીક માટે વધુ ${streakSnapshot.remainingToday} બાકી.`}
            </span>
            {completesStreakToday && <Sparkles className="h-4 w-4 shrink-0 text-[#059669]" />}
          </div>
        )}

        {/* Primary Action Button */}
        <button
          type="button"
          data-testid="confirm_question_count_btn"
          onClick={handleConfirm}
          className="w-full min-h-[52px] rounded-2xl text-white font-extrabold text-sm sm:text-base shadow-md hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          style={{ backgroundColor: subject.accentHex }}
        >
          <Play className="h-5 w-5 fill-current" />
          <span>
            {isEn
              ? `Start Quiz • ${selectedCount} ${selectedCount === 1 ? 'Question' : 'Questions'}`
              : `ક્વિઝ શરૂ કરો • ${selectedCount} પ્રશ્નો`}
          </span>
        </button>
      </div>
    </div>
  );
};
