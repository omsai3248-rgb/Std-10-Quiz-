import React, { useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Info,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useTranslation } from '../i18n/translations';
import {
  DAILY_STREAK_MIN_QUESTIONS,
  getLast7DaysCalendar,
  type EffectiveStreakSnapshot,
} from '../utils/streakUtils';

interface DailyStreakModalProps {
  isOpen: boolean;
  streak: EffectiveStreakSnapshot;
  onClose: () => void;
}

export const DailyStreakModal: React.FC<DailyStreakModalProps> = ({
  isOpen,
  streak,
  onClose,
}) => {
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const last7Days = useMemo(
    () => getLast7DaysCalendar(streak.streakHistoryDates),
    [streak.streakHistoryDates]
  );

  if (!isOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((streak.todayQuestions / Math.max(1, streak.minQuestions)) * 100)
  );

  const rules = isEn
    ? [
        `Play at least ${DAILY_STREAK_MIN_QUESTIONS} quiz questions in a day to earn that day's streak.`,
        `Playing fewer than ${DAILY_STREAK_MIN_QUESTIONS} questions will not count toward your daily streak.`,
        `Questions practiced across different chapters or subjects on the same day add up together toward the ${DAILY_STREAK_MIN_QUESTIONS}-question goal.`,
        `If you miss a day (fewer than ${DAILY_STREAK_MIN_QUESTIONS} questions), your streak resets back to 0 on the next day.`,
        'The daily streak day resets at 12:00 AM midnight Indian Standard Time (IST).',
      ]
    : [
        `દૈનિક સ્ટ્રીક માટે દરરોજ ક્વિઝમાં ઓછામાં ઓછા ${DAILY_STREAK_MIN_QUESTIONS} પ્રશ્નો રમવા જરૂરી છે.`,
        `${DAILY_STREAK_MIN_QUESTIONS} થી ઓછા પ્રશ્નો રમવાથી તે દિવસની સ્ટ્રીક ગણાશે નહીં.`,
        `એક જ દિવસમાં અલગ-અલગ વિષય કે પ્રકરણની ક્વિઝ રમીને કુલ ${DAILY_STREAK_MIN_QUESTIONS} પ્રશ્નો પૂરા થાય તો પણ આજની સ્ટ્રીક ગણાશે.`,
        `જો કોઈ એક દિવસ ${DAILY_STREAK_MIN_QUESTIONS} પ્રશ્નો પૂરા ન થાય, તો બીજા દિવસે સ્ટ્રીક ફરી 0 થી શરૂ થશે.`,
        'દિવસની ગણતરી ભારતીય સમય (IST — રાત્રે 12:00 વાગ્યે) મુજબ બદલાય છે.',
      ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Daily Quiz Streak' : 'દૈનિક ક્વિઝ સ્ટ્રીક'}
      onClick={onClose}
    >
      <div
        data-testid="daily_streak_modal"
        className="w-full sm:max-w-md max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm Streak Hero Header */}
        <div
          className={`relative px-5 pt-5 pb-6 text-white ${
            streak.completedToday
              ? 'bg-gradient-to-br from-[#EA580C] via-[#F97316] to-[#B45309]'
              : 'bg-gradient-to-br from-[#1E293B] via-[#334155] to-[#0F172A]'
          }`}
        >
          <button
            type="button"
            data-testid="close_streak_modal_btn"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'બંધ કરો'}
            className="absolute top-3.5 right-3.5 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-4 pr-10">
            <div
              className={`h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                streak.completedToday
                  ? 'bg-white/20 ring-2 ring-amber-200/70'
                  : 'bg-orange-500/20 ring-2 ring-orange-400/40'
              }`}
            >
              <Flame
                className={`h-9 w-9 ${
                  streak.completedToday
                    ? 'text-amber-200 fill-amber-200'
                    : streak.currentStreak > 0
                      ? 'text-orange-400 fill-orange-400/40'
                      : 'text-slate-300'
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide mb-1">
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>{isEn ? 'Daily Quiz Streak' : 'દૈનિક ક્વિઝ સ્ટ્રીક'}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span
                  data-testid="streak_modal_count"
                  className="text-3xl font-black leading-none tabular-nums"
                >
                  {streak.currentStreak}
                </span>
                <span className="text-sm font-extrabold opacity-90">
                  {isEn
                    ? streak.currentStreak === 1
                      ? 'Day Streak'
                      : 'Days Streak'
                    : 'દિવસની સ્ટ્રીક'}
                </span>
              </div>
              <p className="text-xs font-semibold text-white/85 mt-1 flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 shrink-0 text-amber-200" />
                <span>
                  {isEn
                    ? `Best Streak: ${streak.longestStreak} days`
                    : `શ્રેષ્ઠ સ્ટ્રીક: ${streak.longestStreak} દિવસ`}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Today's 20-Question Goal Progress */}
          <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                <Target className="h-4 w-4 text-orange-500 shrink-0" />
                <span>{isEn ? "Today's Streak Goal" : 'આજનો સ્ટ્રીક લક્ષ્ય'}</span>
              </div>
              <span
                data-testid="streak_today_progress_label"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                  streak.completedToday
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                    : 'bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300'
                }`}
              >
                {streak.completedToday && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>
                  {streak.todayQuestions} / {streak.minQuestions}{' '}
                  {isEn ? 'Qs' : 'પ્રશ્નો'}
                </span>
              </span>
            </div>

            <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  streak.completedToday
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
              {streak.completedToday
                ? isEn
                  ? "Awesome! You completed today's 20-question goal. Keep it up tomorrow!"
                  : 'શાબાશ! તમે આજના 20 પ્રશ્નો પૂરા કરી લીધા છે. કાલે પણ ચાલુ રાખો!'
                : streak.atRiskToday
                  ? isEn
                    ? `Play ${streak.remainingToday} more question${streak.remainingToday === 1 ? '' : 's'} today to protect your ${streak.currentStreak}-day streak!`
                    : `તમારી ${streak.currentStreak} દિવસની સ્ટ્રીક જાળવી રાખવા આજે વધુ ${streak.remainingToday} પ્રશ્નો રમો!`
                  : isEn
                    ? `Play ${streak.remainingToday} more question${streak.remainingToday === 1 ? '' : 's'} today to count today's streak.`
                    : `આજની સ્ટ્રીક ગણાવવા માટે વધુ ${streak.remainingToday} પ્રશ્નો ક્વિઝમાં રમો.`}
            </p>
          </div>

          {/* Last 7 Days Visual Tracker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#475569] dark:text-[#94A3B8] px-0.5">
              <span>{isEn ? 'Last 7 Days' : 'છેલ્લા 7 દિવસ'}</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                <Clock className="h-3 w-3" />
                <span>IST</span>
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {last7Days.map((day) => (
                <div
                  key={day.dateKey}
                  className={`rounded-xl p-2 flex flex-col items-center justify-center gap-1 border text-center ${
                    day.isCompleted
                      ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-300 dark:border-orange-700'
                      : day.isToday
                        ? 'bg-blue-50/70 dark:bg-blue-950/30 border-[#1E3A8A]/40 dark:border-blue-500/40'
                        : 'bg-slate-50 dark:bg-[#0F172A]/60 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                    {isEn ? day.weekdayEn : day.weekdayGu}
                  </span>
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center ${
                      day.isCompleted
                        ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xs'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {day.isCompleted ? (
                      <Flame className="h-3.5 w-3.5 fill-white" />
                    ) : (
                      <span className="text-[10px] font-extrabold tabular-nums">{day.dayNum}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Streak Rules Section */}
          <div
            data-testid="streak_rules_section"
            className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900 dark:text-amber-200">
              <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{isEn ? 'Daily Streak Rules' : 'દૈનિક સ્ટ્રીકના નિયમો'}</span>
            </div>
            <ul className="space-y-2">
              {rules.map((rule, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-[#334155] dark:text-[#CBD5E1]"
                >
                  <span className="h-5 w-5 rounded-full bg-amber-200/80 dark:bg-amber-900/70 text-amber-900 dark:text-amber-200 text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-2xl bg-[#1E3A8A] hover:bg-[#172554] text-white font-extrabold text-sm transition-colors cursor-pointer"
          >
            {isEn ? 'Got It' : 'સમજાઈ ગયું'}
          </button>
        </div>
      </div>
    </div>
  );
};
