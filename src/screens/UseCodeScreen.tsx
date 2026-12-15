import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Copy,
  Feather,
  FileText,
  FlaskConical,
  FolderOpen,
  Globe,
  GraduationCap,
  IndianRupee,
  KeyRound,
  Languages,
  Lock,
  Radio,
  ScrollText,
  ShoppingBag,
  Sparkles,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { useAdaptiveDisplay } from '../context/AdaptiveDisplayContext';
import {
  QUICK_BOOK_ALL_COVERS,
  QUICK_BOOK_PRICES,
} from '../data/quickBooksCatalog';
import { std10SubjectMetas } from '../data/curriculum/std10Curriculum';
import { AppUpdateFooterCard } from '../components/AppUpdateComponents';
import { ProFolderGraphic } from '../components/ProFolderCard';
import { QuickBookMockup } from '../components/QuickBookMockup';
import { SubjectPaymentModal } from '../components/SubjectPaymentModal';
import { useTranslation } from '../i18n/translations';
import type { SyncStatusSnapshot } from '../services/syncManager';
import {
  ALL_SUBJECT_IDS,
  PRICE_ALL_SUBJECTS,
  PRICE_SINGLE_SUBJECT,
  PRICE_TST_QUIZ_BUNDLE,
  displayPaymentTransactionRef,
  getSubjectDisplayName,
  resolvePaymentSubjectId,
  type PaymentRequest,
  type QuizSubjectId,
  type StudentProfile,
  type SubjectId,
} from '../types/models';
import { formatTimestampLabel, resolvePaymentImageSrc } from '../utils/imageUtils';
import { getQuizSubscriptionStatus } from '../utils/subscriptionUtils';

export type HomeFolderId = 'root' | 'std9' | 'std10';

const SUBJECT_FOLDER_STYLE: Record<
  SubjectId,
  { tab: string; start: string; end: string; icon: React.ReactNode }
> = {
  maths: {
    tab: '#1E3A8A',
    start: '#3B82F6',
    end: '#1D4ED8',
    icon: <Calculator className="h-4.5 w-4.5" />,
  },
  science: {
    tab: '#065F46',
    start: '#10B981',
    end: '#047857',
    icon: <FlaskConical className="h-4.5 w-4.5" />,
  },
  social_science: {
    tab: '#92400E',
    start: '#F59E0B',
    end: '#B45309',
    icon: <Globe className="h-4.5 w-4.5" />,
  },
  english: {
    tab: '#115E59',
    start: '#14B8A6',
    end: '#0F766E',
    icon: <Languages className="h-4.5 w-4.5" />,
  },
  gujarati: {
    tab: '#831843',
    start: '#EC4899',
    end: '#9D174D',
    icon: <Feather className="h-4.5 w-4.5" />,
  },
  hindi: {
    tab: '#9A3412',
    start: '#F97316',
    end: '#C2410C',
    icon: <ScrollText className="h-4.5 w-4.5" />,
  },
  sanskrit: {
    tab: '#7C2D12',
    start: '#EA580C',
    end: '#9A3412',
    icon: <BookOpen className="h-4.5 w-4.5" />,
  },
};

interface UseCodeScreenProps {
  studentName: string;
  studentMobile: string;
  student?: StudentProfile | null;
  isAdmin?: boolean;
  syncStatus?: SyncStatusSnapshot;
  unlockedSubjects: string[];
  freeMockUsedSubjects?: string[];
  myPayments: PaymentRequest[];
  prefilledCode?: string;
  isBusy: boolean;
  activeFolder?: HomeFolderId;
  onChangeFolder?: (folder: HomeFolderId) => void;
  onOpenPaperGenerator?: (focusFolder?: 'std10' | 'std9') => void;
  onOpenQuickBookDemo?: (initialView?: 'demos' | 'order') => void;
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
  onOpenSubject: (subjectId: QuizSubjectId) => void;
  onNotify?: (message: string, isError?: boolean) => void;
  currentVersionName?: string;
  currentVersionCode?: number;
  isCheckingUpdate?: boolean;
  hasAvailableUpdate?: boolean;
  latestVersionName?: string;
  onCheckUpdateClick?: () => void;
  onOpenUpdateModal?: () => void;
}

export const UseCodeScreen: React.FC<UseCodeScreenProps> = ({
  studentName,
  studentMobile,
  student = null,
  isAdmin = false,
  syncStatus,
  unlockedSubjects,
  freeMockUsedSubjects = [],
  myPayments,
  prefilledCode = '',
  isBusy,
  activeFolder,
  onChangeFolder,
  onOpenPaperGenerator,
  onOpenQuickBookDemo,
  onSubmitPayment,
  onRedeemCode,
  onOpenSubject,
  onNotify,
  currentVersionName = '1.0.0',
  currentVersionCode = 1,
  isCheckingUpdate = false,
  hasAvailableUpdate = false,
  latestVersionName = '',
  onCheckUpdateClick,
  onOpenUpdateModal,
}) => {
  const { lang, t } = useTranslation();
  const {
    useNavigationRail,
    useSplitLayout,
    isLargeScreen,
    gridColumns,
    screenProfileLabel,
  } = useAdaptiveDisplay();

  const [internalFolder, setInternalFolder] = useState<HomeFolderId>('root');
  const currentFolder: HomeFolderId = activeFolder ?? internalFolder;
  const selectFolder = (next: HomeFolderId) => {
    setInternalFolder(next);
    onChangeFolder?.(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [unlockModalState, setUnlockModalState] = useState<{
    isOpen: boolean;
    mode: 'pay' | 'code';
    code: string;
    subjectId: SubjectId | 'all' | 'tst_quiz';
  }>({
    isOpen: false,
    mode: 'pay',
    code: prefilledCode,
    subjectId: 'all',
  });

  const hasSubjectAccess = (subjectId: SubjectId): boolean => {
    return isAdmin || unlockedSubjects.includes('all') || unlockedSubjects.includes(subjectId);
  };

  const hasTstPracticeAccess =
    isAdmin ||
    unlockedSubjects.includes('tst_quiz') ||
    (unlockedSubjects.includes('tst_paper_1') && unlockedSubjects.includes('tst_paper_2'));
  const hasTst1Access = hasTstPracticeAccess || unlockedSubjects.includes('tst_paper_1');
  const hasTst2Access = hasTstPracticeAccess || unlockedSubjects.includes('tst_paper_2');
  const tst1DemoUsed = !hasTst1Access && freeMockUsedSubjects.includes('tst_paper_1');
  const tst2DemoUsed = !hasTst2Access && freeMockUsedSubjects.includes('tst_paper_2');

  const tstSubStatus = !isAdmin ? getQuizSubscriptionStatus(student, 'tst_quiz') : { state: 'none' as const };
  const allUnlocked = ALL_SUBJECT_IDS.every((id) => hasSubjectAccess(id));
  const anyUnlocked = ALL_SUBJECT_IDS.some((id) => hasSubjectAccess(id));

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      onNotify?.(`${t.payUpiCopied}: ${code}`);
    } catch {
      onNotify?.(code);
    }
  };

  const hasSideActivity =
    (currentFolder === 'std10' && !allUnlocked) || myPayments.length > 0;
  const containerMaxCls =
    isLargeScreen || gridColumns >= 2
      ? 'max-w-[1480px] px-3 sm:px-5'
      : 'max-w-2xl px-3 sm:px-4';

  return (
    <div className={`${containerMaxCls} mx-auto py-5 sm:py-6 space-y-5`}>
      {/* Offline / Quota Protection Notice */}
      {syncStatus && (!syncStatus.isOnline || syncStatus.errorKind === 'quota') && (
        <div className="rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03]/70 border border-[#F59E0B]/40 p-3 flex items-start gap-2.5 text-xs font-semibold text-[#92400E] dark:text-[#FDE68A]">
          <WifiOff className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            {!syncStatus.isOnline ? t.offlineModeBanner : t.quotaCooldownBanner}
          </span>
        </div>
      )}

      <div
        className={
          useNavigationRail
            ? 'grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-5 items-start'
            : ''
        }
      >
        {/* Adaptive Left Navigation Rail for Tablets (Landscape), Android TV & Smart Boards */}
        {useNavigationRail && (
          <aside className="sticky top-28 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3 shadow-sm space-y-1.5">
            <p className="px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] truncate">
              {screenProfileLabel}
            </p>
            <button
              type="button"
              onClick={() => selectFolder('root')}
              className={`w-full min-h-[46px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-2.5 text-left cursor-pointer ${
                currentFolder === 'root'
                  ? 'bg-[#DBEAFE]/80 dark:bg-[#1E3A5F] text-[#1E3A8A] dark:text-[#DBEAFE]'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FolderOpen className="h-4 w-4 shrink-0" />
              <span>હોમ</span>
            </button>
            <button
              type="button"
              onClick={() => selectFolder('std9')}
              className={`w-full min-h-[46px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-2.5 text-left cursor-pointer ${
                currentFolder === 'std9'
                  ? 'bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE]'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-[#6D28D9]" />
              <span>ધોરણ 9</span>
            </button>
            <button
              type="button"
              onClick={() => selectFolder('std10')}
              className={`w-full min-h-[46px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-2.5 text-left cursor-pointer ${
                currentFolder === 'std10'
                  ? 'bg-[#DBEAFE] dark:bg-[#1E3A5F] text-[#1E3A8A] dark:text-[#DBEAFE]'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-4 w-4 shrink-0 text-[#1E3A8A] dark:text-[#93C5FD]" />
              <span>ધોરણ 10</span>
            </button>
            {onOpenPaperGenerator && (
              <button
                type="button"
                onClick={() => onOpenPaperGenerator()}
                className="w-full min-h-[46px] px-3 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-extrabold flex items-center gap-2.5 text-left cursor-pointer text-[#047857] dark:text-[#6EE7B7]"
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>પેપર જનરેટ</span>
              </button>
            )}
            {onOpenQuickBookDemo && (
              <button
                type="button"
                onClick={() => onOpenQuickBookDemo('demos')}
                className="w-full min-h-[46px] px-3 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-extrabold flex items-center gap-2.5 text-left cursor-pointer text-[#B45309] dark:text-[#FCD34D]"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span>Quick Book Demo</span>
              </button>
            )}
          </aside>
        )}

        <div
          className={
            useSplitLayout && hasSideActivity
              ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
              : 'space-y-6'
          }
        >
          {/* MAIN CONTENT COLUMN */}
          <section
            id="subjects-section"
            className={`${useSplitLayout && hasSideActivity ? 'xl:col-span-8' : ''} space-y-4`}
          >
            {/* ==================== HOME ROOT: COMPACT AD BANNER + 4 CLEAN FOLDERS ==================== */}
            {currentFolder === 'root' && (
              <div className="space-y-4 pt-1">
                {/* Compact Top Advertisement Strip (નાની પટ્ટી) */}
                {onOpenQuickBookDemo && (
                  <button
                    type="button"
                    data-testid="home_quick_book_ad_banner"
                    onClick={() => onOpenQuickBookDemo('demos')}
                    className="group w-full rounded-2xl bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7]/75 to-[#EFF6FF] dark:from-[#451A03]/60 dark:via-[#1E293B] dark:to-[#172554]/60 border border-amber-300/90 dark:border-amber-700/70 p-3.5 shadow-sm hover:shadow-md active:scale-[0.99] transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3.5 text-left cursor-pointer"
                  >
                    {/* Mobile full-width offer strip */}
                    <div className="sm:hidden inline-flex items-start gap-1.5 rounded-xl bg-amber-100/85 dark:bg-amber-950/60 border border-amber-300/60 dark:border-amber-700/50 px-2.5 py-1.5 text-[11px] font-extrabold leading-snug text-[#B45309] dark:text-[#FCD34D]">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>
                        કોમ્બો ₹{QUICK_BOOK_PRICES.comboPack} • ફ્રી કુરિયર + ગુજરાતી બુકલેટ + એપ એક્સેસ
                      </span>
                    </div>

                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="flex items-center -space-x-4 sm:-space-x-3.5 pr-1 shrink-0">
                        {QUICK_BOOK_ALL_COVERS.map((book) => (
                          <QuickBookMockup
                            key={book.id}
                            coverUrl={book.coverUrl}
                            title={book.titleGu}
                            accentHex={book.accentHex}
                            size="mini"
                          />
                        ))}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wide text-[#B45309] dark:text-[#FCD34D]">
                          <Sparkles className="h-3 w-3 shrink-0" />
                          <span>
                            કોમ્બો ₹{QUICK_BOOK_PRICES.comboPack} • ફ્રી કુરિયર + ગુજરાતી બુકલેટ + એપ એક્સેસ
                          </span>
                        </div>
                        <p className="text-[13px] sm:text-sm font-extrabold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                          Quick Book Series ની બુક્સ ઓર્ડર કરો
                        </p>
                        <p className="text-[11px] font-semibold leading-snug text-[#64748B] dark:text-[#94A3B8]">
                          {QUICK_BOOK_ALL_COVERS.length} ફ્રી ડેમો PDF જુઓ • 1 ક્લિકમાં ઓર્ડર કરો
                        </p>
                      </div>
                    </div>

                    <span className="w-full sm:w-auto text-center shrink-0 rounded-xl bg-[#B45309] group-hover:bg-[#92400E] text-white px-3.5 py-2 text-xs font-extrabold shadow-sm">
                      જુઓ / ઓર્ડર
                    </span>
                  </button>
                )}

                <div
                  className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5"
                  data-testid="home_three_folders_view"
                >
                  {/* FOLDER 1: ધોરણ 9 */}
                  <button
                    type="button"
                    data-testid="home_folder_std9"
                    onClick={() => selectFolder('std9')}
                    className="group rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-violet-400 dark:hover:border-violet-500 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_14px_30px_-10px_rgba(109,40,217,0.28)] active:scale-[0.98] transition-all duration-200 px-4 py-6 sm:py-7 flex flex-col items-center justify-center gap-3.5 cursor-pointer"
                  >
                    <div className="group-hover:-translate-y-1 transition-transform duration-200">
                      <ProFolderGraphic
                        size="lg"
                        tabColor="#4C1D95"
                        frontStart="#8B5CF6"
                        frontEnd="#6D28D9"
                        icon={<GraduationCap className="h-6 w-6" />}
                      />
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                      ધોરણ 9
                    </h3>
                  </button>

                  {/* FOLDER 2: ધોરણ 10 */}
                  <button
                    type="button"
                    data-testid="home_folder_std10"
                    onClick={() => selectFolder('std10')}
                    className="group rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-blue-400 dark:hover:border-blue-500 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_14px_30px_-10px_rgba(29,78,216,0.28)] active:scale-[0.98] transition-all duration-200 px-4 py-6 sm:py-7 flex flex-col items-center justify-center gap-3.5 cursor-pointer"
                  >
                    <div className="group-hover:-translate-y-1 transition-transform duration-200">
                      <ProFolderGraphic
                        size="lg"
                        tabColor="#1E3A8A"
                        frontStart="#3B82F6"
                        frontEnd="#1D4ED8"
                        icon={<BookOpen className="h-6 w-6" />}
                      />
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                      ધોરણ 10
                    </h3>
                  </button>

                  {/* FOLDER 3: પેપર જનરેટ */}
                  <button
                    type="button"
                    data-testid="home_folder_paper_gen"
                    onClick={() => onOpenPaperGenerator?.()}
                    className="group rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_14px_30px_-10px_rgba(4,120,87,0.28)] active:scale-[0.98] transition-all duration-200 px-4 py-6 sm:py-7 flex flex-col items-center justify-center gap-3.5 cursor-pointer"
                  >
                    <div className="group-hover:-translate-y-1 transition-transform duration-200">
                      <ProFolderGraphic
                        size="lg"
                        tabColor="#065F46"
                        frontStart="#10B981"
                        frontEnd="#047857"
                        icon={<FileText className="h-6 w-6" />}
                      />
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                      પેપર જનરેટ
                    </h3>
                  </button>

                  {/* FOLDER 4: Quick Book Demo */}
                  <button
                    type="button"
                    data-testid="home_folder_quick_book_demo"
                    onClick={() => onOpenQuickBookDemo?.('demos')}
                    className="group rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-amber-400 dark:hover:border-amber-500 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_14px_30px_-10px_rgba(180,83,9,0.28)] active:scale-[0.98] transition-all duration-200 px-4 py-6 sm:py-7 flex flex-col items-center justify-center gap-3.5 cursor-pointer"
                  >
                    <div className="group-hover:-translate-y-1 transition-transform duration-200">
                      <ProFolderGraphic
                        size="lg"
                        tabColor="#92400E"
                        frontStart="#F59E0B"
                        frontEnd="#B45309"
                        icon={<ShoppingBag className="h-6 w-6" />}
                      />
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] text-center">
                      Quick Book Demo
                    </h3>
                  </button>
                </div>
              </div>
            )}

            {/* ==================== INNER FOLDER VIEW: ધોરણ 9 ==================== */}
            {currentFolder === 'std9' && (
              <div className="space-y-4" data-testid="home_folder_std9_content">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      data-testid="home_std9_back_btn"
                      onClick={() => selectFolder('root')}
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
                      aria-label="પાછા જાઓ"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                      ધોરણ 9
                    </h2>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      hasTstPracticeAccess
                        ? 'bg-[#D1FAE5] text-[#064E3B] dark:bg-[#064E3B] dark:text-[#D1FAE5]'
                        : 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A]'
                    }`}
                  >
                    {hasTstPracticeAccess ? t.unlockedBadge : `₹${PRICE_TST_QUIZ_BUNDLE}`}
                  </span>
                </div>

                {/* Compact TST Practice Unlock Strip (Only when locked) */}
                {!hasTstPracticeAccess && (
                  <div className="rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03]/75 border border-[#F59E0B]/35 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-[#92400E] dark:text-[#FDE68A]">
                    <div className="space-y-0.5">
                      <span className="block text-xs sm:text-sm font-extrabold">
                        TST પેપર 1 અને 2 અનલૉક • ₹{PRICE_TST_QUIZ_BUNDLE}
                      </span>
                      {tstSubStatus.state === 'upcoming' && tstSubStatus.academicYear && (
                        <span className="block text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD]">
                          {lang === 'en'
                            ? `Session ${tstSubStatus.academicYear} booked • Starts ${tstSubStatus.startLabelEn}`
                            : `સત્ર ${tstSubStatus.academicYear} બુક છે • ${tstSubStatus.startLabelGu} થી શરૂ થશે`}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="std9_tst_unlock_pay_btn"
                        onClick={() =>
                          setUnlockModalState({
                            isOpen: true,
                            mode: 'pay',
                            code: prefilledCode,
                            subjectId: 'tst_quiz',
                          })
                        }
                        className="min-h-[38px] px-3 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <IndianRupee className="h-3.5 w-3.5" />
                        <span>{t.payTabLabel}</span>
                      </button>
                      <button
                        type="button"
                        data-testid="std9_tst_unlock_code_btn"
                        onClick={() =>
                          setUnlockModalState({
                            isOpen: true,
                            mode: 'code',
                            code: prefilledCode,
                            subjectId: 'tst_quiz',
                          })
                        }
                        className="min-h-[38px] px-3 rounded-xl bg-white/90 dark:bg-black/30 hover:bg-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>{t.codeTabLabel}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Clean, Sleek Inner Folders for Std 9 (TST Paper 1 Practice, TST Paper 2 Practice, TST Paper Generate) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
                  {/* TST PAPER 1 — Practice */}
                  <button
                    type="button"
                    data-testid="std9_practice_tst_paper_1"
                    onClick={() => onOpenSubject('tst_paper_1')}
                    className="group relative rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-teal-400 dark:hover:border-teal-500 shadow-[0_6px_22px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_12px_26px_-10px_rgba(15,118,110,0.28)] active:scale-[0.98] transition-all duration-200 px-3.5 py-5 flex flex-col items-center justify-center gap-3 cursor-pointer"
                  >
                    <div className="absolute top-3 right-3">
                      {hasTst1Access ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#047857] dark:text-[#34D399]" />
                      ) : (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 px-2 py-0.5 text-[10px] font-extrabold tabular-nums">
                          <Lock className="h-2.5 w-2.5" />
                          <span>₹{PRICE_TST_QUIZ_BUNDLE}</span>
                        </span>
                      )}
                    </div>
                    <div className="group-hover:-translate-y-1 transition-transform duration-200 pt-1">
                      <ProFolderGraphic
                        size="md"
                        tabColor="#115E59"
                        frontStart="#14B8A6"
                        frontEnd="#0F766E"
                        icon={<BookOpen className="h-5 w-5" />}
                      />
                    </div>
                    <div className="text-center space-y-1">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        TST PAPER 1
                      </h3>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          hasTst1Access
                            ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300'
                            : tst1DemoUsed
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200'
                              : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {hasTst1Access ? 'પ્રેક્ટિસ' : tst1DemoUsed ? 'લૉક' : '1 ફ્રી ડેમો'}
                      </span>
                    </div>
                  </button>

                  {/* TST PAPER 2 — Practice */}
                  <button
                    type="button"
                    data-testid="std9_practice_tst_paper_2"
                    onClick={() => onOpenSubject('tst_paper_2')}
                    className="group relative rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-blue-400 dark:hover:border-blue-500 shadow-[0_6px_22px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_12px_26px_-10px_rgba(29,78,216,0.28)] active:scale-[0.98] transition-all duration-200 px-3.5 py-5 flex flex-col items-center justify-center gap-3 cursor-pointer"
                  >
                    <div className="absolute top-3 right-3">
                      {hasTst2Access ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#047857] dark:text-[#34D399]" />
                      ) : (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 px-2 py-0.5 text-[10px] font-extrabold tabular-nums">
                          <Lock className="h-2.5 w-2.5" />
                          <span>₹{PRICE_TST_QUIZ_BUNDLE}</span>
                        </span>
                      )}
                    </div>
                    <div className="group-hover:-translate-y-1 transition-transform duration-200 pt-1">
                      <ProFolderGraphic
                        size="md"
                        tabColor="#1E3A8A"
                        frontStart="#3B82F6"
                        frontEnd="#1D4ED8"
                        icon={<Calculator className="h-5 w-5" />}
                      />
                    </div>
                    <div className="text-center space-y-1">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        TST PAPER 2
                      </h3>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          hasTst2Access
                            ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300'
                            : tst2DemoUsed
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200'
                              : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {hasTst2Access ? 'પ્રેક્ટિસ' : tst2DemoUsed ? 'લૉક' : '1 ફ્રી ડેમો'}
                      </span>
                    </div>
                  </button>

                  {/* TST પેપર જનરેટ Shortcut */}
                  {onOpenPaperGenerator && (
                    <button
                      type="button"
                      data-testid="std9_open_tst_papers_btn"
                      onClick={() => onOpenPaperGenerator('std9')}
                      className="col-span-2 sm:col-span-1 group rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-violet-400 dark:hover:border-violet-500 shadow-[0_6px_22px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_12px_26px_-10px_rgba(109,40,217,0.28)] active:scale-[0.98] transition-all duration-200 px-3.5 py-5 flex flex-col items-center justify-center gap-3 cursor-pointer"
                    >
                      <div className="group-hover:-translate-y-1 transition-transform duration-200">
                        <ProFolderGraphic
                          size="md"
                          tabColor="#4C1D95"
                          frontStart="#8B5CF6"
                          frontEnd="#6D28D9"
                          icon={<FileText className="h-5 w-5" />}
                        />
                      </div>
                      <div className="text-center space-y-1">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          TST પેપર
                        </h3>
                        <span className="inline-block rounded-full bg-violet-50 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 px-2.5 py-0.5 text-[10px] font-extrabold">
                          PDF જનરેટ
                        </span>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ==================== INNER FOLDER VIEW: ધોરણ 10 ==================== */}
            {currentFolder === 'std10' && (
              <div className="space-y-4" data-testid="home_folder_std10_content">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      data-testid="home_std10_back_btn"
                      onClick={() => selectFolder('root')}
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
                      aria-label="પાછા જાઓ"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    <h2 className="text-lg sm:text-xl font-extrabold truncate text-[#0F172A] dark:text-[#F8FAFC]">
                      ધોરણ 10
                    </h2>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      allUnlocked
                        ? 'bg-[#D1FAE5] text-[#064E3B] dark:bg-[#064E3B] dark:text-[#D1FAE5]'
                        : anyUnlocked
                          ? 'bg-[#DBEAFE] text-[#1E3A8A] dark:bg-[#1E3A5F] dark:text-[#DBEAFE]'
                          : 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A]'
                    }`}
                  >
                    {allUnlocked
                      ? t.unlockedBadge
                      : anyUnlocked
                        ? t.partialUnlockedBadge
                        : t.lockedBadge}
                  </span>
                </div>

                {/* Compact Unlock Strip (Only when locked) */}
                {!allUnlocked && !useSplitLayout && (
                  <div className="rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03]/75 border border-[#F59E0B]/35 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-[#92400E] dark:text-[#FDE68A]">
                    <span className="text-xs sm:text-sm font-extrabold">
                      બધા વિષયો અનલૉક • ₹{PRICE_ALL_SUBJECTS}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setUnlockModalState({
                            isOpen: true,
                            mode: 'pay',
                            code: prefilledCode,
                            subjectId: 'all',
                          })
                        }
                        className="min-h-[38px] px-3 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <IndianRupee className="h-3.5 w-3.5" />
                        <span>{t.payTabLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setUnlockModalState({
                            isOpen: true,
                            mode: 'code',
                            code: prefilledCode,
                            subjectId: 'all',
                          })
                        }
                        className="min-h-[38px] px-3 rounded-xl bg-white/90 dark:bg-black/30 hover:bg-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>{t.codeTabLabel}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Sleek, Minimal, Professional Std 10 Subject Folders Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
                  {std10SubjectMetas.map((subject) => {
                    const access = hasSubjectAccess(subject.id);
                    const subStatus = !isAdmin
                      ? getQuizSubscriptionStatus(student, subject.id)
                      : { state: 'none' as const };
                    const fStyle = SUBJECT_FOLDER_STYLE[subject.id];
                    return (
                      <button
                        key={subject.id}
                        type="button"
                        data-testid={`std10_subject_folder_${subject.id}`}
                        onClick={() => onOpenSubject(subject.id)}
                        className="group relative rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-500 shadow-[0_6px_22px_-8px_rgba(15,23,42,0.10)] hover:shadow-[0_12px_26px_-10px_rgba(15,23,42,0.22)] active:scale-[0.98] transition-all duration-200 px-3.5 py-5 flex flex-col items-center justify-center gap-3 cursor-pointer"
                      >
                        {/* Compact Top-Right Status Icon */}
                        <div className="absolute top-3 right-3">
                          {access ? (
                            <CheckCircle2 className="h-4.5 w-4.5 text-[#047857] dark:text-[#34D399]" />
                          ) : subStatus.state === 'upcoming' ? (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-200 px-2 py-0.5 text-[10px] font-extrabold">
                              {lang === 'en' ? `1 Jun` : '1 જૂન થી'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 px-2 py-0.5 text-[10px] font-extrabold tabular-nums">
                              <Lock className="h-2.5 w-2.5" />
                              <span>₹{PRICE_SINGLE_SUBJECT}</span>
                            </span>
                          )}
                        </div>

                        <div className="group-hover:-translate-y-1 transition-transform duration-200 pt-1">
                          <ProFolderGraphic
                            size="md"
                            tabColor={fStyle.tab}
                            frontStart={fStyle.start}
                            frontEnd={fStyle.end}
                            icon={fStyle.icon}
                          />
                        </div>

                        <h4 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-center leading-tight">
                          {subject.title}
                        </h4>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Supporting Side Pane (wide screens) or stacked sections (compact screens) */}
          <div
            className={`${useSplitLayout && hasSideActivity ? 'xl:col-span-4 space-y-4' : 'space-y-5'}`}
          >
            {currentFolder === 'std10' && !allUnlocked && useSplitLayout && (
              <div className="rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03]/75 border border-[#F59E0B]/35 p-4 text-[#92400E] dark:text-[#FDE68A] space-y-3">
                <h3 className="text-sm font-extrabold">
                  બધા વિષયો અનલૉક • ₹{PRICE_ALL_SUBJECTS}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setUnlockModalState({
                        isOpen: true,
                        mode: 'pay',
                        code: prefilledCode,
                        subjectId: 'all',
                      })
                    }
                    className="min-h-[44px] flex-1 px-4 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <IndianRupee className="h-4 w-4" />
                    <span>{t.payTabLabel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setUnlockModalState({
                        isOpen: true,
                        mode: 'code',
                        code: prefilledCode,
                        subjectId: 'all',
                      })
                    }
                    className="min-h-[44px] px-4 rounded-xl bg-white/90 dark:bg-black/30 hover:bg-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>{t.codeTabLabel}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Live Submitted Payment Status (appears when user has submitted any screenshot) */}
            {myPayments.length > 0 && (
              <section className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold">{t.myRequestsTitle}</h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-bold">
                    <Radio className="h-3 w-3 animate-pulse" />
                    <span>{t.liveBadge}</span>
                  </span>
                </div>

                <div className="space-y-2.5">
                  {myPayments.map((req) => {
                    const thumbUrl = resolvePaymentImageSrc(req);
                    const subName = getSubjectDisplayName(resolvePaymentSubjectId(req), lang);
                    return (
                      <div
                        key={req.id}
                        className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3.5 space-y-2.5 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {thumbUrl && (
                              <img
                                src={thumbUrl}
                                alt={t.zoomModalTitle}
                                className="h-11 w-11 rounded-xl border border-slate-200 dark:border-slate-700 object-cover shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-extrabold truncate">
                                ₹{req.amountRupees} • {subName}
                                {req.academicYear ? ` • ${req.academicYear}` : ''}
                              </p>
                              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                                {displayPaymentTransactionRef(req)
                                  ? `UTR: ${displayPaymentTransactionRef(req)} • `
                                  : ''}
                                {formatTimestampLabel(req.createdAt, lang)}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-extrabold ${
                              req.status === 'approved'
                                ? 'bg-[#D1FAE5] text-[#064E3B]'
                                : req.status === 'rejected'
                                  ? 'bg-[#FEE2E2] text-[#7F1D1D]'
                                  : 'bg-[#FEF3C7] text-[#92400E]'
                            }`}
                          >
                            {req.status === 'approved'
                              ? t.statusApproved
                              : req.status === 'rejected'
                                ? t.statusRejected
                                : t.statusPending}
                          </span>
                        </div>

                        {req.status === 'pending' && (
                          <div className="rounded-xl bg-[#FEF3C7]/60 dark:bg-[#451A03]/60 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-[#92400E] dark:text-[#FDE68A]">
                            <Clock className="h-4 w-4 shrink-0 animate-pulse" />
                            <span>{t.waitingApprovalLive}</span>
                          </div>
                        )}

                        {req.status === 'rejected' && (
                          <div className="rounded-xl bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/50 px-3 py-2 flex items-start gap-2 text-xs font-semibold text-[#7F1D1D] dark:text-[#FEE2E2]">
                            <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>
                              {t.adminNoteLabel} {req.adminNote || t.statusRejected}
                            </span>
                          </div>
                        )}

                        {req.status === 'approved' && req.assignedCode && (
                          <div className="rounded-xl bg-[#D1FAE5] dark:bg-[#064E3B] p-3 flex flex-wrap items-center justify-between gap-2 text-[#064E3B] dark:text-[#D1FAE5]">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                              <span className="text-base font-extrabold font-mono tracking-widest">
                                {req.assignedCode}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleCopyCode(req.assignedCode)}
                                className="h-9 px-2.5 rounded-lg bg-white/80 dark:bg-black/30 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                <span>{t.copyCode}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  const reqScope = resolvePaymentSubjectId(req);
                                  const modalSubjectId: SubjectId | 'tst_quiz' | 'all' =
                                    reqScope === 'tst_quiz'
                                      ? 'tst_quiz'
                                      : ALL_SUBJECT_IDS.includes(reqScope as SubjectId)
                                        ? (reqScope as SubjectId)
                                        : 'all';
                                  setUnlockModalState({
                                    isOpen: true,
                                    mode: 'code',
                                    code: req.assignedCode,
                                    subjectId: modalSubjectId,
                                  });
                                }}
                                className="h-9 px-3 rounded-lg bg-[#047857] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <KeyRound className="h-3.5 w-3.5" />
                                <span>{t.useThisCodeBtn}</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {onCheckUpdateClick && (
              <AppUpdateFooterCard
                currentVersionName={currentVersionName}
                currentVersionCode={currentVersionCode}
                isCheckingUpdate={isCheckingUpdate}
                hasAvailableUpdate={hasAvailableUpdate}
                latestVersionName={latestVersionName}
                onCheckUpdateClick={onCheckUpdateClick}
                onOpenUpdateModal={onOpenUpdateModal}
              />
            )}

            <SubjectPaymentModal
              isOpen={unlockModalState.isOpen}
              defaultSubjectId={unlockModalState.subjectId}
              initialMode={unlockModalState.mode}
              initialCode={unlockModalState.code}
              studentName={studentName}
              studentMobile={studentMobile}
              myPayments={myPayments}
              isBusy={isBusy}
              onClose={() => setUnlockModalState((prev) => ({ ...prev, isOpen: false }))}
              onSubmitPayment={onSubmitPayment}
              onRedeemCode={onRedeemCode}
              onNotify={onNotify}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
