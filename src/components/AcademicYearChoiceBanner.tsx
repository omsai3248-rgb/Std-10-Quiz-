import React from 'react';
import { Calendar, CalendarClock, CheckCircle2, Info } from 'lucide-react';
import {
  getAcademicYearBounds,
  getCurrentAcademicYear,
  getNextAcademicYear,
  isMarchOrApril,
  type AcademicYearId,
} from '../utils/subscriptionUtils';

interface AcademicYearChoiceBannerProps {
  selectedYear: AcademicYearId;
  onSelectYear: (year: AcademicYearId) => void;
  lang?: 'gu' | 'en';
  compact?: boolean;
  /** Optional override for admin or testing; when false/omitted, March/April automatically shows the choice prompt. */
  alwaysAllowChoice?: boolean;
}

export const AcademicYearChoiceBanner: React.FC<AcademicYearChoiceBannerProps> = ({
  selectedYear,
  onSelectYear,
  lang = 'gu',
  compact = false,
  alwaysAllowChoice = false,
}) => {
  const currentYear = getCurrentAcademicYear();
  const nextYear = getNextAcademicYear();
  const showChoicePrompt = alwaysAllowChoice || isMarchOrApril();
  const currentBounds = getAcademicYearBounds(currentYear);
  const nextBounds = getAcademicYearBounds(nextYear);
  const selectedBounds = getAcademicYearBounds(selectedYear);

  if (!showChoicePrompt) {
    return (
      <div
        data-testid="subscription_validity_banner"
        className={`rounded-2xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/90 dark:bg-blue-950/35 ${
          compact ? 'px-3 py-2' : 'px-3.5 py-2.5'
        } flex items-start gap-2.5`}
      >
        <Calendar className="h-4 w-4 text-[#1E3A8A] dark:text-[#93C5FD] shrink-0 mt-0.5" />
        <div className="min-w-0 text-xs leading-snug">
          <p className="font-extrabold text-[#1E3A8A] dark:text-[#93C5FD]">
            {lang === 'en'
              ? `Yearly Subscription • Session ${selectedBounds.id}`
              : `વાર્ષિક સબ્સ્ક્રિપ્શન • સત્ર ${selectedBounds.id}`}
          </p>
          <p className="text-[11px] font-semibold text-[#334155] dark:text-[#CBD5E1] mt-0.5">
            {lang === 'en'
              ? `Valid till ${selectedBounds.endLabelEn} (31 May to 31 May cycle)`
              : `${selectedBounds.endLabelGu} સુધી માન્ય રહેશે (31 મે થી 31 મે વાર્ષિક સત્ર)`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="march_april_academic_year_prompt"
      className="rounded-2xl border-2 border-amber-400 dark:border-amber-700 bg-amber-50/90 dark:bg-amber-950/30 p-3 space-y-2.5"
    >
      <div className="flex items-start gap-2">
        <CalendarClock className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
            {lang === 'en'
              ? 'Choose Your Academic Year Subscription'
              : 'તમે કયા શૈક્ષણિક વર્ષ (સત્ર) માટે લેવા માંગો છો?'}
          </p>
          <p className="text-[11px] font-semibold text-amber-800/90 dark:text-amber-200/80 mt-0.5 leading-snug">
            {lang === 'en'
              ? `Current session (${currentBounds.id}) ends on ${currentBounds.endLabelEn}. If you buy for next session (${nextBounds.id}), it will start on ${nextBounds.startLabelEn} and last till ${nextBounds.endLabelEn}.`
              : `હાલનું સત્ર (${currentBounds.id}) ${currentBounds.endLabelGu} ના રોજ પૂર્ણ થશે. જો તમે નવું સત્ર (${nextBounds.id}) પસંદ કરશો તો તમારું સબ્સ્ક્રિપ્શન ${nextBounds.startLabelGu} થી શરૂ થઈ ${nextBounds.endLabelGu} સુધી ચાલશે.`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          data-testid="select_academic_year_current"
          onClick={() => onSelectYear(currentYear)}
          className={`min-h-[48px] text-left rounded-xl border-2 p-2.5 transition-all cursor-pointer ${
            selectedYear === currentYear
              ? 'border-[#1E3A8A] bg-white dark:bg-[#0F172A] shadow-sm'
              : 'border-amber-200 dark:border-amber-800/70 bg-white/70 dark:bg-[#1E293B]/60'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {lang === 'en' ? `Current Year (${currentBounds.id})` : `ચાલુ વર્ષ (${currentBounds.id})`}
            </span>
            {selectedYear === currentYear && (
              <CheckCircle2 className="h-4 w-4 text-[#1E3A8A] dark:text-[#60A5FA] shrink-0" />
            )}
          </div>
          <p className="text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7] mt-0.5">
            {lang === 'en'
              ? `Starts immediately • Valid till ${currentBounds.endLabelEn}`
              : `તરત ચાલુ થશે • ${currentBounds.endLabelGu} સુધી માન્ય`}
          </p>
        </button>

        <button
          type="button"
          data-testid="select_academic_year_next"
          onClick={() => onSelectYear(nextYear)}
          className={`min-h-[48px] text-left rounded-xl border-2 p-2.5 transition-all cursor-pointer ${
            selectedYear === nextYear
              ? 'border-[#047857] bg-white dark:bg-[#0F172A] shadow-sm'
              : 'border-amber-200 dark:border-amber-800/70 bg-white/70 dark:bg-[#1E293B]/60'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {lang === 'en' ? `Next Year (${nextBounds.id})` : `આગામી વર્ષ (${nextBounds.id})`}
            </span>
            {selectedYear === nextYear && (
              <CheckCircle2 className="h-4 w-4 text-[#047857] dark:text-[#34D399] shrink-0" />
            )}
          </div>
          <p className="text-[11px] font-bold text-[#1D4ED8] dark:text-[#93C5FD] mt-0.5">
            {lang === 'en'
              ? `Starts ${nextBounds.startLabelEn} • Till ${nextBounds.endLabelEn}`
              : `${nextBounds.startLabelGu} થી શરૂ • ${nextBounds.endLabelGu} સુધી`}
          </p>
        </button>
      </div>

      {selectedYear === nextYear && (
        <p className="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>
            {lang === 'en'
              ? `Selected: ${nextBounds.id} — access will automatically activate on ${nextBounds.startLabelEn}.`
              : `પસંદ કરેલ સત્ર ${nextBounds.id}: તમારો એક્સેસ ${nextBounds.startLabelGu} થી આપમેળે ચાલુ થઈ જશે.`}
          </span>
        </p>
      )}
    </div>
  );
};
