import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Bell,
  BellOff,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Flame,
  History,
  Languages,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquareText,
  Monitor,
  Moon,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sun,
  Trophy,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useAdaptiveDisplay } from '../context/AdaptiveDisplayContext';
import { useTranslation } from '../i18n/translations';
import { fetchMyCustomerBookOrders } from '../services/quizRepository';
import {
  copyTextToClipboard,
  launchExternalUrl,
  sanitizeTrackingUrl,
} from '../utils/imageUtils';
import {
  ALL_PAPER_UNLOCK_KEYS,
  ALL_SUBJECT_IDS,
  formatIndianMobileDisplay,
  getPaperUnlockDisplayName,
  getSubjectDisplayName,
  type CustomerBookOrder,
  type CustomerBookOrderStatus,
  type PaymentRequest,
  type QuizAttempt,
  type StudentProfile,
  type SubjectId,
  type UserProfile,
} from '../types/models';
import {
  getAcademicYearBounds,
  getCurrentAcademicYear,
  getIstCalendarParts,
  getPaperSubscriptionStatus,
  getQuizSubscriptionStatus,
  type SubscriptionStatusInfo,
} from '../utils/subscriptionUtils';
import type { EffectiveStreakSnapshot } from '../utils/streakUtils';

export type ThemeMode = 'system' | 'light' | 'dark';

type ProfileTabId = 'subscriptions' | 'orders' | 'quizzes' | 'settings';

interface UserProfileScreenProps {
  userProfile: UserProfile | null;
  student: StudentProfile | null;
  studentId: string;
  isAdmin: boolean;
  unlockedSubjects: string[];
  myAttempts: QuizAttempt[];
  myPayments: PaymentRequest[];
  streakSnapshot: EffectiveStreakSnapshot;
  themeMode: ThemeMode;
  isDarkTheme: boolean;
  notificationPermissionStatus: 'granted' | 'denied' | 'default';
  pushBroadcastCount?: number;
  latestPushBroadcast?: { title: string; body: string } | null;
  currentVersionName: string;
  currentVersionCode: number;
  hasAvailableUpdate: boolean;
  latestVersionName: string;
  isCheckingUpdate: boolean;
  onBack: () => void;
  onUpdateDisplayName: (newName: string) => Promise<void>;
  onOpenStreak: () => void;
  onOpenDisplaySettings: () => void;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onRequestNotifications: () => void;
  onOpenQuickBookOrder: () => void;
  onCheckUpdate: () => void;
  onOpenUpdateModal: () => void;
  onLogout: () => void;
}

function computeDaysUntilAcademicYearEnd(yearId: string, now: Date = new Date()): number {
  const bounds = getAcademicYearBounds(yearId);
  const { year, month, day } = getIstCalendarParts(now);
  const todayUtcMs = Date.UTC(year, month - 1, day);
  const endUtcMs = Date.UTC(bounds.endYear, 4, 31); // May = index 4, day 31
  return Math.max(0, Math.round((endUtcMs - todayUtcMs) / 86_400_000));
}

function formatSecondsShort(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatTimestampShort(ts: { seconds?: number; toDate?: () => Date } | null | undefined): string {
  if (!ts) return '';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : ts.seconds ? new Date(ts.seconds * 1000) : null;
    if (!date) return '';
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
}

function getOrderStatusMeta(
  status: CustomerBookOrderStatus,
  isEn: boolean
): { label: string; badgeCls: string; icon: React.ReactNode } {
  switch (status) {
    case 'shipped':
      return {
        label: isEn ? 'Shipped' : 'શિપ્ડ (Shipped)',
        badgeCls:
          'bg-sky-100 dark:bg-sky-950/70 text-sky-900 dark:text-sky-200 border-sky-300 dark:border-sky-700',
        icon: <Truck className="h-3.5 w-3.5 shrink-0" />,
      };
    case 'completed':
      return {
        label: isEn ? 'Completed' : 'પૂર્ણ (Completed)',
        badgeCls:
          'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
        icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />,
      };
    case 'cancelled':
      return {
        label: isEn ? 'Cancelled' : 'રદ (Cancelled)',
        badgeCls:
          'bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700',
        icon: <XCircle className="h-3.5 w-3.5 shrink-0" />,
      };
    case 'query':
      return {
        label: isEn ? 'Query' : 'ક્વેરી (Query)',
        badgeCls:
          'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-700',
        icon: <MessageSquareText className="h-3.5 w-3.5 shrink-0" />,
      };
    default:
      return {
        label: isEn ? 'Pending' : 'બાકી (Pending)',
        badgeCls:
          'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700',
        icon: <Clock className="h-3.5 w-3.5 shrink-0" />,
      };
  }
}

function renderSubBadge(status: SubscriptionStatusInfo, isEn: boolean, isAdmin: boolean) {
  if (isAdmin) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-extrabold">
        <Crown className="h-3 w-3 shrink-0" />
        <span>{isEn ? 'Admin Access' : 'એડમિન એક્સેસ'}</span>
      </span>
    );
  }
  if (status.state === 'active' && status.academicYear) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-extrabold">
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        <span>
          {status.academicYear} • {isEn ? `Till ${status.endLabelEn}` : `${status.endLabelGu} સુધી`}
        </span>
      </span>
    );
  }
  if (status.state === 'upcoming' && status.academicYear) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 px-2.5 py-0.5 text-[11px] font-extrabold">
        <CalendarClock className="h-3 w-3 shrink-0" />
        <span>
          {status.academicYear} • {isEn ? `Starts ${status.startLabelEn}` : `${status.startLabelGu} થી`}
        </span>
      </span>
    );
  }
  if (status.state === 'expired' && status.academicYear) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300 px-2.5 py-0.5 text-[11px] font-extrabold">
        <AlertCircle className="h-3 w-3 shrink-0" />
        <span>
          {isEn ? `Expired (${status.academicYear})` : `પૂર્ણ (${status.academicYear})`}
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2.5 py-0.5 text-[11px] font-bold">
      <Lock className="h-3 w-3 shrink-0" />
      <span>{isEn ? 'Not Subscribed' : 'લૉક'}</span>
    </span>
  );
}

export const UserProfileScreen: React.FC<UserProfileScreenProps> = ({
  userProfile,
  student,
  studentId,
  isAdmin,
  unlockedSubjects,
  myAttempts,
  myPayments,
  streakSnapshot,
  themeMode,
  isDarkTheme,
  notificationPermissionStatus,
  pushBroadcastCount = 0,
  latestPushBroadcast = null,
  currentVersionName,
  currentVersionCode,
  hasAvailableUpdate,
  latestVersionName,
  isCheckingUpdate,
  onBack,
  onUpdateDisplayName,
  onOpenStreak,
  onOpenDisplaySettings,
  onChangeThemeMode,
  onRequestNotifications,
  onOpenQuickBookOrder,
  onCheckUpdate,
  onOpenUpdateModal,
  onLogout,
}) => {
  const { lang, setLang } = useTranslation();
  const { isLargeScreen, isCompactHeight } = useAdaptiveDisplay();
  const isEn = lang === 'en';

  const [activeTab, setActiveTab] = useState<ProfileTabId>('subscriptions');
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameError, setNameError] = useState('');

  const [myOrders, setMyOrders] = useState<CustomerBookOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersLoadedOnce, setOrdersLoadedOnce] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [copiedTrackingOrderId, setCopiedTrackingOrderId] = useState<string | null>(null);

  const displayName = (student?.fullName || userProfile?.name || 'Student').trim();
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'S';

  const formattedMobile = formatIndianMobileDisplay(
    userProfile?.mobileNumber || student?.mobileNumber || ''
  );

  const currentAcademicYear = useMemo(() => getCurrentAcademicYear(), []);
  const currentYearBounds = useMemo(
    () => getAcademicYearBounds(currentAcademicYear),
    [currentAcademicYear]
  );
  const daysRemainingInSession = useMemo(
    () => computeDaysUntilAcademicYearEnd(currentAcademicYear),
    [currentAcademicYear]
  );

  const unlockedCount = unlockedSubjects.includes('all')
    ? ALL_SUBJECT_IDS.length
    : ALL_SUBJECT_IDS.filter((id) => unlockedSubjects.includes(id)).length;

  const quizzesTaken = Math.max(student?.totalQuizzesTaken ?? 0, myAttempts.length);
  const bestScore = Math.max(
    student?.bestScorePercent ?? 0,
    myAttempts.reduce((max, a) => Math.max(max, a.percentage || 0), 0)
  );
  const avgScore = useMemo(() => {
    if (myAttempts.length === 0) return 0;
    const total = myAttempts.reduce((sum, a) => sum + (a.percentage || 0), 0);
    return Math.round(total / myAttempts.length);
  }, [myAttempts]);

  const loadMyOrders = useCallback(async () => {
    const uid = userProfile?.uid || student?.userId || studentId;
    if (!uid) return;
    setIsLoadingOrders(true);
    setOrdersError('');
    try {
      const list = await fetchMyCustomerBookOrders(uid);
      setMyOrders(list);
      setOrdersLoadedOnce(true);
    } catch (err) {
      setOrdersError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Could not load your orders.'
            : 'તમારા ઓર્ડર લોડ કરી શકાયા નહીં.'
      );
    } finally {
      setIsLoadingOrders(false);
    }
  }, [isEn, student?.userId, studentId, userProfile?.uid]);

  useEffect(() => {
    if (activeTab === 'orders' && !ordersLoadedOnce && !isLoadingOrders) {
      void loadMyOrders();
    }
  }, [activeTab, isLoadingOrders, loadMyOrders, ordersLoadedOnce]);

  const handleStartEditName = () => {
    setDraftName(displayName);
    setNameError('');
    setIsEditingName(true);
  };

  const handleSaveName = async () => {
    const clean = draftName.trim().replace(/\s+/g, ' ');
    if (clean.length < 2) {
      setNameError(
        isEn
          ? 'Please enter at least 2 characters.'
          : 'કૃપા કરીને ઓછામાં ઓછા 2 અક્ષરનું નામ લખો.'
      );
      return;
    }
    if (clean.length > 60) {
      setNameError(
        isEn ? 'Name can be at most 60 characters.' : 'નામ વધુમાં વધુ 60 અક્ષરનું હોઈ શકે છે.'
      );
      return;
    }
    setIsSavingName(true);
    setNameError('');
    try {
      await onUpdateDisplayName(clean);
      setIsEditingName(false);
    } catch (err) {
      setNameError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to update name.'
            : 'નામ અપડેટ કરવામાં ભૂલ આવી.'
      );
    } finally {
      setIsSavingName(false);
    }
  };

  const containerCls = isLargeScreen ? 'max-w-4xl px-5' : 'max-w-2xl px-3 sm:px-4';

  const tabs: Array<{ id: ProfileTabId; label: string; icon: React.ReactNode; badge?: number }> = [
    {
      id: 'subscriptions',
      label: isEn ? 'Subscription' : 'સબ્સ્ક્રિપ્શન',
      icon: <CalendarClock className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'orders',
      label: isEn ? 'My Orders' : 'મારા ઓર્ડર',
      icon: <Package className="h-4 w-4 shrink-0" />,
      badge: myOrders.length > 0 ? myOrders.length : undefined,
    },
    {
      id: 'quizzes',
      label: isEn ? 'Quizzes' : 'રમેલી ક્વિઝ',
      icon: <History className="h-4 w-4 shrink-0" />,
      badge: myAttempts.length > 0 ? myAttempts.length : undefined,
    },
    {
      id: 'settings',
      label: isEn ? 'Settings' : 'સેટિંગ્સ',
      icon: <Settings className="h-4 w-4 shrink-0" />,
    },
  ];

  const quizSubRows = useMemo(() => {
    const std10AllStatus = getQuizSubscriptionStatus(student, 'all');
    const tstStatus = getQuizSubscriptionStatus(student, 'tst_quiz');
    return {
      std10AllStatus,
      tstStatus,
      subjects: ALL_SUBJECT_IDS.map((subId: SubjectId) => ({
        id: subId,
        label: getSubjectDisplayName(subId, lang),
        status: getQuizSubscriptionStatus(student, subId),
      })),
    };
  }, [lang, student]);

  const paperSubRows = useMemo(() => {
    const paperAllStatus = getPaperSubscriptionStatus(student, 'all');
    return {
      paperAllStatus,
      keys: ALL_PAPER_UNLOCK_KEYS.map((key) => ({
        key,
        label: getPaperUnlockDisplayName(key, lang),
        status: getPaperSubscriptionStatus(student, key),
      })),
    };
  }, [lang, student]);

  return (
    <div
      data-testid="user_profile_screen"
      className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] pb-12"
    >
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-20 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
        <div
          className={`${containerCls} mx-auto ${
            isCompactHeight ? 'h-12' : 'h-14 sm:h-15'
          } flex items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              data-testid="profile_back_btn"
              onClick={onBack}
              aria-label={isEn ? 'Back' : 'પાછા જાઓ'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold truncate">
              {isEn ? 'My Profile' : 'મારી પ્રોફાઇલ'}
            </h1>
          </div>

          <button
            type="button"
            data-testid="profile_streak_pill"
            onClick={onOpenStreak}
            className={`min-h-[40px] px-3 rounded-xl font-extrabold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer tabular-nums ${
              streakSnapshot.completedToday
                ? 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white shadow-xs'
                : 'border border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0" />
            <span>
              {streakSnapshot.currentStreak} {isEn ? 'Days' : 'દિવસ'}
            </span>
          </button>
        </div>
      </header>

      <main className={`${containerCls} mx-auto py-4 space-y-4`}>
        {/* Hero Profile Card with Inline Name Edit */}
        <section className="rounded-3xl bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#0F172A] p-5 text-white shadow-lg space-y-4">
          <div className="flex items-start gap-3.5">
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/40 bg-white/10 shrink-0"
              />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-white/20 ring-2 ring-white/40 flex items-center justify-center text-xl font-extrabold shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              <div className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-100">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span>{isEn ? 'Verified Account' : 'સુરક્ષિત એકાઉન્ટ'}</span>
              </div>

              {!isEditingName ? (
                <div className="flex items-center gap-2">
                  <h2
                    data-testid="profile_display_name"
                    className="text-lg sm:text-xl font-extrabold truncate leading-tight"
                  >
                    {displayName}
                  </h2>
                  <button
                    type="button"
                    data-testid="profile_edit_name_btn"
                    onClick={handleStartEditName}
                    aria-label={isEn ? 'Edit name' : 'નામ બદલો'}
                    title={isEn ? 'Edit Name' : 'નામ બદલો'}
                    className="h-8 px-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Edit' : 'બદલો'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      data-testid="profile_name_input"
                      value={draftName}
                      onChange={(e) => {
                        setDraftName(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      maxLength={60}
                      placeholder={isEn ? 'Enter your full name' : 'તમારું પૂરું નામ લખો'}
                      className="flex-1 min-w-0 min-h-[42px] rounded-xl bg-white text-[#0F172A] px-3 text-sm font-bold placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                    <button
                      type="button"
                      data-testid="profile_save_name_btn"
                      disabled={isSavingName}
                      onClick={() => void handleSaveName()}
                      aria-label={isEn ? 'Save name' : 'સાચવો'}
                      className="min-h-[42px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {isSavingName ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      <span>{isEn ? 'Save' : 'સાચવો'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isSavingName}
                      onClick={() => {
                        setIsEditingName(false);
                        setNameError('');
                      }}
                      aria-label={isEn ? 'Cancel' : 'રદ કરો'}
                      className="min-h-[42px] min-w-[42px] rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {nameError && (
                    <p className="text-xs font-bold text-amber-200">{nameError}</p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-blue-100/90 pt-0.5">
                {formattedMobile && (
                  <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                    <Smartphone className="h-3.5 w-3.5 shrink-0" />
                    <span>{formattedMobile}</span>
                  </span>
                )}
                {userProfile?.email && (
                  <span className="inline-flex items-center gap-1 truncate max-w-full">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{userProfile.email}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 4 Quick Stat Tiles */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={onOpenStreak}
              className="rounded-2xl bg-white/12 hover:bg-white/18 border border-white/15 p-2.5 text-center transition-colors cursor-pointer"
            >
              <Flame className="h-4 w-4 mx-auto text-amber-300 mb-1" />
              <div className="text-base font-black tabular-nums leading-tight">
                {streakSnapshot.currentStreak}
              </div>
              <div className="text-[10px] font-bold text-blue-100/90">
                {isEn ? 'Streak' : 'સ્ટ્રીક'}
              </div>
            </button>
            <div className="rounded-2xl bg-white/12 border border-white/15 p-2.5 text-center">
              <BookOpen className="h-4 w-4 mx-auto text-sky-200 mb-1" />
              <div className="text-base font-black tabular-nums leading-tight">
                {unlockedCount}/{ALL_SUBJECT_IDS.length}
              </div>
              <div className="text-[10px] font-bold text-blue-100/90">
                {isEn ? 'Subjects' : 'વિષયો'}
              </div>
            </div>
            <div className="rounded-2xl bg-white/12 border border-white/15 p-2.5 text-center">
              <History className="h-4 w-4 mx-auto text-emerald-200 mb-1" />
              <div className="text-base font-black tabular-nums leading-tight">
                {quizzesTaken}
              </div>
              <div className="text-[10px] font-bold text-blue-100/90">
                {isEn ? 'Quizzes' : 'ક્વિઝ'}
              </div>
            </div>
            <div className="rounded-2xl bg-white/12 border border-white/15 p-2.5 text-center">
              <Trophy className="h-4 w-4 mx-auto text-amber-200 mb-1" />
              <div className="text-base font-black tabular-nums leading-tight">
                {bestScore}%
              </div>
              <div className="text-[10px] font-bold text-blue-100/90">
                {isEn ? 'Best' : 'શ્રેષ્ઠ'}
              </div>
            </div>
          </div>
        </section>

        {/* Section Tabs */}
        <div
          role="tablist"
          className="grid grid-cols-4 gap-1.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-1.5 shadow-xs"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`profile_tab_${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] rounded-xl px-1.5 py-1.5 flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1E3A8A] text-white shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[9px] font-black tabular-nums ${
                      isActive
                        ? 'bg-white/25 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-[#0F172A] dark:text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: SUBSCRIPTION VALIDITY */}
        {activeTab === 'subscriptions' && (
          <div data-testid="profile_subscriptions_panel" className="space-y-3.5">
            {/* Academic Session Countdown Card */}
            <div className="rounded-2xl bg-gradient-to-r from-[#ECFDF5] to-[#F0FDFA] dark:from-[#064E3B]/50 dark:to-[#0F172A] border border-emerald-300/60 dark:border-emerald-700/60 p-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                  {isEn ? 'Current Academic Year' : 'ચાલુ શૈક્ષણિક વર્ષ'}
                </p>
                <p className="text-base font-black text-[#0F172A] dark:text-white">
                  {isEn
                    ? `Session ${currentYearBounds.id}`
                    : `સત્ર ${currentYearBounds.id}`}
                </p>
                <p className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                  {isEn
                    ? `Yearly plans valid till ${currentYearBounds.endLabelEn}`
                    : `વાર્ષિક સબ્સ્ક્રિપ્શન ${currentYearBounds.endLabelGu} સુધી માન્ય`}
                </p>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-center shrink-0 shadow-xs">
                <div className="text-xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums leading-none">
                  {daysRemainingInSession}
                </div>
                <div className="text-[10px] font-extrabold text-[#475569] dark:text-[#94A3B8] mt-1">
                  {isEn ? 'Days Left' : 'દિવસ બાકી'}
                </div>
              </div>
            </div>

            {/* Quiz Subscriptions Card */}
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#1E3A8A] dark:text-[#93C5FD]" />
                  <h3 className="text-sm font-extrabold">
                    {isEn ? 'Quiz Subscriptions' : 'ક્વિઝ સબ્સ્ક્રિપ્શન'}
                  </h3>
                </div>
                {renderSubBadge(quizSubRows.std10AllStatus, isEn, isAdmin)}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {quizSubRows.subjects.map((row) => (
                  <div
                    key={row.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {row.label}
                    </span>
                    <div className="shrink-0">{renderSubBadge(row.status, isEn, isAdmin)}</div>
                  </div>
                ))}
                <div className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {isEn ? 'Std 9 TST Quiz (Paper 1 & 2)' : 'ધોરણ 9 TST ક્વિઝ (પેપર 1 & 2)'}
                  </span>
                  <div className="shrink-0">
                    {renderSubBadge(quizSubRows.tstStatus, isEn, isAdmin)}
                  </div>
                </div>
              </div>
            </div>

            {/* Paper Generator Subscriptions Card */}
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#6D28D9] dark:text-[#C4B5FD]" />
                  <h3 className="text-sm font-extrabold">
                    {isEn ? 'Paper Generator Subscriptions' : 'પેપર જનરેટ સબ્સ્ક્રિપ્શન'}
                  </h3>
                </div>
                {renderSubBadge(paperSubRows.paperAllStatus, isEn, isAdmin)}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {paperSubRows.keys.map((row) => (
                  <div
                    key={row.key}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {row.label}
                    </span>
                    <div className="shrink-0">{renderSubBadge(row.status, isEn, isAdmin)}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Redeemed Code & Payment Requests Summary */}
            {(student?.redeemedCode || myPayments.length > 0) && (
              <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 space-y-2.5">
                {student?.redeemedCode && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#475569] dark:text-[#94A3B8]">
                      {isEn ? 'Last Redeemed Code' : 'છેલ્લે વાપરેલો કોડ'}
                    </span>
                    <span className="font-mono font-extrabold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EEF2FF] dark:bg-[#1E3A8A]/40 px-2.5 py-0.5 rounded-lg">
                      {student.redeemedCode}
                    </span>
                  </div>
                )}
                {myPayments.length > 0 && (
                  <div className="pt-1 space-y-1.5">
                    <p className="text-xs font-extrabold text-[#475569] dark:text-[#94A3B8]">
                      {isEn ? 'Recent Payment Requests' : 'તાજેતરની પેમેન્ટ વિનંતીઓ'}
                    </p>
                    {myPayments.slice(0, 5).map((pay) => (
                      <div
                        key={pay.id}
                        className="rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-extrabold">₹{pay.amountRupees}</span>
                          {pay.academicYear && (
                            <span className="ml-1.5 text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD]">
                              ({pay.academicYear})
                            </span>
                          )}
                          {pay.assignedCode && (
                            <span className="ml-1.5 font-mono text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                              • {pay.assignedCode}
                            </span>
                          )}
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold shrink-0 ${
                            pay.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                              : pay.status === 'rejected'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                          }`}
                        >
                          {pay.status === 'approved'
                            ? isEn
                              ? 'Approved'
                              : 'મંજૂર'
                            : pay.status === 'rejected'
                              ? isEn
                                ? 'Rejected'
                                : 'નામંજૂર'
                              : isEn
                                ? 'Pending'
                                : 'બાકી'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MY BOOK ORDERS STATUS */}
        {activeTab === 'orders' && (
          <div data-testid="profile_orders_panel" className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h3 className="text-sm font-extrabold">
                {isEn ? 'My Book Orders' : 'મારા બુક ઓર્ડરનું સ્ટેટસ'}
              </h3>
              <button
                type="button"
                data-testid="profile_refresh_orders_btn"
                disabled={isLoadingOrders}
                onClick={() => void loadMyOrders()}
                className="min-h-[38px] px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoadingOrders ? 'animate-spin' : ''}`} />
                <span>{isEn ? 'Refresh' : 'રિફ્રેશ'}</span>
              </button>
            </div>

            {isLoadingOrders && !ordersLoadedOnce ? (
              <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-8 flex flex-col items-center justify-center gap-2 text-xs font-bold text-[#64748B]">
                <Loader2 className="h-6 w-6 animate-spin text-[#1E3A8A]" />
                <span>{isEn ? 'Loading your orders...' : 'તમારા ઓર્ડર લોડ થઈ રહ્યા છે...'}</span>
              </div>
            ) : ordersError ? (
              <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-4 text-xs font-bold text-red-700 dark:text-red-300">
                {ordersError}
              </div>
            ) : myOrders.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-6 text-center space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300 flex items-center justify-center mx-auto">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-extrabold">
                    {isEn ? 'No book orders yet' : 'હજુ સુધી કોઈ બુક ઓર્ડર કર્યો નથી'}
                  </p>
                  <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    {isEn
                      ? 'Orders you place in the app will appear here with live status updates.'
                      : 'તમે એપમાંથી કરેલા Quick Book ઓર્ડરનું લાઇવ સ્ટેટસ અહીં દેખાશે.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenQuickBookOrder}
                  className="min-h-[44px] px-4 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{isEn ? 'View Quick Book Series' : 'Quick Book Series જુઓ / ઓર્ડર કરો'}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {myOrders.map((order) => {
                  const statusMeta = getOrderStatusMeta(order.status, isEn);
                  const itemsSummary: string[] = [];
                  if (order.totalCombos > 0) {
                    itemsSummary.push(
                      isEn ? `${order.totalCombos} Combo` : `${order.totalCombos} કોમ્બો`
                    );
                  }
                  if (order.remainingMaths > 0) {
                    itemsSummary.push(
                      isEn ? `${order.remainingMaths} Maths` : `${order.remainingMaths} ગણિત`
                    );
                  }
                  if (order.remainingScience > 0) {
                    itemsSummary.push(
                      isEn ? `${order.remainingScience} Science` : `${order.remainingScience} વિજ્ઞાન`
                    );
                  }
                  if (order.remainingSs > 0) {
                    itemsSummary.push(
                      isEn ? `${order.remainingSs} SS` : `${order.remainingSs} સા.વિ.`
                    );
                  }
                  if (order.gujaratiVyakaranQty > 0) {
                    itemsSummary.push(
                      isEn
                        ? `${order.gujaratiVyakaranQty} Guj Grammar`
                        : `${order.gujaratiVyakaranQty} ગુજ. વ્યાકરણ`
                    );
                  }
                  return (
                    <div
                      key={order.id}
                      data-testid={`profile_order_card_${order.id}`}
                      className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 space-y-2.5 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-mono font-bold text-[#64748B] dark:text-[#94A3B8] truncate">
                            #{order.id}
                          </p>
                          <p className="text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                            {formatTimestampShort(order.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold shrink-0 ${statusMeta.badgeCls}`}
                        >
                          {statusMeta.icon}
                          <span>{statusMeta.label}</span>
                        </span>
                      </div>

                      {/* Courier Tracking Panel (Shipped orders or whenever tracking info is present) */}
                      {(order.status === 'shipped' ||
                        order.trackingId ||
                        order.trackingUrl) && (
                        <div
                          data-testid={`profile_order_tracking_${order.id}`}
                          className="rounded-xl bg-sky-50 dark:bg-sky-950/45 border border-sky-200 dark:border-sky-800 px-3 py-2.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-[11px] font-extrabold text-sky-900 dark:text-sky-200 flex items-center gap-1.5">
                              <Truck className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {order.courierName ||
                                  (isEn ? 'Courier Shipped' : 'કુરિયર દ્વારા રવાના')}
                              </span>
                            </p>
                            {order.trackingId && (
                              <p
                                data-testid={`profile_order_tracking_id_${order.id}`}
                                className="text-xs font-mono font-extrabold text-[#0F172A] dark:text-[#F8FAFC] break-all"
                              >
                                {order.trackingId}
                              </p>
                            )}
                            {copiedTrackingOrderId === order.id && (
                              <p className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                                {isEn
                                  ? 'Tracking ID copied!'
                                  : 'Tracking ID કૉપી થઈ ગયો!'}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            data-testid={`profile_order_track_btn_${order.id}`}
                            onClick={async () => {
                              const tId = (order.trackingId ?? '').trim();
                              const safeUrl = sanitizeTrackingUrl(order.trackingUrl ?? '');
                              if (tId) {
                                await copyTextToClipboard(tId, 'Tracking ID');
                                setCopiedTrackingOrderId(order.id);
                                window.setTimeout(() => {
                                  setCopiedTrackingOrderId((curr) =>
                                    curr === order.id ? null : curr
                                  );
                                }, 2500);
                              }
                              if (safeUrl) {
                                launchExternalUrl(safeUrl);
                              }
                            }}
                            className="min-h-[44px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs transition-all"
                          >
                            {copiedTrackingOrderId === order.id ? (
                              <>
                                <Check className="h-4 w-4 shrink-0" />
                                <span>{isEn ? 'Copied' : 'કૉપી'}</span>
                              </>
                            ) : (
                              <>
                                <ExternalLink className="h-4 w-4 shrink-0" />
                                <span>{isEn ? 'Track' : 'Track કરો'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {/* Admin Custom Status Message (shown prominently when non-empty) */}
                      {order.customStatus && (
                        <div className="rounded-xl bg-[#EEF2FF] dark:bg-[#1E3A8A]/30 border border-[#1E3A8A]/25 dark:border-blue-500/35 px-3 py-2 flex items-start gap-2 text-xs font-extrabold text-[#1E3A8A] dark:text-[#DBEAFE]">
                          <MessageSquareText className="h-4 w-4 shrink-0 mt-0.5" />
                          <span className="leading-snug">{order.customStatus}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <p className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {itemsSummary.join(' • ') ||
                            (isEn ? `${order.totalBookUnits} Books` : `${order.totalBookUnits} બુક`)}
                        </p>
                        <span className="text-sm font-black text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                          ₹{order.totalAmount}
                        </span>
                      </div>

                      <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] flex items-start gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span className="leading-snug">
                          {order.address} • {order.pincode}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PLAYED QUIZZES HISTORY */}
        {activeTab === 'quizzes' && (
          <div data-testid="profile_quizzes_panel" className="space-y-3">
            {/* Performance Summary Strip */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3 text-center">
                <Award className="h-4 w-4 mx-auto text-[#1E3A8A] dark:text-[#93C5FD] mb-1" />
                <div className="text-base font-black tabular-nums">{quizzesTaken}</div>
                <div className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  {isEn ? 'Total Quizzes' : 'કુલ ક્વિઝ'}
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3 text-center">
                <Trophy className="h-4 w-4 mx-auto text-amber-500 mb-1" />
                <div className="text-base font-black tabular-nums">{bestScore}%</div>
                <div className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  {isEn ? 'Best Score' : 'શ્રેષ્ઠ સ્કોર'}
                </div>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3 text-center">
                <Flame className="h-4 w-4 mx-auto text-orange-500 mb-1" />
                <div className="text-base font-black tabular-nums">
                  {myAttempts.length > 0 ? `${avgScore}%` : `${streakSnapshot.todayQuestions}/20`}
                </div>
                <div className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  {myAttempts.length > 0
                    ? isEn
                      ? 'Avg Accuracy'
                      : 'સરેરાશ સ્કોર'
                    : isEn
                      ? 'Today Qs'
                      : 'આજના પ્રશ્નો'}
                </div>
              </div>
            </div>

            {myAttempts.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-6 text-center space-y-2">
                <History className="h-8 w-8 mx-auto text-slate-400" />
                <p className="text-sm font-extrabold">
                  {isEn ? 'No quizzes played yet' : 'હજુ સુધી કોઈ ક્વિઝ રમી નથી'}
                </p>
                <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                  {isEn
                    ? 'Complete any chapter quiz or mock test to see your score history here.'
                    : 'કોઈપણ પ્રકરણની ક્વિઝ કે મોક ટેસ્ટ રમો અને તમારો સ્કોર અહીં જુઓ.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {myAttempts.map((att) => {
                  const pct = Math.max(0, Math.min(100, Math.round(att.percentage || 0)));
                  const pctCls =
                    pct >= 80
                      ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                      : pct >= 50
                        ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                        : 'bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300';
                  return (
                    <div
                      key={att.id}
                      className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-[#EEF2FF] dark:bg-[#1E3A8A]/40 text-[#1E3A8A] dark:text-[#93C5FD] px-2 py-0.5 text-[10px] font-extrabold shrink-0">
                            {att.subjectTitle || att.subjectId}
                          </span>
                          <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] truncate">
                            {formatTimestampShort(att.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                          {att.chapterTitle}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                          <span>
                            {isEn ? 'Score' : 'સ્કોર'}: {att.score} / {att.totalQuestions}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatSecondsShort(att.timeTakenSeconds)}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`rounded-2xl px-3 py-2 text-center font-black text-sm tabular-nums shrink-0 ${pctCls}`}
                      >
                        {pct}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: USEFUL PROFILE OPTIONS & SETTINGS */}
        {activeTab === 'settings' && (
          <div data-testid="profile_settings_panel" className="space-y-3">
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              {/* Daily Streak & Rules */}
              <button
                type="button"
                onClick={onOpenStreak}
                className="w-full p-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">
                      {isEn ? 'Daily Quiz Streak & Rules' : 'દૈનિક ક્વિઝ સ્ટ્રીક અને નિયમો'}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      {isEn
                        ? `${streakSnapshot.currentStreak} days • Today ${streakSnapshot.todayQuestions}/20 questions`
                        : `${streakSnapshot.currentStreak} દિવસ • આજે ${streakSnapshot.todayQuestions}/20 પ્રશ્નો`}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              {/* Display & Font Size Settings (moved from Header) */}
              <button
                type="button"
                data-testid="profile_display_settings_btn"
                onClick={onOpenDisplaySettings}
                className="w-full p-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center shrink-0">
                    <Monitor className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">
                      {isEn ? 'Display & Screen Mode' : 'ડિસ્પ્લે અને સ્ક્રીન મોડ'}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      {isEn
                        ? 'Font size, tablet/board layout, full screen'
                        : 'અક્ષરનું કદ, ટેબ્લેટ/બોર્ડ લેઆઉટ, ફુલ સ્ક્રીન'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              {/* Appearance Theme (System / Light / Dark) */}
              <div
                data-testid="profile_theme_settings"
                className="p-4 space-y-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                    {themeMode === 'system' ? (
                      <Smartphone className="h-5 w-5" />
                    ) : isDarkTheme ? (
                      <Moon className="h-5 w-5" />
                    ) : (
                      <Sun className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">
                      {isEn ? 'Appearance Theme' : 'એપ થીમ (Dark / Light)'}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      {themeMode === 'system'
                        ? isEn
                          ? `System Default (${isDarkTheme ? 'Dark' : 'Light'})`
                          : `સિસ્ટમ મુજબ (હાલ ${isDarkTheme ? 'ડાર્ક' : 'લાઇટ'})`
                        : themeMode === 'dark'
                          ? isEn
                            ? 'Dark Mode Active'
                            : 'ડાર્ક મોડ ચાલુ છે'
                          : isEn
                            ? 'Light Mode Active'
                            : 'લાઇટ મોડ ચાલુ છે'}
                    </p>
                  </div>
                </div>
                <div
                  role="radiogroup"
                  aria-label={isEn ? 'Appearance Theme' : 'એપ થીમ'}
                  className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-[#0F172A] p-1"
                >
                  {(
                    [
                      {
                        id: 'system' as const,
                        label: isEn ? 'System' : 'સિસ્ટમ',
                        icon: <Smartphone className="h-3.5 w-3.5 shrink-0" />,
                      },
                      {
                        id: 'light' as const,
                        label: isEn ? 'Light' : 'લાઇટ',
                        icon: <Sun className="h-3.5 w-3.5 shrink-0" />,
                      },
                      {
                        id: 'dark' as const,
                        label: isEn ? 'Dark' : 'ડાર્ક',
                        icon: <Moon className="h-3.5 w-3.5 shrink-0" />,
                      },
                    ] as const
                  ).map((opt) => {
                    const active = themeMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        data-testid={`profile_theme_${opt.id}_btn`}
                        onClick={() => onChangeThemeMode(opt.id)}
                        className={`min-h-[40px] rounded-lg px-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1E3A8A] text-white shadow-xs'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:bg-white/70 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language Selector */}
              <div
                data-testid="profile_language_settings"
                className="p-4 space-y-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <Languages className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">
                      {isEn ? 'App Language' : 'એપની ભાષા'}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      {lang === 'gu' ? 'ગુજરાતી (Gujarati)' : 'English'}
                    </p>
                  </div>
                </div>
                <div
                  role="radiogroup"
                  aria-label={isEn ? 'App Language' : 'એપની ભાષા'}
                  className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 dark:bg-[#0F172A] p-1"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={lang === 'gu'}
                    data-testid="profile_lang_gu_btn"
                    onClick={() => setLang('gu')}
                    className={`min-h-[40px] rounded-lg px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      lang === 'gu'
                        ? 'bg-[#1E3A8A] text-white shadow-xs'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:bg-white/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>ગુજરાતી</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={lang === 'en'}
                    data-testid="profile_lang_en_btn"
                    onClick={() => setLang('en')}
                    className={`min-h-[40px] rounded-lg px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      lang === 'en'
                        ? 'bg-[#1E3A8A] text-white shadow-xs'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:bg-white/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>English</span>
                  </button>
                </div>
              </div>

              {/* Notifications */}
              <button
                type="button"
                data-testid="profile_notifications_btn"
                onClick={onRequestNotifications}
                className="w-full p-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`relative h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                      notificationPermissionStatus === 'granted'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {notificationPermissionStatus === 'granted' ? (
                      <Bell className="h-5 w-5" />
                    ) : (
                      <BellOff className="h-5 w-5" />
                    )}
                    {notificationPermissionStatus !== 'granted' ? (
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#1E293B]" />
                    ) : pushBroadcastCount > 0 ? (
                      <span className="absolute -top-1 -right-1 rounded-full bg-[#DC2626] text-white text-[9px] font-extrabold px-1 min-w-[16px] h-4 flex items-center justify-center leading-none tabular-nums">
                        {pushBroadcastCount > 9 ? '9+' : pushBroadcastCount}
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">
                      {isEn ? 'Notifications' : 'નોટિફિકેશન'}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] truncate">
                      {notificationPermissionStatus === 'granted'
                        ? latestPushBroadcast?.title
                          ? latestPushBroadcast.title
                          : isEn
                            ? 'Enabled for exam notices & updates'
                            : 'પરીક્ષા સૂચના અને અપડેટ માટે ચાલુ છે'
                        : isEn
                          ? 'Tap to enable push alerts'
                          : 'ચાલુ કરવા માટે ટેપ કરો'}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold shrink-0 ${
                    notificationPermissionStatus === 'granted'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {notificationPermissionStatus === 'granted'
                    ? isEn
                      ? 'On'
                      : 'ચાલુ'
                    : isEn
                      ? 'Enable'
                      : 'ચાલુ કરો'}
                </span>
              </button>

              {/* App Version & Update Check */}
              <button
                type="button"
                onClick={hasAvailableUpdate ? onOpenUpdateModal : onCheckUpdate}
                className="w-full p-4 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                    <Download className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold">
                      {isEn ? 'App Version & Updates' : 'એપ વર્ઝન અને અપડેટ'}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      {hasAvailableUpdate
                        ? isEn
                          ? `New update v${latestVersionName} available!`
                          : `નવું અપડેટ v${latestVersionName} ઉપલબ્ધ છે!`
                        : `v${currentVersionName} (${currentVersionCode})`}
                    </p>
                  </div>
                </div>
                {isCheckingUpdate ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1E3A8A] shrink-0" />
                ) : hasAvailableUpdate ? (
                  <span className="rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-extrabold shrink-0">
                    {isEn ? 'Update' : 'અપડેટ'}
                  </span>
                ) : (
                  <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                )}
              </button>
            </div>

            {/* Account Metadata & Logout */}
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                <span>{isEn ? 'Account ID' : 'સુરક્ષિત એકાઉન્ટ ID'}</span>
                <span className="font-mono font-bold truncate max-w-[180px]">
                  {(userProfile?.uid || studentId || '').slice(0, 14)}…
                </span>
              </div>
              <button
                type="button"
                data-testid="profile_logout_button"
                onClick={onLogout}
                className="w-full min-h-[48px] rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>{isEn ? 'Log Out' : 'લોગ આઉટ'}</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
