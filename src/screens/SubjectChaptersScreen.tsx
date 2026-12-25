import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronRight,
  FolderOpen,
  IndianRupee,
  KeyRound,
  Lock,
  LockOpen,
  Play,
  Sparkles,
} from 'lucide-react';
import { useAdaptiveDisplay } from '../context/AdaptiveDisplayContext';
import { QuestionCountSelectorModal } from '../components/QuestionCountSelectorModal';
import { SubjectPaymentModal } from '../components/SubjectPaymentModal';
import { useTranslation } from '../i18n/translations';
import {
  PRICE_ALL_SUBJECTS,
  PRICE_SINGLE_SUBJECT,
  PRICE_TST_QUIZ_BUNDLE,
  isTstPracticeSubjectId,
  type PaymentRequest,
  type QuizChapter,
  type QuizSubject,
  type StudentProfile,
} from '../types/models';
import { buildInteractiveChapterQuestions } from '../utils/interactiveQuestionParser';
import { useAndroidBackHandler } from '../utils/androidBack';
import type { EffectiveStreakSnapshot } from '../utils/streakUtils';
import { getQuizSubscriptionStatus } from '../utils/subscriptionUtils';

interface SubjectChaptersScreenProps {
  subject: QuizSubject;
  student?: StudentProfile | null;
  isAdmin?: boolean;
  hasQuizAccess: boolean;
  hasUsedFreeMock: boolean;
  studentName: string;
  studentMobile: string;
  myPayments: PaymentRequest[];
  isBusy?: boolean;
  initialModalMode?: 'pay' | 'code' | null;
  onConsumeInitialModalMode?: () => void;
  streakSnapshot?: EffectiveStreakSnapshot | null;
  onBack: () => void;
  onStartMockTest: () => void;
  onStartChapterQuiz: (
    chapter: QuizChapter,
    options?: { questionCount?: number; shuffleQuestions?: boolean }
  ) => void;
  onSubmitPayment: (params: {
    studentName: string;
    mobileNumber: string;
    amountRupees: number;
    upiTransactionRef?: string;
    imageBlob: Blob;
    fallbackBase64: string;
    subjectId: string;
    academicYear?: string;
  }) => Promise<string | undefined>;
  onRedeemCode: (params: {
    code: string;
    name: string;
    mobile: string;
    expectedSubjectId?: string;
    academicYear?: string;
  }) => Promise<{ code: string; subjectId: string; academicYear?: string } | undefined>;
  onNotify?: (message: string, isError?: boolean) => void;
}

interface FolderGroupSummary {
  id: string;
  title: string;
  subtitle: string;
  chapters: QuizChapter[];
  questionCount: number;
  freeCount: number;
}

export const SubjectChaptersScreen: React.FC<SubjectChaptersScreenProps> = ({
  subject,
  student = null,
  isAdmin = false,
  hasQuizAccess,
  hasUsedFreeMock,
  studentName,
  studentMobile,
  myPayments,
  isBusy = false,
  initialModalMode = null,
  onConsumeInitialModalMode,
  streakSnapshot = null,
  onBack,
  onStartMockTest,
  onStartChapterQuiz,
  onSubmitPayment,
  onRedeemCode,
  onNotify,
}) => {
  const { lang, t } = useTranslation();
  const { useSplitLayout, isLargeScreen, isTvOrSmartBoard, gridColumns, isCompactHeight } =
    useAdaptiveDisplay();
  const [modalMode, setModalMode] = useState<'pay' | 'code' | null>(null);
  const [selectedFolderGroupId, setSelectedFolderGroupId] = useState<string | null>(null);
  const [pendingPracticeChapter, setPendingPracticeChapter] = useState<{
    chapter: QuizChapter;
    totalAvailable: number;
  } | null>(null);

  useEffect(() => {
    setSelectedFolderGroupId(null);
    setPendingPracticeChapter(null);
  }, [subject.id]);

  useAndroidBackHandler(true, () => {
    if (modalMode) {
      setModalMode(null);
      return true;
    }
    if (pendingPracticeChapter) {
      setPendingPracticeChapter(null);
      return true;
    }
    if (selectedFolderGroupId) {
      setSelectedFolderGroupId(null);
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (initialModalMode && !hasQuizAccess) {
      setModalMode(initialModalMode);
      onConsumeInitialModalMode?.();
    } else if (initialModalMode) {
      onConsumeInitialModalMode?.();
    }
  }, [hasQuizAccess, initialModalMode, onConsumeInitialModalMode]);

  const folderGroups = useMemo<FolderGroupSummary[]>(() => {
    const map = new Map<string, FolderGroupSummary>();
    for (const ch of subject.chapters) {
      if (!ch.folderGroupId) continue;
      let existing = map.get(ch.folderGroupId);
      if (!existing) {
        existing = {
          id: ch.folderGroupId,
          title: ch.folderGroupTitle ?? ch.folderGroupId,
          subtitle: ch.folderGroupSubtitle ?? '',
          chapters: [],
          questionCount: 0,
          freeCount: 0,
        };
        map.set(ch.folderGroupId, existing);
      }
      existing.chapters.push(ch);
      existing.questionCount += ch.questions.length;
      if (ch.isFreeUnlocked) existing.freeCount += 1;
    }
    return Array.from(map.values());
  }, [subject.chapters]);

  const hasSubFolders = folderGroups.length > 1;
  const activeFolderGroup = useMemo(
    () => folderGroups.find((g) => g.id === selectedFolderGroupId) ?? null,
    [folderGroups, selectedFolderGroupId]
  );

  const visibleChapters = useMemo(() => {
    if (!hasSubFolders) return subject.chapters;
    return activeFolderGroup ? activeFolderGroup.chapters : [];
  }, [hasSubFolders, activeFolderGroup, subject.chapters]);

  const totalQuestions = subject.chapters.reduce((sum, ch) => sum + ch.questions.length, 0);
  const containerMaxCls =
    isLargeScreen || gridColumns >= 2
      ? 'max-w-[1480px] px-3 sm:px-6'
      : 'max-w-[720px] px-3 sm:px-4';
  const isTstPractice = isTstPracticeSubjectId(subject.id);
  const isSanskrit = subject.id === 'sanskrit';
  const isGujarati = subject.id === 'gujarati';
  const isHindi = subject.id === 'hindi';
  const isEnglish = subject.id === 'english';
  const isStrictLocked = isSanskrit || isHindi;
  const isMockUnlocked = isStrictLocked ? hasQuizAccess : hasQuizAccess || !hasUsedFreeMock;
  const subStatus = useMemo(
    () => (isAdmin ? { state: 'none' as const } : getQuizSubscriptionStatus(student, subject.id)),
    [isAdmin, student, subject.id]
  );

  const handleHeaderBack = () => {
    if (hasSubFolders && selectedFolderGroupId !== null) {
      setSelectedFolderGroupId(null);
      return;
    }
    onBack();
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
        <div
          className={`${containerMaxCls} mx-auto ${
            isCompactHeight ? 'h-12' : 'h-14 sm:h-15'
          } flex items-center gap-2`}
        >
          <button
            type="button"
            onClick={handleHeaderBack}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="પાછા જાઓ"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-lg font-extrabold leading-tight truncate">
              {activeFolderGroup ? activeFolderGroup.title : subject.title}
            </h1>
          </div>
          <span className="rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold px-2.5 py-1 tabular-nums shrink-0">
            {totalQuestions} પ્રશ્નો
          </span>
        </div>
      </header>

      <main
        className={`${containerMaxCls} mx-auto py-4 sm:py-5 ${
          useSplitLayout
            ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
            : 'space-y-3.5'
        }`}
      >
        {/* Active Subscription Validity Strip (Non-admin unlocked users) */}
        {hasQuizAccess && !isAdmin && subStatus.state === 'active' && subStatus.academicYear && (
          <div className={useSplitLayout ? 'lg:col-span-12' : ''}>
            <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/45 border border-[#10B981]/35 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-bold text-[#065F46] dark:text-[#A7F3D0]">
              <span>
                {lang === 'en'
                  ? `Yearly Subscription (${subStatus.academicYear}) Active`
                  : `વાર્ષિક સબ્સ્ક્રિપ્શન (${subStatus.academicYear}) ચાલુ છે`}
              </span>
              <span className="shrink-0">
                {lang === 'en'
                  ? `Valid till ${subStatus.endLabelEn}`
                  : `${subStatus.endLabelGu} સુધી માન્ય`}
              </span>
            </div>
          </div>
        )}

        {/* In-Subject Unlock Banner (When locked in Std 10 or Std 9 TST) */}
        {!hasQuizAccess && (
          <div className={useSplitLayout ? 'lg:col-span-4 lg:sticky lg:top-20' : ''}>
            <div className="rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03] border border-[#F59E0B]/35 p-4 text-[#92400E] dark:text-[#FDE68A] space-y-2.5">
              {subStatus.state === 'upcoming' && subStatus.academicYear && (
                <div className="rounded-xl bg-[#DBEAFE] dark:bg-[#1E3A5F] border border-[#3B82F6]/35 px-3 py-2 text-xs font-extrabold text-[#1E3A8A] dark:text-[#DBEAFE]">
                  {lang === 'en'
                    ? `Session ${subStatus.academicYear} booked! Starts ${subStatus.startLabelEn} and valid till ${subStatus.endLabelEn}.`
                    : `સત્ર ${subStatus.academicYear} બુક થઈ ગયું છે! ${subStatus.startLabelGu} થી શરૂ થશે અને ${subStatus.endLabelGu} સુધી માન્ય રહેશે.`}
                </div>
              )}
              {subStatus.state === 'expired' && subStatus.academicYear && (
                <div className="rounded-xl bg-[#FEE2E2] dark:bg-[#7F1D1D]/55 border border-[#EF4444]/35 px-3 py-2 text-xs font-extrabold text-[#991B1B] dark:text-[#FECACA]">
                  {lang === 'en'
                    ? `Session ${subStatus.academicYear} ended on ${subStatus.endLabelEn}. Renew for the new academic year.`
                    : `સત્ર ${subStatus.academicYear} (${subStatus.endLabelGu}) પૂર્ણ થયું છે. નવા શૈક્ષણિક વર્ષ માટે રિન્યૂ કરો.`}
                </div>
              )}
              <p className="text-xs sm:text-sm font-extrabold">
                {isTstPractice
                  ? lang === 'en'
                    ? `Unlock TST Paper 1 & 2 Practice • ₹${PRICE_TST_QUIZ_BUNDLE}/yr`
                    : `TST પેપર 1 અને 2 બંને અનલૉક કરો • ₹${PRICE_TST_QUIZ_BUNDLE} (વાર્ષિક)`
                  : lang === 'en'
                    ? `Unlock ${subject.title} (₹${PRICE_SINGLE_SUBJECT}/yr) or All Subjects (₹${PRICE_ALL_SUBJECTS}/yr)`
                    : `${subject.title} અનલૉક કરો • ₹${PRICE_SINGLE_SUBJECT} અથવા બધા વિષયો ₹${PRICE_ALL_SUBJECTS} (વાર્ષિક)`}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="subject_unlock_pay_btn"
                  onClick={() => setModalMode('pay')}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  <span>{t.payTabLabel}</span>
                </button>
                <button
                  type="button"
                  data-testid="subject_unlock_code_btn"
                  onClick={() => setModalMode('code')}
                  className="min-h-[42px] px-3.5 rounded-xl bg-white/85 dark:bg-black/30 hover:bg-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>{t.codeTabLabel}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chapters / Sub-Folders Responsive Grid */}
        <div
          className={`${useSplitLayout && !hasQuizAccess ? 'lg:col-span-8' : useSplitLayout ? 'lg:col-span-12' : ''} ${
            gridColumns >= 2
              ? 'grid grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-3.5'
              : 'space-y-3'
          }`}
        >
          {/* Mock Test Card */}
          {!activeFolderGroup && (
            <button
              type="button"
              data-testid="board_mock_test_card"
              onClick={() => {
                if (isMockUnlocked) {
                  onStartMockTest();
                } else {
                  setModalMode('pay');
                }
              }}
              className={`${
                gridColumns >= 2 ? 'col-span-full' : ''
              } w-full text-left rounded-2xl border shadow-sm hover:shadow-md transition-all ${
                isTvOrSmartBoard ? 'p-4.5 gap-4' : 'p-4 gap-3.5'
              } flex items-center cursor-pointer ${
                isMockUnlocked
                  ? 'bg-gradient-to-r from-[#EEF2FF] via-white to-white dark:from-[#1E293B] dark:via-[#1E293B] dark:to-[#0F172A] border-[#1E3A8A]/25 dark:border-[#60A5FA]/35'
                  : 'bg-[#FFFBEB] dark:bg-[#1E293B] border-[#F59E0B]/40'
              }`}
            >
              <div
                className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
                style={{
                  backgroundColor: isMockUnlocked ? subject.accentHex : '#D97706',
                }}
              >
                {isMockUnlocked ? (
                  <Award className="h-6 w-6 text-white" />
                ) : (
                  <Lock className="h-5 w-5 text-white" />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  {isTstPractice ? `${subject.title} મોક ટેસ્ટ` : 'બોર્ડ પરીક્ષા મોક ટેસ્ટ'}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: subject.accentHex }}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>
                      {isTstPractice
                        ? '100 MCQ • 100 ગુણ'
                        : isGujarati
                          ? 'વિભાગ A, B, C'
                          : isHindi
                            ? 'વિભાગ A, B, C'
                            : isEnglish
                              ? 'Section A, C & D'
                              : isSanskrit
                                ? 'વિભાગ A થી E'
                                : 'પ્રશ્ન 1 થી 24'}
                    </span>
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      isMockUnlocked
                        ? 'bg-[#D1FAE5] text-[#064E3B] dark:bg-[#064E3B] dark:text-[#D1FAE5]'
                        : 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A]'
                    }`}
                  >
                    {hasQuizAccess
                      ? 'અનલિમિટેડ'
                      : isStrictLocked
                        ? `લૉક • ₹${PRICE_SINGLE_SUBJECT}`
                        : !hasUsedFreeMock
                          ? isTstPractice
                            ? '1 ફ્રી ડેમો'
                            : '1 ફ્રી'
                          : isTstPractice
                            ? `લૉક • ₹${PRICE_TST_QUIZ_BUNDLE}`
                            : 'લૉક'}
                  </span>
                </div>
              </div>

              {isMockUnlocked ? (
                <Play className="h-6 w-6 shrink-0" style={{ color: subject.accentHex }} />
              ) : (
                <Lock className="h-5 w-5 shrink-0 text-[#D97706]" />
              )}
            </button>
          )}

          {/* Nested Sub-Folder Cards (Sleek Professional Folder Style) */}
          {hasSubFolders && !activeFolderGroup && (
            <>
              {folderGroups.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  data-testid={`subfolder_card_${group.id}`}
                  onClick={() => setSelectedFolderGroupId(group.id)}
                  className={`${
                    gridColumns >= 2 ? 'col-span-full' : ''
                  } group relative w-full text-left pt-2.5 cursor-pointer`}
                >
                  {/* Folder Tab */}
                  <div
                    className="h-3 w-24 rounded-t-xl ml-4 transition-opacity"
                    style={{ backgroundColor: `${subject.accentHex}30` }}
                  />
                  {/* Folder Body */}
                  <div className="rounded-2xl rounded-tl-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] group-hover:border-slate-400 dark:group-hover:border-slate-500 shadow-sm group-hover:shadow-md transition-all p-4 flex items-center gap-3.5">
                    <div
                      className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${subject.accentHex}18` }}
                    >
                      <FolderOpen className="h-6 w-6" style={{ color: subject.accentHex }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {group.title}
                      </h3>
                      <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                        {group.chapters.length} વિભાગ • {group.questionCount} પ્રશ્નો
                      </p>
                    </div>

                    {!hasQuizAccess && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 px-2 py-0.5 text-[10px] font-extrabold shrink-0">
                        <Lock className="h-3 w-3" />
                        <span>લૉક</span>
                      </span>
                    )}
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              ))}
            </>
          )}

          {/* Active Sub-Folder Switcher Bar */}
          {hasSubFolders && activeFolderGroup && (
            <div
              className={`${
                gridColumns >= 2 ? 'col-span-full' : ''
              } rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-2.5 flex flex-wrap items-center gap-1.5`}
            >
              <button
                type="button"
                data-testid="back_to_all_subfolders_btn"
                onClick={() => setSelectedFolderGroupId(null)}
                className="min-h-[40px] px-3 rounded-xl bg-[#F1F5F9] dark:bg-[#0F172A] text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>બધા</span>
              </button>
              {folderGroups.map((group) => {
                const isSelected = group.id === activeFolderGroup.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setSelectedFolderGroupId(group.id)}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-white shadow-xs'
                        : 'bg-[#F8FAFC] dark:bg-[#0F172A]/70 text-[#475569] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#334155]'
                    }`}
                    style={isSelected ? { backgroundColor: subject.accentHex } : undefined}
                  >
                    {group.title}
                  </button>
                );
              })}
            </div>
          )}

          {visibleChapters.map((chapter) => {
            const isChapterUnlocked = hasQuizAccess || Boolean(chapter.isFreeUnlocked);
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  if (isChapterUnlocked) {
                    const playableCount = buildInteractiveChapterQuestions(chapter).length;
                    if (playableCount <= 1) {
                      onStartChapterQuiz(chapter);
                    } else {
                      setPendingPracticeChapter({
                        chapter,
                        totalAvailable: playableCount,
                      });
                    }
                  } else {
                    setModalMode('pay');
                  }
                }}
                className={`w-full h-full text-left rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] shadow-sm hover:shadow-md transition-all ${
                  isTvOrSmartBoard ? 'p-4.5 gap-4' : 'p-3.5 sm:p-4 gap-3.5'
                } flex items-center cursor-pointer`}
              >
                <div
                  className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isChapterUnlocked ? `${subject.accentHex}1A` : '#F1F5F9',
                  }}
                >
                  {hasQuizAccess ? (
                    <BookOpen className="h-5 w-5" style={{ color: subject.accentHex }} />
                  ) : chapter.isFreeUnlocked ? (
                    <LockOpen className="h-5 w-5" style={{ color: subject.accentHex }} />
                  ) : (
                    <Lock className="h-5 w-5 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="text-[11px] font-extrabold" style={{ color: subject.accentHex }}>
                    {chapter.chapterNumber}
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    {chapter.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="rounded-md bg-[#EFF4FA] dark:bg-[#0F172A] text-[#475569] dark:text-[#94A3B8] px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                      {chapter.questions.length} પ્રશ્નો
                    </span>
                    {!hasQuizAccess && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          chapter.isFreeUnlocked
                            ? 'bg-[#D1FAE5] text-[#064E3B] dark:bg-[#064E3B] dark:text-[#D1FAE5]'
                            : 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A]'
                        }`}
                      >
                        {chapter.isFreeUnlocked ? 'ફ્રી' : 'લૉક'}
                      </span>
                    )}
                  </div>
                </div>

                {isChapterUnlocked ? (
                  <Play className="h-5 w-5 shrink-0" style={{ color: subject.accentHex }} />
                ) : (
                  <Lock className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </button>
            );
          })}
        </div>
      </main>

      <QuestionCountSelectorModal
        isOpen={pendingPracticeChapter !== null}
        chapter={pendingPracticeChapter?.chapter ?? null}
        subject={subject}
        totalAvailable={pendingPracticeChapter?.totalAvailable ?? 1}
        streakSnapshot={streakSnapshot}
        onClose={() => setPendingPracticeChapter(null)}
        onConfirm={(questionCount, shuffleQuestions) => {
          const target = pendingPracticeChapter?.chapter;
          setPendingPracticeChapter(null);
          if (target) {
            onStartChapterQuiz(target, { questionCount, shuffleQuestions });
          }
        }}
      />

      <SubjectPaymentModal
        isOpen={modalMode !== null && !hasQuizAccess}
        defaultSubjectId={isTstPractice ? 'tst_quiz' : (subject.id as Exclude<typeof subject.id, 'tst_paper_1' | 'tst_paper_2'>)}
        initialMode={modalMode ?? 'pay'}
        studentName={studentName}
        studentMobile={studentMobile}
        myPayments={myPayments}
        isBusy={isBusy}
        onClose={() => setModalMode(null)}
        onSubmitPayment={onSubmitPayment}
        onRedeemCode={onRedeemCode}
        onNotify={onNotify}
      />
    </div>
  );
};
