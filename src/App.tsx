import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Bell, BellOff, BellRing, Settings, X } from 'lucide-react';
import {
  getCachedChapter,
  getCachedSubject,
  loadSubjectWithChapters,
} from './data/curriculum/std10Curriculum';
import { buildBoardExamMockTestChapter } from './data/curriculum/mockTestBuilder';
import { TopNavHeader, type PublicTabId } from './components/TopNavHeader';
import {
  UpdateAvailableBanner,
  UpdateAvailableModal,
  UpdateModalErrorBoundary,
} from './components/AppUpdateComponents';
import { DailyStreakModal } from './components/DailyStreakModal';
import { DisplaySettingsModal } from './components/DisplaySettingsModal';
import { AdaptiveDisplayProvider, useAdaptiveDisplay } from './context/AdaptiveDisplayContext';
import { useTranslation } from './i18n/translations';
import { StudentMobileLoginScreen } from './screens/StudentMobileLoginScreen';
import { UseCodeScreen, type HomeFolderId } from './screens/UseCodeScreen';
import type { AdminLiveAlert, AdminTabId } from './screens/AdminPanelScreen';
import type { ThemeMode } from './screens/UserProfileScreen';
import { useTvRemoteNavigation } from './utils/tvNavigation';
import { runRegisteredBackHandlers } from './utils/androidBack';
import {
  addSubscriptionYear,
  getAcademicYearBounds,
  getActiveQuizSubjectsForCurrentYear,
  getCurrentAcademicYear,
  normalizeAcademicYear,
  seedLegacyPaperSubscriptions,
  seedLegacyQuizSubscriptions,
} from './utils/subscriptionUtils';
import {
  applyQuizQuestionsToStreak,
  computeEffectiveStreakSnapshot,
  loadLocalStreakData,
  mergeStreakData,
  saveLocalStreakData,
  type StreakData,
} from './utils/streakUtils';
import { quizAudioPlayer } from './services/audioPlayer';
import { extractReadableErrorMessage } from './services/firestoreErrorHandler';
import {
  consumeNativePendingDeepLink,
  getNativeInstalledAppInfo,
  subscribeNativeAdminDeepLink,
  subscribeNativeNotificationPermission,
} from './services/nativeFirebaseBridge';
import {
  ADMIN_CODES_PAGE_SIZE,
  ADMIN_PAGE_SIZE,
  ADMIN_PHONE_TEN_DIGITS,
  approvePaymentAndAssignCode,
  checkCurrentUserIsAdmin,
  deleteAccessCodeAdmin,
  deleteAdminNotificationItem,
  deleteAppReleaseRecord,
  deleteBookOrderAdmin,
  deleteCustomerBookOrderAdmin,
  deletePaymentRequestAdmin,
  deletePushBroadcastNotification,
  deleteStudentAdmin,
  deleteUnusedAccessCodesAdmin,
  fetchAccessCodesByBatchAdmin,
  fetchCurrentUserProfile,
  flushPendingSyncOperations,
  forceRefreshNativeAdminListeners,
  generateBulkAccessCodes,
  generateDirectCodeForMobile,
  getAdminChatId,
  getNativeActiveStudentSnapshot,
  getNotificationPermissionState,
  getStudentDocId,
  hasNativeFirebaseBridge,
  inviteAdminByEmail,
  isAdminAccount,
  isAdminOnlyAccountEmail,
  isSuperAdminEmail,
  linkMobileNumberToUserProfile,
  loadMoreAdminCodes,
  loadMoreAdminPayments,
  loadMoreAdminStudents,
  loadMyPaymentRequestIds,
  loginStudentByMobile,
  markAdminChatMessagesRead,
  markAdminNotificationAsRead,
  markAllAdminNotificationsAsRead,
  markCustomerBookOrderStatusAdmin,
  markFreeMockTestUsed,
  markPaperDemoUsed,
  observeAdminChatMessages,
  observeAdminChats,
  observeAdminDirectory,
  observeAdminInvites,
  observeAdminNotifications,
  observeAllAccessCodes,
  observeAllPaymentRequests,
  observeAllStudents,
  observeAppAuthState,
  observeBookOrders,
  observeBookStocksMap,
  observeCustomerBookOrders,
  observeMyPaymentRequests,
  observeMyQuizAttempts,
  observePaymentRequestsByIds,
  observePushBroadcasts,
  observeReleaseConfig,
  observeStudentProfile,
  observeUpdateNotifications,
  openAppNotificationSettings,
  pauseNativeAdminListeners,
  publishFirebaseAppUpdate,
  purgeAdminOnlyStudentRecords,
  recordQuizAttempt,
  redeemAccessCodePublic,
  registerVerifiedAdminEmail,
  rejectPaymentRequest,
  removeAdminInviteByEmail,
  requestAppNotificationPermission,
  resumeNativeAdminListeners,
  saveBookOrderAdmin,
  saveMyPaymentRequestId,
  saveReleaseConfig,
  sendAdminChatMessage,
  sendPushBroadcastNotification,
  setNativeActiveStudentMobile,
  signInUserWithGoogle,
  signOutAdminSession,
  signOutUserSession,
  submitCustomerBookOrder,
  submitPaymentRequest,
  syncAdminDeltaSince,
  syncAdminProfileAndPushToken,
  toggleBookOrderPaymentStatusAdmin,
  toggleStudentPaperAccess,
  toggleStudentQuizAccess,
  updateAdminNotificationPrefs,
  updateBookStockAdmin,
  updateStudentDisplayName,
  updateStudentPaperSubjectAccess,
  updateStudentStreak,
  updateStudentSubjectAccess,
  verifyActiveSessionOnResume,
  type AdminPasscodeAuthResult,
  type AppAuthUser,
  type DirectMobileCodeResult,
} from './services/quizRepository';
import {
  getSyncStatus,
  loadCachedMyAttempts,
  mergeStudentProfilesConflictSafe,
  setLiveSyncState,
  setOnlineState,
  subscribeSyncStatus,
  type SyncStatusSnapshot,
} from './services/syncManager';
import {
  APP_VERSION_CODE,
  APP_VERSION_NAME,
  buildPermanentLatestApkUrl,
  chooseNewestAvailableUpdate,
  fetchLatestRelease,
  isReleaseVersionNewer,
  resolveEffectiveGithubRepo,
  sanitizeOwnerRepo,
  saveGithubOwnerRepoPreference,
} from './services/githubUpdateChecker';
import {
  checkWebSwForUpdateNow,
  subscribeWebSwUpdates,
} from './services/webSwUpdateService';
import {
  ALL_FREE_MOCK_SUBJECT_IDS,
  ALL_PAPER_UNLOCK_KEYS,
  ALL_SUBJECT_IDS,
  CORE_STD10_BUNDLE_SUBJECT_IDS,
  STD10_PAPER_UNLOCK_KEYS,
  getPaperUnlockDisplayName,
  getSubjectDisplayName,
  hasUnlockedQuizSubject,
  isPaperCodeScope,
  isValidAccessScope,
  isValidIndianMobile10,
  normalizeIndianMobile10,
  paperCodeScopeToUnlockKey,
  resolvePaymentSubjectId,
  type AccessCode,
  type ActionBanner,
  type AdminChatMessage,
  type AdminChatThread,
  type BookOrder,
  type BookStockMap,
  type CustomerBookOrder,
  type CustomerBookOrderStatus,
  type AdminDeepLinkPayload,
  type AdminFocusedTarget,
  type AdminInvite,
  type AdminNotificationCategory,
  type AdminNotificationItem,
  type AdminNotificationPrefs,
  type AdminUser,
  type AppReleaseConfig,
  type GitHubReleaseInfo,
  type InstalledAppInfo,
  type PaperUnlockKey,
  type PaymentRequest,
  type PublishAppUpdateInput,
  type PushBroadcastRecord,
  type QuizAttempt,
  type QuizChapter,
  type QuizSubject,
  type QuizSubjectId,
  type SendPushBroadcastInput,
  type StudentProfile,
  type SubjectId,
  type UpdateNotificationRecord,
  type UserProfile,
} from './types/models';
import { normalizeIndianMobileInput } from './utils/imageUtils';

const LazyAdminPanelScreen = lazy(() =>
  import('./screens/AdminPanelScreen').then((m) => ({ default: m.AdminPanelScreen }))
);
const LazySubjectChaptersScreen = lazy(() =>
  import('./screens/SubjectChaptersScreen').then((m) => ({ default: m.SubjectChaptersScreen }))
);
const LazyQuizPlayScreen = lazy(() =>
  import('./screens/QuizPlayScreen').then((m) => ({ default: m.QuizPlayScreen }))
);
const LazyPaperGeneratorScreen = lazy(() =>
  import('./screens/PaperGeneratorScreen').then((m) => ({ default: m.PaperGeneratorScreen }))
);
const LazyQuickBookDemoScreen = lazy(() =>
  import('./screens/QuickBookDemoScreen').then((m) => ({ default: m.QuickBookDemoScreen }))
);
const LazyUserProfileScreen = lazy(() =>
  import('./screens/UserProfileScreen').then((m) => ({ default: m.UserProfileScreen }))
);

type AppRoute =
  | { name: 'public'; tab: PublicTabId }
  | { name: 'profile' }
  | { name: 'subject'; subjectId: QuizSubjectId }
  | {
      name: 'quiz';
      subjectId: QuizSubjectId;
      chapterId: string;
      questionCount?: number;
      shuffleQuestions?: boolean;
    }
  | { name: 'paper_generator'; returnTo?: 'quiz' | 'admin'; focusFolder?: 'std10' | 'std9' }
  | { name: 'quick_book_demo'; initialView?: 'demos' | 'order' };

const LOCAL_UNLOCKS_KEY = 'std10_unlocked_subjects_v2';
const LEGACY_UNLOCKS_KEY = 'std10_unlocked_subjects_v1';
const LOCAL_FREE_MOCK_KEY = 'std10_free_mock_used_v1';
const LOCAL_PAPER_DEMO_USED_KEY = 'std10_paper_demo_used_v1';
const LOCAL_USER_META_KEY = 'std10_public_user_meta_v2';
const LEGACY_USER_META_KEY = 'std10_public_user_meta_v1';
const ADMIN_SESSION_PREF_KEY = 'std10_admin_session_active_v1';

function saveAdminSessionPref(active: boolean): void {
  try {
    if (active) {
      localStorage.setItem(ADMIN_SESSION_PREF_KEY, '1');
    } else {
      localStorage.removeItem(ADMIN_SESSION_PREF_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function isAdminSessionPrefActive(): boolean {
  try {
    return localStorage.getItem(ADMIN_SESSION_PREF_KEY) === '1';
  } catch {
    return false;
  }
}

function loadSavedUnlockedSubjects(mobileNumber = ''): string[] {
  const cleanMob = mobileNumber.replace(/\D/g, '').slice(-10);
  const scopedKey = cleanMob ? `${LOCAL_UNLOCKS_KEY}_${cleanMob}` : LOCAL_UNLOCKS_KEY;
  try {
    const raw =
      localStorage.getItem(scopedKey) ??
      (cleanMob ? localStorage.getItem(`${LEGACY_UNLOCKS_KEY}_${cleanMob}`) : null) ??
      localStorage.getItem(LOCAL_UNLOCKS_KEY) ??
      localStorage.getItem(LEGACY_UNLOCKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((x) => String(x)) : [];
  } catch {
    return [];
  }
}

function loadSavedFreeMockUsedSubjects(mobileNumber = ''): string[] {
  const cleanMob = mobileNumber.replace(/\D/g, '').slice(-10);
  const scopedKey = cleanMob ? `${LOCAL_FREE_MOCK_KEY}_${cleanMob}` : LOCAL_FREE_MOCK_KEY;
  try {
    const raw = localStorage.getItem(scopedKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((x) => String(x)).filter((s) => ALL_FREE_MOCK_SUBJECT_IDS.includes(s as QuizSubjectId))
      : [];
  } catch {
    return [];
  }
}

function loadSavedPaperDemoUsed(mobileNumber = '', uid = ''): string[] {
  const cleanMob = mobileNumber.replace(/\D/g, '').slice(-10);
  const scopedKeys = [
    cleanMob ? `${LOCAL_PAPER_DEMO_USED_KEY}_${cleanMob}` : '',
    uid ? `${LOCAL_PAPER_DEMO_USED_KEY}_uid_${uid}` : '',
  ].filter(Boolean);
  const keys = scopedKeys.length > 0 ? scopedKeys : [LOCAL_PAPER_DEMO_USED_KEY];
  const out = new Set<string>();
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((x) => {
          const clean = String(x || '').trim().toLowerCase();
          if (clean) out.add(clean);
        });
      }
    } catch {
      // ignore storage errors
    }
  }
  return Array.from(out);
}

function savePaperDemoUsedLocal(subjectId: string, mobileNumber = '', uid = ''): string[] {
  const clean = subjectId.trim().toLowerCase();
  const merged = Array.from(new Set([...loadSavedPaperDemoUsed(mobileNumber, uid), clean].filter(Boolean)));
  const cleanMob = mobileNumber.replace(/\D/g, '').slice(-10);
  const scopedKeys = [
    cleanMob ? `${LOCAL_PAPER_DEMO_USED_KEY}_${cleanMob}` : '',
    uid ? `${LOCAL_PAPER_DEMO_USED_KEY}_uid_${uid}` : '',
  ].filter(Boolean);
  const keys = scopedKeys.length > 0 ? scopedKeys : [LOCAL_PAPER_DEMO_USED_KEY];
  for (const key of keys) {
    try {
      localStorage.setItem(key, JSON.stringify(merged));
    } catch {
      // ignore storage errors
    }
  }
  return merged;
}

function loadSavedUserMeta(): { name: string; mobile: string } {
  try {
    const raw =
      localStorage.getItem(LOCAL_USER_META_KEY) ??
      localStorage.getItem(LEGACY_USER_META_KEY);
    if (!raw) return { name: '', mobile: '' };
    const parsed = JSON.parse(raw) as { name?: string; mobile?: string };
    return {
      name: (parsed.name ?? '').trim(),
      mobile: (parsed.mobile ?? '').replace(/\D/g, '').slice(-10),
    };
  } catch {
    return { name: '', mobile: '' };
  }
}

function loadInitialStudentSession(): {
  meta: { name: string; mobile: string };
  unlocked: string[];
  freeMockUsed: string[];
  paymentIds: string[];
  initialAttempts: QuizAttempt[];
  nativeSnapshot: StudentProfile | null;
} {
  const webMeta = loadSavedUserMeta();
  const nativeSnapshot = getNativeActiveStudentSnapshot();
  const nativeMobile = (nativeSnapshot?.mobileNumber ?? '').replace(/\D/g, '').slice(-10);
  const nativeName = (nativeSnapshot?.fullName ?? '').trim().slice(0, 60);

  const effectiveMobile = /^[0-9]{10}$/.test(webMeta.mobile) ? webMeta.mobile : nativeMobile;
  const effectiveName = webMeta.name || nativeName;

  const meta = {
    name: effectiveName,
    mobile: /^[0-9]{10}$/.test(effectiveMobile) ? effectiveMobile : '',
  };

  if (meta.name && meta.mobile) {
    try {
      localStorage.setItem(LOCAL_USER_META_KEY, JSON.stringify(meta));
    } catch {
      // Ignore
    }
    setNativeActiveStudentMobile(meta.mobile);
  }

  const unlockedSet = new Set<string>(loadSavedUnlockedSubjects(meta.mobile));
  if (nativeSnapshot && nativeMobile === meta.mobile) {
    (nativeSnapshot.unlockedSubjects ?? []).forEach((s) => unlockedSet.add(String(s)));
    if (nativeSnapshot.hasQuizAccess) {
      unlockedSet.add('all');
      ALL_SUBJECT_IDS.forEach((s) => unlockedSet.add(s));
    }
  }
  if (unlockedSet.size > 0 && meta.mobile) {
    try {
      localStorage.setItem(
        `${LOCAL_UNLOCKS_KEY}_${meta.mobile}`,
        JSON.stringify(Array.from(unlockedSet))
      );
    } catch {
      // Ignore
    }
  }

  const freeMockUsedSet = new Set<string>(loadSavedFreeMockUsedSubjects(meta.mobile));
  if (nativeSnapshot && nativeMobile === meta.mobile) {
    (nativeSnapshot.freeMockUsedSubjects ?? []).forEach((s) => {
      if (ALL_FREE_MOCK_SUBJECT_IDS.includes(s as QuizSubjectId)) freeMockUsedSet.add(String(s));
    });
  }
  if (freeMockUsedSet.size > 0 && meta.mobile) {
    try {
      localStorage.setItem(
        `${LOCAL_FREE_MOCK_KEY}_${meta.mobile}`,
        JSON.stringify(Array.from(freeMockUsedSet))
      );
    } catch {
      // Ignore
    }
  }

  let paymentIds = loadMyPaymentRequestIds(meta.mobile);
  if (nativeSnapshot && nativeMobile === meta.mobile && nativeSnapshot.paymentRequestIds?.length) {
    nativeSnapshot.paymentRequestIds.forEach((pid) => {
      if (/^pay_[a-f0-9]{32}$/.test(pid)) {
        paymentIds = saveMyPaymentRequestId(pid, meta.mobile);
      }
    });
  }

  const resolvedDocId = meta.mobile ? getStudentDocId(meta.mobile) : '';
  const initialAttempts = resolvedDocId ? loadCachedMyAttempts(resolvedDocId).slice(0, 20) : [];

  const hydratedSnapshot: StudentProfile | null =
    nativeSnapshot && nativeMobile === meta.mobile ? nativeSnapshot : null;

  return {
    meta,
    unlocked: Array.from(unlockedSet),
    freeMockUsed: Array.from(freeMockUsedSet),
    paymentIds,
    initialAttempts,
    nativeSnapshot: hydratedSnapshot,
  };
}

const AppContent: React.FC = () => {
  const { lang, t } = useTranslation();
  useTvRemoteNavigation(true);
  const [showDisplaySettings, setShowDisplaySettings] = useState(false);

  const [initialSession] = useState(loadInitialStudentSession);
  const [authUser, setAuthUser] = useState<AppAuthUser | null>(null);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isUserProfileLoading, setIsUserProfileLoading] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [localStreakState, setLocalStreakState] = useState<StreakData | null>(null);
  const streakSyncTimerRef = useRef<number | null>(null);
  const pendingStreakSyncRef = useRef<{ studentId: string; data: StreakData } | null>(null);

  const [syncStatus, setSyncStatus] = useState<SyncStatusSnapshot>(getSyncStatus);
  const [isDocumentVisible, setIsDocumentVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true
  );

  const [student, setStudent] = useState<StudentProfile | null>(initialSession.nativeSnapshot);
  const [savedUserMeta, setSavedUserMeta] = useState<{ name: string; mobile: string }>(
    initialSession.meta
  );
  const [localUnlockedSubjects, setLocalUnlockedSubjects] = useState<string[]>(
    initialSession.unlocked
  );
  const [localFreeMockUsedSubjects, setLocalFreeMockUsedSubjects] = useState<string[]>(
    initialSession.freeMockUsed
  );
  const [myPaymentIds, setMyPaymentIds] = useState<string[]>(initialSession.paymentIds);
  const [prefilledCode] = useState('');

  const [myPayments, setMyPayments] = useState<PaymentRequest[]>([]);
  const [myAttempts, setMyAttempts] = useState<QuizAttempt[]>(initialSession.initialAttempts);
  const [allPayments, setAllPayments] = useState<PaymentRequest[]>([]);
  const [allCodes, setAllCodes] = useState<AccessCode[]>([]);
  const [allStudents, setAllStudents] = useState<StudentProfile[]>([]);
  const [bookOrders, setBookOrders] = useState<BookOrder[]>([]);
  const [customerBookOrders, setCustomerBookOrders] = useState<CustomerBookOrder[]>([]);
  const [bookStocksMap, setBookStocksMap] = useState<BookStockMap>({});
  const [releaseConfig, setReleaseConfig] = useState<AppReleaseConfig | null>(null);

  const [hasMorePayments, setHasMorePayments] = useState(false);
  const [hasMoreCodes, setHasMoreCodes] = useState(false);
  const [hasMoreStudents, setHasMoreStudents] = useState(false);
  const [isLoadingMorePayments, setIsLoadingMorePayments] = useState(false);
  const [isLoadingMoreCodes, setIsLoadingMoreCodes] = useState(false);
  const [isLoadingMoreStudents, setIsLoadingMoreStudents] = useState(false);

  const [syncVersion, setSyncVersion] = useState(0);
  const [route, setRoute] = useState<AppRoute>({ name: 'public', tab: 'quiz' });
  const [homeFolder, setHomeFolder] = useState<HomeFolderId>('root');
  const [localPaperDemoUsed, setLocalPaperDemoUsed] = useState<string[]>(() =>
    loadSavedPaperDemoUsed(initialSession.meta.mobile)
  );
  const [loadedSubjects, setLoadedSubjects] = useState<Partial<Record<QuizSubjectId, QuizSubject>>>({});
  const [activeMockChapter, setActiveMockChapter] = useState<QuizChapter | null>(null);
  const [pendingSubjectUnlockModal, setPendingSubjectUnlockModal] = useState<'pay' | 'code' | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const { isLargeScreen, isTvOrSmartBoard } = useAdaptiveDisplay();
  const [banner, setBanner] = useState<ActionBanner | null>(null);
  const [lastGeneratedBatch, setLastGeneratedBatch] = useState<string[]>([]);
  const [liveAlerts, setLiveAlerts] = useState<AdminLiveAlert[]>([]);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [approvedConfirmation, setApprovedConfirmation] = useState<PaymentRequest | null>(null);

  const [githubAvailableUpdate, setGithubAvailableUpdate] = useState<GitHubReleaseInfo | null>(null);
  const [webSwAvailableUpdate, setWebSwAvailableUpdate] = useState<GitHubReleaseInfo | null>(null);
  const [deepLinkUpdateFallback, setDeepLinkUpdateFallback] = useState<GitHubReleaseInfo | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [dismissedOptionalVersionKey, setDismissedOptionalVersionKey] = useState<string>('');
  const [updateNotifications, setUpdateNotifications] = useState<UpdateNotificationRecord[]>([]);
  const [installedAppInfo] = useState<InstalledAppInfo | null>(() => getNativeInstalledAppInfo());
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  // Admin Notifications Center, Push Permission & 1-to-1 Messaging
  const [adminSelectedTab, setAdminSelectedTab] = useState<AdminTabId>('requests');
  const [focusedAdminTarget, setFocusedAdminTarget] = useState<AdminFocusedTarget | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [adminDirectory, setAdminDirectory] = useState<AdminUser[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminInvite[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<AdminNotificationItem[]>([]);
  const [adminChats, setAdminChats] = useState<AdminChatThread[]>([]);
  const [activeAdminChatId, setActiveAdminChatId] = useState('');
  const [activeAdminChatMessages, setActiveAdminChatMessages] = useState<AdminChatMessage[]>([]);
  const [notificationPermissionStatus, setNotificationPermissionStatus] = useState<
    'granted' | 'denied' | 'default'
  >(() => getNotificationPermissionState());
  const [pushBroadcasts, setPushBroadcasts] = useState<PushBroadcastRecord[]>([]);
  const [dismissedNotifPrompt, setDismissedNotifPrompt] = useState(false);
  const [bannerTargetAction, setBannerTargetAction] = useState<{
    tab: AdminTabId;
    chatId?: string;
  } | null>(null);

  const lastCheckedConfigKeyRef = useRef<string>('');
  const lastUpdateCheckAtRef = useRef<number>(0);
  const checkInFlightRef = useRef<boolean>(false);
  const knownPendingIdsRef = useRef<Set<string> | null>(null);
  const knownUsedCodesRef = useRef<Set<string> | null>(null);
  const knownNotifIdsRef = useRef<Set<string> | null>(null);
  const knownChatSigRef = useRef<Map<string, string> | null>(null);
  const hasAutoRequestedPushRef = useRef(false);
  const pendingDeepLinkRef = useRef<AdminDeepLinkPayload | null>(null);
  const handlePublicPushDeepLinkRef = useRef<(payload: AdminDeepLinkPayload) => void>(() => {});
  const isSoundEnabledRef = useRef(isSoundEnabled);
  const langRef = useRef(lang);
  const currentNotificationPrefsRef = useRef<AdminNotificationPrefs | null>(null);
  const activeAdminChatIdRef = useRef(activeAdminChatId);
  const adminSelectedTabRef = useRef(adminSelectedTab);
  const routeRef = useRef(route);
  const isDocumentVisibleRef = useRef(isDocumentVisible);
  const backHandlerRef = useRef<() => boolean>(() => false);

  useEffect(() => {
    window.__handleAndroidBackPress = () => backHandlerRef.current();
    return () => {
      delete window.__handleAndroidBackPress;
    };
  }, []);

  useEffect(() => {
    isSoundEnabledRef.current = isSoundEnabled;
  }, [isSoundEnabled]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    activeAdminChatIdRef.current = activeAdminChatId;
  }, [activeAdminChatId]);

  useEffect(() => {
    adminSelectedTabRef.current = adminSelectedTab;
  }, [adminSelectedTab]);

  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  useEffect(() => {
    isDocumentVisibleRef.current = isDocumentVisible;
  }, [isDocumentVisible]);

  const linkedMobile10 = useMemo(
    () => normalizeIndianMobile10(userProfile?.mobileNumber || ''),
    [userProfile?.mobileNumber]
  );

  const hasValidMobile = useMemo(
    () => Boolean(authUser) && isValidIndianMobile10(linkedMobile10),
    [authUser, linkedMobile10]
  );

  const isStudentLoggedIn = useMemo(
    () => Boolean(authUser) && isValidIndianMobile10(linkedMobile10),
    [authUser, linkedMobile10]
  );

  const effectiveStudentName = useMemo(
    () => (userProfile?.name || savedUserMeta.name || authUser?.displayName || '').trim(),
    [authUser?.displayName, savedUserMeta.name, userProfile?.name]
  );

  const formatAppError = useCallback(
    (err: unknown, fallback?: string): string => {
      const msg = err instanceof Error ? err.message : '';
      switch (msg) {
        case 'INVALID_NAME':
          return t.errInvalidName;
        case 'INVALID_MOBILE':
          return t.errInvalidMobile;
        case 'INVALID_AMOUNT':
          return t.errInvalidAmount;
        case 'INVALID_UTR':
          return t.errInvalidUtr;
        case 'SCREENSHOT_REQUIRED':
          return t.errScreenshotRequired;
        case 'DUPLICATE_UTR':
          return t.errDuplicateUtr;
        case 'INVALID_CODE_FORMAT':
          return t.errInvalidCodeFormat;
        case 'CODE_NOT_FOUND':
          return t.errCodeNotFound;
        case 'CODE_ALREADY_USED':
          return t.errCodeAlreadyUsed;
        case 'ALREADY_PROCESSED':
          return t.errAlreadyApproved;
        default: {
          if (msg.startsWith('SUBJECT_MISMATCH:')) {
            const codeSub = msg.split(':')[1] ?? 'all';
            const subName = getSubjectDisplayName(codeSub, lang);
            return lang === 'en'
              ? `This code is valid for ${subName}.`
              : `આ કોડ ${subName} માટે છે.`;
          }
          const readable = extractReadableErrorMessage(err, lang);
          return readable || fallback || t.errCodeNotFound;
        }
      }
    },
    [lang, t]
  );

  const THEME_MODE_STORAGE_KEY = 'std10_theme_mode_v2';
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_MODE_STORAGE_KEY);
      if (saved === 'system' || saved === 'light' || saved === 'dark') {
        return saved;
      }
      return 'system';
    } catch {
      return 'system';
    }
  });

  const detectSystemPrefersDark = useCallback((): boolean => {
    try {
      const w = window as Window & {
        AndroidDisplayBridge?: { isSystemDarkMode?: () => boolean };
      };
      if (typeof w.AndroidDisplayBridge?.isSystemDarkMode === 'function') {
        return Boolean(w.AndroidDisplayBridge.isSystemDarkMode());
      }
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  }, []);

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => detectSystemPrefersDark());

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const syncSystemTheme = () => {
      setSystemPrefersDark(detectSystemPrefersDark());
    };
    const handleMediaChange = (e: MediaQueryListEvent) => {
      const w = window as Window & {
        AndroidDisplayBridge?: { isSystemDarkMode?: () => boolean };
      };
      if (typeof w.AndroidDisplayBridge?.isSystemDarkMode === 'function') {
        setSystemPrefersDark(Boolean(w.AndroidDisplayBridge.isSystemDarkMode()));
      } else {
        setSystemPrefersDark(e.matches);
      }
    };
    const handleNativeThemeEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ isDark?: boolean }>).detail;
      if (typeof detail?.isDark === 'boolean') {
        setSystemPrefersDark(detail.isDark);
      } else {
        syncSystemTheme();
      }
    };

    syncSystemTheme();
    window.addEventListener('quick-quiz:system-theme', handleNativeThemeEvent);
    window.addEventListener('focus', syncSystemTheme);
    document.addEventListener('visibilitychange', syncSystemTheme);

    if (mq) {
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', handleMediaChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(handleMediaChange);
      }
    }

    return () => {
      window.removeEventListener('quick-quiz:system-theme', handleNativeThemeEvent);
      window.removeEventListener('focus', syncSystemTheme);
      document.removeEventListener('visibilitychange', syncSystemTheme);
      if (mq) {
        if (typeof mq.removeEventListener === 'function') {
          mq.removeEventListener('change', handleMediaChange);
        } else if (typeof mq.removeListener === 'function') {
          mq.removeListener(handleMediaChange);
        }
      }
    };
  }, [detectSystemPrefersDark]);

  const isDarkTheme = themeMode === 'system' ? systemPrefersDark : themeMode === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkTheme);
    try {
      localStorage.setItem(THEME_MODE_STORAGE_KEY, themeMode);
    } catch {
      // Ignore
    }
  }, [isDarkTheme, themeMode]);

  const [verifiedAdminUid, setVerifiedAdminUid] = useState<string>('');
  const adminCleanupTriggeredRef = useRef<boolean>(false);

  // Observe Firebase Auth state (native Credential Manager Google Sign-In on APK or Web Firebase Auth on browser).
  useEffect(() => {
    const unsub = observeAppAuthState((user) => {
      if (!user) {
        setAuthUser(null);
        setVerifiedAdminUid('');
        setUserProfile(null);
        setIsUserProfileLoading(false);
        setShowStreakModal(false);
        setAllPayments([]);
        setAllCodes([]);
        setAllStudents([]);
        setCustomerBookOrders([]);
        setAdminProfile(null);
        setAdminDirectory([]);
        setAdminInvites([]);
        setAdminNotifications([]);
        setAdminChats([]);
        setActiveAdminChatId('');
        setActiveAdminChatMessages([]);
        knownPendingIdsRef.current = null;
        knownUsedCodesRef.current = null;
        knownNotifIdsRef.current = null;
        knownChatSigRef.current = null;
      } else {
        setAuthUser(user);
      }
      setAuthInitialized(true);
    });
    return () => unsub();
  }, []);

  const isFirebaseAdmin = useMemo(() => {
    if (!authUser) return false;
    if (verifiedAdminUid && verifiedAdminUid === authUser.uid) return true;
    if (isAdminAccount(authUser.phoneNumber ?? '', authUser.email ?? '')) return true;
    if (adminProfile?.isActive) return true;
    return adminDirectory.some((a) => a.uid === authUser.uid && a.isActive);
  }, [adminDirectory, adminProfile, authUser, verifiedAdminUid]);

  const isSuperAdmin = useMemo(() => {
    if (!authUser) return false;
    return isSuperAdminEmail(authUser.email ?? '') || adminProfile?.role === 'super_admin';
  }, [adminProfile?.role, authUser]);

  const isAdmin = isFirebaseAdmin;
  const canAccessAppHome = isStudentLoggedIn || isAdmin;
  // Every signed-in user gets 1 Free Demo per Paper and can unlock via Code or Admin
  const canUsePaperGenerator = isAdmin || Boolean(authUser);

  const currentNotificationPrefs = useMemo<AdminNotificationPrefs | null>(() => {
    if (!authUser) return null;
    const fromDir = adminDirectory.find((a) => a.uid === authUser.uid);
    return fromDir?.notificationPrefs ?? adminProfile?.notificationPrefs ?? null;
  }, [adminDirectory, adminProfile, authUser]);

  useEffect(() => {
    currentNotificationPrefsRef.current = currentNotificationPrefs;
  }, [currentNotificationPrefs]);

  const resolveAdminTabFromPayload = useCallback((payload: AdminDeepLinkPayload): AdminTabId => {
    switch (payload.targetRoute) {
      case 'admin_chat':
        return 'chat';
      case 'admin_requests':
        return 'requests';
      case 'admin_customer_orders':
        return 'customer_orders';
      case 'admin_codes':
        return 'used_codes';
      case 'admin_students':
        return 'students';
      case 'admin_updates':
        return 'updates';
      default: {
        const cat = String(payload.category ?? payload.broadcastCategory ?? '').trim();
        if (cat === 'registration' || cat === 'login' || cat === 'quiz_activity') return 'students';
        if (cat === 'payment') return 'requests';
        if (cat === 'book_order') return 'customer_orders';
        if (cat === 'code_redeem') return 'used_codes';
        if (cat === 'admin_chat') return 'chat';
        return 'notifications';
      }
    }
  }, []);

  const applyAdminDeepLink = useCallback(
    (payload: AdminDeepLinkPayload) => {
      const targetTab = resolveAdminTabFromPayload(payload);
      setRoute({ name: 'public', tab: 'admin' });
      setAdminSelectedTab(targetTab);

      if (targetTab === 'chat') {
        setFocusedAdminTarget(null);
        const resolvedChatId =
          payload.chatId?.trim() ||
          (payload.senderUid && authUser?.uid
            ? getAdminChatId(authUser.uid, payload.senderUid)
            : '');
        if (resolvedChatId) {
          setActiveAdminChatId(resolvedChatId);
          void markAdminChatMessagesRead(resolvedChatId);
        }
      } else if (
        payload.referenceId?.trim() ||
        payload.actorMobile?.trim() ||
        payload.actorName?.trim() ||
        payload.broadcastTitle?.trim()
      ) {
        setFocusedAdminTarget({
          tab: targetTab,
          referenceId: payload.referenceId?.trim() || undefined,
          actorName: payload.actorName?.trim() || undefined,
          actorMobile: payload.actorMobile?.trim() || undefined,
          category: String(payload.category ?? payload.broadcastCategory ?? '').trim() || undefined,
          title: payload.broadcastTitle?.trim() || payload.updateTitle?.trim() || undefined,
          body: payload.broadcastBody?.trim() || payload.releaseNotes?.trim() || undefined,
          notifId: payload.notifId?.trim() || undefined,
        });
      } else {
        setFocusedAdminTarget(null);
      }

      if (payload.notifId && authUser?.uid) {
        void markAdminNotificationAsRead(payload.notifId).catch(() => {});
      }
    },
    [authUser?.uid, resolveAdminTabFromPayload]
  );

  // Observe public App Release Config, Update History & Push Broadcasts for ALL users
  useEffect(() => {
    const unsubConfig = observeReleaseConfig(setReleaseConfig);
    const unsubNotifs = observeUpdateNotifications(setUpdateNotifications);
    const unsubBroadcasts = observePushBroadcasts(setPushBroadcasts);
    return () => {
      unsubConfig();
      unsubNotifs();
      unsubBroadcasts();
    };
  }, []);

  // Request Android 13+ notification permission cleanly on logged-in student devices too
  useEffect(() => {
    if (
      isStudentLoggedIn &&
      hasNativeFirebaseBridge() &&
      getNotificationPermissionState() !== 'granted' &&
      !hasAutoRequestedPushRef.current
    ) {
      hasAutoRequestedPushRef.current = true;
      void requestAppNotificationPermission()
        .then((status) => setNotificationPermissionStatus(status))
        .catch(() => {});
    }
  }, [isStudentLoggedIn]);

  // Subscribe to Web Service Worker update notifications (browser / PWA only)
  useEffect(() => {
    return subscribeWebSwUpdates((swRelease) => {
      setWebSwAvailableUpdate(swRelease);
    });
  }, []);

  const currentVersionName = installedAppInfo?.versionName || APP_VERSION_NAME;
  const currentVersionCode = installedAppInfo?.versionCode || APP_VERSION_CODE || 1;

  const handleIncomingAppUpdateDeepLink = useCallback(
    (payload: AdminDeepLinkPayload) => {
      const remoteName = (payload.versionName ?? '').replace(/^v/i, '').trim();
      const remoteCode = payload.versionCode;
      if (
        remoteName &&
        isReleaseVersionNewer(remoteName, remoteCode, currentVersionName, currentVersionCode)
      ) {
        const key = `${remoteName}_${remoteCode ?? 0}`;
        setDismissedOptionalVersionKey((prev) => (prev === key ? '' : prev));
        setDeepLinkUpdateFallback({
          tagName: `v${remoteName}`,
          versionName: remoteName,
          versionCode: remoteCode,
          releaseTitle: payload.updateTitle?.trim() || `Quick Quiz v${remoteName}`,
          releaseNotes: payload.releaseNotes?.trim() || '',
          apkDownloadUrl: (payload.apkDownloadUrl ?? '').trim(),
          htmlUrl: '',
          apkSizeBytes: 0,
          isMandatory: Boolean(payload.isMandatory),
          source: 'firebase',
          isUpdateAvailable: true,
        });
        setIsUpdateModalOpen(true);
      } else if (!remoteName && payload.apkDownloadUrl?.trim()) {
        const fallbackCode = currentVersionCode + 1;
        const key = `${currentVersionName}_${fallbackCode}`;
        setDismissedOptionalVersionKey((prev) => (prev === key ? '' : prev));
        setDeepLinkUpdateFallback({
          tagName: '',
          versionName: currentVersionName,
          versionCode: fallbackCode,
          releaseTitle: payload.updateTitle?.trim() || t.appUpdateAvailableTitle,
          releaseNotes: payload.releaseNotes?.trim() || '',
          apkDownloadUrl: payload.apkDownloadUrl.trim(),
          htmlUrl: '',
          apkSizeBytes: 0,
          isMandatory: Boolean(payload.isMandatory),
          source: 'firebase',
          isUpdateAvailable: true,
        });
        setIsUpdateModalOpen(true);
      }
      lastUpdateCheckAtRef.current = 0;
    },
    [currentVersionCode, currentVersionName, t.appUpdateAvailableTitle]
  );

  // Sync Native Push Permission + Deep-Link Routing (App Update, Public Push Broadcasts, Admin Alerts)
  useEffect(() => {
    const isPublicPushRoute = (r: AdminDeepLinkPayload['targetRoute']): boolean =>
      r === 'app_update' ||
      r === 'home' ||
      r === 'mock_test' ||
      r === 'subject_maths' ||
      r === 'subject_science' ||
      r === 'subject_social_science' ||
      r === 'subject_english' ||
      r === 'subject_gujarati' ||
      r === 'subject_hindi' ||
      r === 'subject_sanskrit';

    const routeIncomingDeepLink = (payload: AdminDeepLinkPayload) => {
      if (isPublicPushRoute(payload.targetRoute)) {
        handlePublicPushDeepLinkRef.current(payload);
        return;
      }
      // Immediately route to Admin screen + matching tab even during cold start before Auth hydrates
      applyAdminDeepLink(payload);
      if (!isFirebaseAdmin) {
        pendingDeepLinkRef.current = payload;
      }
    };

    const onWebPushDeepLink = (event: Event) => {
      const detail = (event as CustomEvent<AdminDeepLinkPayload>).detail;
      if (detail) {
        routeIncomingDeepLink(detail);
      }
    };
    window.addEventListener('quick-quiz:push-deeplink', onWebPushDeepLink);

    const onServiceWorkerMessage = (event: MessageEvent) => {
      const msg = event.data as { type?: string; payload?: Record<string, unknown> } | null;
      if (msg?.type !== 'QUICK_QUIZ_NOTIFICATION_CLICK' || !msg.payload) return;
      const rawRoute = String(msg.payload.targetRoute ?? 'home').trim();
      const targetRoute = rawRoute as AdminDeepLinkPayload['targetRoute'];
      routeIncomingDeepLink({
        targetRoute,
        broadcastId: String(msg.payload.broadcastId ?? ''),
        broadcastCategory: String(msg.payload.category ?? ''),
        broadcastTitle: String(msg.payload.title ?? ''),
        broadcastBody: String(msg.payload.body ?? ''),
        versionName: String(msg.payload.versionName ?? ''),
        apkDownloadUrl: String(msg.payload.apkDownloadUrl ?? ''),
        releaseNotes: String(msg.payload.releaseNotes ?? ''),
        updateTitle: String(msg.payload.title ?? ''),
        isMandatory: msg.payload.isMandatory === true || msg.payload.isMandatory === 'true',
      });
    };
    let swListenerAttached = false;
    const canUseWebServiceWorker =
      !hasNativeFirebaseBridge() &&
      typeof window !== 'undefined' &&
      window.location.hostname !== 'appassets.androidplatform.net' &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator;

    if (canUseWebServiceWorker) {
      try {
        if (navigator.serviceWorker && typeof navigator.serviceWorker.addEventListener === 'function') {
          navigator.serviceWorker.addEventListener('message', onServiceWorkerMessage);
          swListenerAttached = true;
        }
      } catch {
        // Ignore restricted WebView / browser ServiceWorker SecurityError
      }
    }

    const cleanupWebListeners = () => {
      window.removeEventListener('quick-quiz:push-deeplink', onWebPushDeepLink);
      if (swListenerAttached) {
        try {
          navigator.serviceWorker?.removeEventListener('message', onServiceWorkerMessage);
        } catch {
          // Ignore cleanup error
        }
      }
    };

    if (!hasNativeFirebaseBridge()) {
      return cleanupWebListeners;
    }

    const unsubPerm = subscribeNativeNotificationPermission((status) => {
      setNotificationPermissionStatus(status);
    });
    const unsubDeepLink = subscribeNativeAdminDeepLink(routeIncomingDeepLink);
    const initialDeepLink = consumeNativePendingDeepLink();
    if (initialDeepLink) {
      routeIncomingDeepLink(initialDeepLink);
    }
    return () => {
      cleanupWebListeners();
      unsubPerm();
      unsubDeepLink();
    };
  }, [applyAdminDeepLink, isFirebaseAdmin]);

  useEffect(() => {
    if (!isFirebaseAdmin || !authUser?.uid) return undefined;

    if (pendingDeepLinkRef.current) {
      const pending = pendingDeepLinkRef.current;
      pendingDeepLinkRef.current = null;
      applyAdminDeepLink(pending);
    }

    void syncAdminProfileAndPushToken()
      .then((profile) => {
        if (profile) setAdminProfile(profile);
      })
      .catch(() => {});

    if (!adminCleanupTriggeredRef.current) {
      adminCleanupTriggeredRef.current = true;
      void purgeAdminOnlyStudentRecords('nrahir333@gmail.com', '777777777').catch(() => {});
    }

    if (
      hasNativeFirebaseBridge() &&
      getNotificationPermissionState() !== 'granted' &&
      !hasAutoRequestedPushRef.current
    ) {
      hasAutoRequestedPushRef.current = true;
      void requestAppNotificationPermission()
        .then((status) => setNotificationPermissionStatus(status))
        .catch(() => {});
    }

    const unsubs = [
      observeAdminDirectory(setAdminDirectory),
      observeAdminInvites(isSuperAdmin, setAdminInvites),
      observeAdminNotifications((items) => {
        const importantItems = items.filter(
          (n) =>
            n.category !== 'login' &&
            n.category !== 'registration' &&
            n.category !== 'quiz_activity' &&
            n.category !== 'code_redeem'
        );
        setAdminNotifications(importantItems);
        const ids = new Set(importantItems.map((n) => n.id));
        if (knownNotifIdsRef.current === null) {
          knownNotifIdsRef.current = ids;
          return;
        }
        const newlyAdded = importantItems.filter((n) => !knownNotifIdsRef.current?.has(n.id));
        knownNotifIdsRef.current = ids;
        if (newlyAdded.length > 0) {
          const latest = newlyAdded[0];
          const prefs = currentNotificationPrefsRef.current;
          const catPrefMap: Record<AdminNotificationCategory, keyof AdminNotificationPrefs> = {
            registration: 'registrations',
            login: 'logins',
            payment: 'payments',
            book_order: 'payments',
            code_redeem: 'codeRedemptions',
            quiz_activity: 'quizActivity',
            data_update: 'dataUpdates',
            admin_chat: 'adminChat',
          };
          const prefKey = catPrefMap[latest.category];
          const allowed = prefs ? prefs[prefKey] !== false : true;
          if (allowed && !latest.isRead) {
            if (isSoundEnabledRef.current) quizAudioPlayer.playAdminAlertChime();
            const targetTabMap: Record<string, AdminTabId> = {
              admin_requests: 'requests',
              admin_customer_orders: 'customer_orders',
              admin_codes: 'used_codes',
              admin_students: 'students',
              admin_updates: 'updates',
              admin_notifications: 'notifications',
            };
            setBannerTargetAction({
              tab: targetTabMap[latest.targetRoute] ?? 'notifications',
            });
            setBanner({
              isError: false,
              message: `${latest.title} — ${latest.body}`,
            });
          }
        }
      }),
      observeAdminChats(authUser.uid, (chats) => {
        setAdminChats(chats);
        const nextMap = new Map<string, string>();
        chats.forEach((c) => {
          const sig = `${c.lastMessageSenderUid}_${c.lastMessageAt?.seconds ?? 0}`;
          nextMap.set(c.id, sig);
        });
        if (knownChatSigRef.current === null) {
          knownChatSigRef.current = nextMap;
          return;
        }
        const incomingChat = chats.find((c) => {
          const prevSig = knownChatSigRef.current?.get(c.id);
          const curSig = nextMap.get(c.id);
          return (
            curSig &&
            prevSig !== curSig &&
            c.lastMessageSenderUid &&
            c.lastMessageSenderUid !== authUser.uid
          );
        });
        knownChatSigRef.current = nextMap;

        if (incomingChat) {
          const prefs = currentNotificationPrefsRef.current;
          const allowed = prefs ? prefs.adminChat !== false : true;
          const curRoute = routeRef.current;
          const alreadyViewingThisThread =
            curRoute.name === 'public' &&
            curRoute.tab === 'admin' &&
            adminSelectedTabRef.current === 'chat' &&
            activeAdminChatIdRef.current === incomingChat.id &&
            isDocumentVisibleRef.current;
          if (allowed && !alreadyViewingThisThread) {
            if (isSoundEnabledRef.current) quizAudioPlayer.playAdminAlertChime();
            setBannerTargetAction({ tab: 'chat', chatId: incomingChat.id });
            setBanner({
              isError: false,
              message: `💬 ${incomingChat.lastMessageSenderName || 'Admin'}: ${incomingChat.lastMessageText}`,
            });
          }
        }
      }),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [applyAdminDeepLink, authUser?.uid, isFirebaseAdmin, isSuperAdmin]);

  useEffect(() => {
    if (!isFirebaseAdmin || !authUser?.uid || !activeAdminChatId) {
      setActiveAdminChatMessages([]);
      return undefined;
    }
    return observeAdminChatMessages(
      activeAdminChatId,
      authUser.uid,
      setActiveAdminChatMessages
    );
  }, [activeAdminChatId, authUser?.uid, isFirebaseAdmin]);

  const studentDocId = useMemo(() => {
    if (!authUser) return '';
    if (isValidIndianMobile10(linkedMobile10)) {
      return linkedMobile10 === ADMIN_PHONE_TEN_DIGITS
        ? authUser.uid
        : getStudentDocId(linkedMobile10);
    }
    return '';
  }, [authUser, linkedMobile10]);

  // Student login/active activity is intentionally NOT sent as an Admin notification to avoid noise.

  const clearLocalStudentSession = useCallback(() => {
    setSavedUserMeta({ name: '', mobile: '' });
    setStudent(null);
    setMyAttempts([]);
    setLocalUnlockedSubjects([]);
    setLocalFreeMockUsedSubjects([]);
    setActiveMockChapter(null);
    setPendingSubjectUnlockModal(null);
    setMyPaymentIds([]);
    setMyPayments([]);
    setNativeActiveStudentMobile('');
    try {
      localStorage.removeItem(LOCAL_USER_META_KEY);
      localStorage.removeItem(LEGACY_USER_META_KEY);
    } catch {
      // Ignore
    }
    setRoute({ name: 'public', tab: 'quiz' });
  }, []);

  // Subscribe to global Smart Live Sync telemetry
  useEffect(() => {
    return subscribeSyncStatus(setSyncStatus);
  }, []);

  // Monitor Online/Offline transitions and auto-flush pending Firestore updates
  useEffect(() => {
    const onOnline = () => {
      setOnlineState(true);
      void flushPendingSyncOperations();
      if (isFirebaseAdmin) {
        const lastMs = getSyncStatus().lastSyncAtMs ?? 0;
        if (lastMs > 0) {
          void syncAdminDeltaSince(lastMs);
        }
      }
    };
    const onOffline = () => {
      setOnlineState(false);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    setOnlineState(typeof navigator !== 'undefined' ? navigator.onLine : true);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [isFirebaseAdmin]);

  // Dynamically load heavy chapter question banks only when a subject or quiz route is active
  const activeSubjectId: QuizSubjectId | null =
    route.name === 'subject' || route.name === 'quiz' ? route.subjectId : null;

  useEffect(() => {
    if (!activeSubjectId) return;
    if (loadedSubjects[activeSubjectId] || getCachedSubject(activeSubjectId)) {
      const cached = getCachedSubject(activeSubjectId);
      if (cached && !loadedSubjects[activeSubjectId]) {
        setLoadedSubjects((prev) => ({ ...prev, [activeSubjectId]: cached }));
      }
      return;
    }
    let cancelled = false;
    void loadSubjectWithChapters(activeSubjectId)
      .then((subject) => {
        if (!cancelled) {
          setLoadedSubjects((prev) => ({ ...prev, [activeSubjectId]: subject }));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setBanner({ isError: true, message: extractReadableErrorMessage(err, langRef.current) });
          setRoute({ name: 'public', tab: 'quiz' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeSubjectId, loadedSubjects]);

  const mergedPaymentIds = useMemo(() => {
    const set = new Set<string>(myPaymentIds);
    student?.paymentRequestIds?.forEach((id) => {
      if (/^pay_[a-f0-9]{32}$/.test(id)) set.add(id);
    });
    return Array.from(set).slice(0, 25);
  }, [myPaymentIds, student?.paymentRequestIds]);

  // Ensure activeMockChapter is stably built if entering a mock quiz route directly
  useEffect(() => {
    if (route.name !== 'quiz') return;
    if (route.chapterId !== `mock_test_${route.subjectId}`) return;
    const subject = loadedSubjects[route.subjectId] ?? getCachedSubject(route.subjectId);
    if (!subject) return;
    if (activeMockChapter?.subjectId === subject.id) return;
    setActiveMockChapter(buildBoardExamMockTestChapter(subject));
  }, [activeMockChapter?.subjectId, loadedSubjects, route]);

  const effectiveUnlockedSubjects = useMemo(() => {
    if (student) {
      return getActiveQuizSubjectsForCurrentYear(student);
    }
    const set = new Set<string>(localUnlockedSubjects);
    if (set.has('all') || CORE_STD10_BUNDLE_SUBJECT_IDS.every((s) => set.has(s))) {
      set.add('all');
      ALL_SUBJECT_IDS.forEach((s) => set.add(s));
    }
    return Array.from(set);
  }, [localUnlockedSubjects, student]);

  const effectiveFreeMockUsedSubjects = useMemo(
    () =>
      Array.from(
        new Set([...localFreeMockUsedSubjects, ...(student?.freeMockUsedSubjects ?? [])])
      ),
    [localFreeMockUsedSubjects, student?.freeMockUsedSubjects]
  );

  const mergedPaymentIdsKey = mergedPaymentIds.join(',');
  const authUserUid = authUser?.uid ?? '';

  // 1. Student profile & recent attempts listener (only re-runs if studentDocId changes)
  useEffect(() => {
    if (!studentDocId) {
      setStudent(null);
      setMyAttempts([]);
      return;
    }

    const unsubProfile = observeStudentProfile(
      studentDocId,
      (profile) => {
        if (!profile) return;
        setStudent((prev) => mergeStudentProfilesConflictSafe(profile, prev));
      },
      () => {}
    );
    const unsubAttempts = observeMyQuizAttempts(studentDocId, (remoteAttempts) => {
      setMyAttempts((prev) => {
        const map = new Map<string, QuizAttempt>();
        [...remoteAttempts, ...prev].forEach((a) => {
          if (a?.id && !map.has(a.id)) map.set(a.id, a);
        });
        return Array.from(map.values())
          .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))
          .slice(0, 50);
      });
    });

    return () => {
      unsubProfile();
      unsubAttempts();
    };
  }, [studentDocId]);

  // 2. Payment request status listeners (decoupled from admin and profile updates)
  useEffect(() => {
    const ids = mergedPaymentIdsKey ? mergedPaymentIdsKey.split(',').filter(Boolean) : [];
    if (ids.length > 0) {
      return observePaymentRequestsByIds(ids, setMyPayments);
    }
    if (authUserUid && !isFirebaseAdmin) {
      return observeMyPaymentRequests(authUserUid, setMyPayments);
    }
    setMyPayments([]);
    return undefined;
  }, [authUserUid, isFirebaseAdmin, mergedPaymentIdsKey]);

  const isAdminPanelVisible =
    isFirebaseAdmin && route.name === 'public' && route.tab === 'admin' && isDocumentVisible;

  // 3. Admin live collection listeners — active ONLY when Admin Panel is visible in foreground
  useEffect(() => {
    if (!isFirebaseAdmin) {
      knownPendingIdsRef.current = null;
      knownUsedCodesRef.current = null;
      setAllPayments([]);
      setAllCodes([]);
      setAllStudents([]);
      setCustomerBookOrders([]);
      setLiveSyncState('paused');
      return;
    }

    if (!isAdminPanelVisible) {
      setLiveSyncState('paused');
      if (hasNativeFirebaseBridge()) {
        pauseNativeAdminListeners();
      }
      return;
    }

    if (hasNativeFirebaseBridge()) {
      resumeNativeAdminListeners();
    }
    setLiveSyncState('active');

    const onAdminListenerError = (err: unknown) => {
      const raw = err instanceof Error ? err.message : String(err ?? '');
      const lower = raw.toLowerCase();
      if (
        raw === 'QUOTA_EXCEEDED' ||
        lower.includes('resource_exhausted') ||
        lower.includes('resource-exhausted') ||
        lower.includes('quota')
      ) {
        return;
      }
      setBanner({
        isError: true,
        message: extractReadableErrorMessage(err, langRef.current),
      });
    };

    const unsubs = [
      observeCustomerBookOrders((orders) => {
        setCustomerBookOrders(orders);
      }, onAdminListenerError),

      observeBookOrders((orders) => {
        setBookOrders(orders);
      }, onAdminListenerError),

      observeBookStocksMap((nextStocksMap) => {
        setBookStocksMap(nextStocksMap);
      }, onAdminListenerError),

      observeAllStudents((list) => {
        setAllStudents(list);
        setHasMoreStudents(false);
      }, onAdminListenerError),

      observeAllPaymentRequests((items) => {
        setAllPayments(items);
        setHasMorePayments(items.length >= ADMIN_PAGE_SIZE);
        const pendingItems = items.filter((p) => p.status === 'pending');
        const pendingIds = new Set(pendingItems.map((p) => p.id));

        if (knownPendingIdsRef.current === null) {
          knownPendingIdsRef.current = pendingIds;
        } else {
          const newlyArrived = pendingItems.filter((p) => !knownPendingIdsRef.current?.has(p.id));
          knownPendingIdsRef.current = pendingIds;

          if (newlyArrived.length > 0) {
            if (isSoundEnabledRef.current) quizAudioPlayer.playAdminAlertChime();
            const latest = newlyArrived[0];
            const currentLang = langRef.current;
            setBanner({
              isError: false,
              message:
                currentLang === 'en'
                  ? `New Payment Request: ${latest.studentName} (₹${latest.amountRupees})`
                  : `નવી પેમેન્ટ વિનંતી: ${latest.studentName} (₹${latest.amountRupees})`,
            });
            setLiveAlerts((prev) => [
              ...newlyArrived.map((req) => ({
                id: `pay_${req.id}_${Date.now()}`,
                kind: 'new_payment' as const,
                title:
                  currentLang === 'en'
                    ? `New Payment: ${req.studentName} (₹${req.amountRupees})`
                    : `નવું પેમેન્ટ: ${req.studentName} (₹${req.amountRupees})`,
                detail: `+91 ${req.mobileNumber} • UTR: ${req.upiTransactionRef}`,
                timestampLabel: new Date().toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              })),
              ...prev.slice(0, 29),
            ]);
          }
        }
      }, onAdminListenerError),

      observeAllAccessCodes((codes) => {
        setAllCodes(codes);
        setHasMoreCodes(false);
        const usedCodeSet = new Set(
          codes.filter((c) => c.status === 'used' || c.isUsed).map((c) => c.code)
        );
        knownUsedCodesRef.current = usedCodeSet;
      }, onAdminListenerError),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [isAdminPanelVisible, isFirebaseAdmin, syncVersion]);

  // 4. Sync restored Firestore student details cleanly across any number of logged-in devices
  useEffect(() => {
    if (!hasValidMobile || !student || !studentDocId || !studentDocId.startsWith('mob_')) return;
    if ((student.id || student.userId) !== studentDocId) return;

    if (student.fullName.trim() && student.fullName.trim() !== savedUserMeta.name) {
      const syncedMeta = { name: student.fullName.trim().slice(0, 60), mobile: savedUserMeta.mobile };
      setSavedUserMeta(syncedMeta);
      try {
        localStorage.setItem(LOCAL_USER_META_KEY, JSON.stringify(syncedMeta));
      } catch {
        // Ignore
      }
    }

    const remoteSubjects = new Set<string>(student.unlockedSubjects ?? []);
    if (student.hasQuizAccess) {
      remoteSubjects.add('all');
      ALL_SUBJECT_IDS.forEach((s) => remoteSubjects.add(s));
    }
    if (remoteSubjects.size > 0) {
      const arr = Array.from(remoteSubjects);
      setLocalUnlockedSubjects(arr);
      try {
        localStorage.setItem(`${LOCAL_UNLOCKS_KEY}_${savedUserMeta.mobile}`, JSON.stringify(arr));
      } catch {
        // Ignore
      }
    }

    const remoteFreeMock = (student.freeMockUsedSubjects ?? []).filter((s) =>
      ALL_FREE_MOCK_SUBJECT_IDS.includes(s as QuizSubjectId)
    );
    if (remoteFreeMock.length > 0) {
      setLocalFreeMockUsedSubjects((prev) => {
        const merged = Array.from(new Set([...prev, ...remoteFreeMock]));
        if (merged.length === prev.length && merged.every((x, i) => x === prev[i])) {
          return prev;
        }
        try {
          localStorage.setItem(`${LOCAL_FREE_MOCK_KEY}_${savedUserMeta.mobile}`, JSON.stringify(merged));
        } catch {
          // Ignore
        }
        return merged;
      });
    }

    if (student.paymentRequestIds && student.paymentRequestIds.length > 0) {
      student.paymentRequestIds.forEach((pid) => {
        if (/^pay_[a-f0-9]{32}$/.test(pid)) {
          const next = saveMyPaymentRequestId(pid, savedUserMeta.mobile);
          setMyPaymentIds(next);
        }
      });
    }
  }, [
    hasValidMobile,
    savedUserMeta.mobile,
    savedUserMeta.name,
    student,
    studentDocId,
  ]);

  useEffect(() => {
    if (!banner) return;
    const timeoutMs = isAdmin ? 6500 : 5000;
    const timer = window.setTimeout(() => {
      setBanner(null);
      setBannerTargetAction(null);
    }, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [banner, isAdmin]);

  const configuredGithubRepo = useMemo(
    () => sanitizeOwnerRepo(releaseConfig?.githubOwnerRepo ?? ''),
    [releaseConfig?.githubOwnerRepo]
  );

  useEffect(() => {
    if (configuredGithubRepo) {
      saveGithubOwnerRepoPreference(configuredGithubRepo);
    }
  }, [configuredGithubRepo]);

  const effectiveGithubRepo = useMemo(
    () => resolveEffectiveGithubRepo(configuredGithubRepo),
    [configuredGithubRepo]
  );

  const firebaseAvailableUpdate = useMemo<GitHubReleaseInfo | null>(() => {
    const rawApkUrl = releaseConfig?.apkDownloadUrl?.trim() ?? '';
    const apkUrl = rawApkUrl.startsWith('https://')
      ? rawApkUrl
      : buildPermanentLatestApkUrl(effectiveGithubRepo);
    const remoteVerName = releaseConfig?.latestVersionName?.trim() ?? '';
    const remoteVerCode = Number(releaseConfig?.latestVersionCode ?? 0);
    if (!apkUrl.startsWith('https://') || !remoteVerName) return null;

    if (!isReleaseVersionNewer(remoteVerName, remoteVerCode, currentVersionName, currentVersionCode)) {
      return null;
    }

    return {
      tagName: `v${remoteVerName}`,
      versionName: remoteVerName,
      versionCode: remoteVerCode || currentVersionCode + 1,
      releaseTitle: releaseConfig?.updateTitle?.trim() || `Quick Quiz v${remoteVerName}`,
      releaseNotes: releaseConfig?.releaseNotes?.trim() || '',
      apkDownloadUrl: apkUrl,
      htmlUrl: '',
      apkSizeBytes: Number(releaseConfig?.apkSizeBytes ?? 0),
      apkSha256: releaseConfig?.apkSha256 ?? '',
      signingCertSha256: releaseConfig?.signingCertSha256 ?? '',
      packageName: releaseConfig?.packageName ?? installedAppInfo?.packageName ?? '',
      isMandatory: Boolean(releaseConfig?.isMandatory),
      source: 'firebase',
      isUpdateAvailable: true,
    };
  }, [
    currentVersionCode,
    currentVersionName,
    effectiveGithubRepo,
    installedAppInfo?.packageName,
    releaseConfig,
  ]);

  const notifAvailableUpdate = useMemo<GitHubReleaseInfo | null>(() => {
    const latestNotif = updateNotifications[0];
    if (!latestNotif) return null;
    const remoteVerName = latestNotif.versionName?.trim() ?? '';
    const remoteVerCode = Number(latestNotif.versionCode ?? 0);
    const rawApkUrl = latestNotif.apkDownloadUrl?.trim() ?? '';
    const apkUrl = rawApkUrl.startsWith('https://')
      ? rawApkUrl
      : buildPermanentLatestApkUrl(effectiveGithubRepo);
    if (!apkUrl.startsWith('https://') || !remoteVerName) return null;
    if (!isReleaseVersionNewer(remoteVerName, remoteVerCode, currentVersionName, currentVersionCode)) {
      return null;
    }
    return {
      tagName: `v${remoteVerName}`,
      versionName: remoteVerName,
      versionCode: remoteVerCode || currentVersionCode + 1,
      releaseTitle: latestNotif.title?.trim() || `Quick Quiz v${remoteVerName}`,
      releaseNotes: latestNotif.body?.trim() || '',
      apkDownloadUrl: apkUrl,
      htmlUrl: '',
      apkSizeBytes: 0,
      isMandatory: Boolean(latestNotif.isMandatory),
      source: 'firebase',
      isUpdateAvailable: true,
    };
  }, [currentVersionCode, currentVersionName, effectiveGithubRepo, updateNotifications]);

  const bestCandidateUpdate = useMemo(
    () =>
      chooseNewestAvailableUpdate(
        [firebaseAvailableUpdate, notifAvailableUpdate, githubAvailableUpdate, webSwAvailableUpdate],
        currentVersionName,
        currentVersionCode
      ),
    [
      currentVersionCode,
      currentVersionName,
      firebaseAvailableUpdate,
      githubAvailableUpdate,
      notifAvailableUpdate,
      webSwAvailableUpdate,
    ]
  );

  const availableUpdate = bestCandidateUpdate ?? deepLinkUpdateFallback;

  const releaseConfigKey = useMemo(
    () =>
      `${effectiveGithubRepo}|${releaseConfig?.updatedAt?.seconds ?? 0}|${releaseConfig?.latestVersionCode ?? 0}|${updateNotifications[0]?.id ?? ''}`,
    [
      effectiveGithubRepo,
      releaseConfig?.latestVersionCode,
      releaseConfig?.updatedAt?.seconds,
      updateNotifications,
    ]
  );

  const firebaseAvailableUpdateRef = useRef<GitHubReleaseInfo | null>(firebaseAvailableUpdate);
  const notifAvailableUpdateRef = useRef<GitHubReleaseInfo | null>(notifAvailableUpdate);
  const webSwAvailableUpdateRef = useRef<GitHubReleaseInfo | null>(webSwAvailableUpdate);
  const deepLinkUpdateFallbackRef = useRef<GitHubReleaseInfo | null>(deepLinkUpdateFallback);
  const dismissedOptionalVersionKeyRef = useRef<string>(dismissedOptionalVersionKey);
  const releaseConfigKeyRef = useRef<string>(releaseConfigKey);
  const autoShownVersionKeyRef = useRef<string>('');
  const authInitializedRef = useRef<boolean>(authInitialized);

  useEffect(() => {
    firebaseAvailableUpdateRef.current = firebaseAvailableUpdate;
  }, [firebaseAvailableUpdate]);

  useEffect(() => {
    notifAvailableUpdateRef.current = notifAvailableUpdate;
  }, [notifAvailableUpdate]);

  useEffect(() => {
    webSwAvailableUpdateRef.current = webSwAvailableUpdate;
  }, [webSwAvailableUpdate]);

  useEffect(() => {
    deepLinkUpdateFallbackRef.current = deepLinkUpdateFallback;
  }, [deepLinkUpdateFallback]);

  useEffect(() => {
    dismissedOptionalVersionKeyRef.current = dismissedOptionalVersionKey;
  }, [dismissedOptionalVersionKey]);

  useEffect(() => {
    releaseConfigKeyRef.current = releaseConfigKey;
  }, [releaseConfigKey]);

  useEffect(() => {
    authInitializedRef.current = authInitialized;
  }, [authInitialized]);

  const checkForUpdates = useCallback(
    async (manual = false, force = false, repoOverride?: string) => {
      if (checkInFlightRef.current) return;

      const repoToCheck = sanitizeOwnerRepo(repoOverride ?? '') || effectiveGithubRepo;
      const now = Date.now();
      const currentConfigKey = releaseConfigKeyRef.current;
      const configChanged = lastCheckedConfigKeyRef.current !== currentConfigKey;

      if (!manual && !force && !configChanged && now - lastUpdateCheckAtRef.current < 120_000) {
        return;
      }

      lastCheckedConfigKeyRef.current = currentConfigKey;
      lastUpdateCheckAtRef.current = now;
      checkInFlightRef.current = true;
      setIsCheckingUpdate(true);

      try {
        const timeoutErrPromise = new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error('Update check timed out.')), 11_000);
        });

        const [ghResult, swResult] = await Promise.race([
          Promise.all([
            repoToCheck
              ? fetchLatestRelease(repoToCheck, currentVersionName, currentVersionCode).catch((err) => {
                  if (manual) throw err;
                  return null;
                })
              : Promise.resolve(null),
            checkWebSwForUpdateNow(currentVersionName, currentVersionCode).catch(() => null),
          ]),
          timeoutErrPromise,
        ]);

        const nextGithub =
          ghResult && ghResult.isUpdateAvailable ? { ...ghResult, source: 'github' as const } : null;
        setGithubAvailableUpdate(nextGithub);
        if (swResult) {
          setWebSwAvailableUpdate(swResult);
        }

        const winner = chooseNewestAvailableUpdate(
          [
            firebaseAvailableUpdateRef.current,
            notifAvailableUpdateRef.current,
            nextGithub,
            swResult ?? webSwAvailableUpdateRef.current,
          ],
          currentVersionName,
          currentVersionCode
        );

        if (winner) {
          setDeepLinkUpdateFallback(null);
          const versionKey = `${winner.versionName}_${winner.versionCode ?? 0}`;
          const isDismissedOptional =
            !winner.isMandatory && dismissedOptionalVersionKeyRef.current === versionKey;
          if (
            manual ||
            (authInitializedRef.current &&
              (winner.isMandatory ||
                (!isDismissedOptional &&
                  routeRef.current.name !== 'quiz' &&
                  autoShownVersionKeyRef.current !== versionKey)))
          ) {
            autoShownVersionKeyRef.current = versionKey;
            setIsUpdateModalOpen(true);
          }
        } else {
          // Preserve a valid push-notification update payload if user tapped one and API returned nothing newer
          const activeDeepLink = deepLinkUpdateFallbackRef.current;
          const keepDeepLink = Boolean(
            activeDeepLink &&
              activeDeepLink.apkDownloadUrl?.startsWith('https://') &&
              isReleaseVersionNewer(
                activeDeepLink.versionName,
                activeDeepLink.versionCode,
                currentVersionName,
                currentVersionCode
              )
          );
          if (!keepDeepLink) {
            setDeepLinkUpdateFallback(null);
            setIsUpdateModalOpen(false);
          }
          if (manual && !keepDeepLink) {
            setBanner({
              isError: false,
              message: `${t.appUpdateUpToDateMsg} (v${currentVersionName})`,
            });
          }
        }
      } catch (err) {
        if (manual) {
          setBanner({
            isError: true,
            message: err instanceof Error ? err.message : 'Update check failed.',
          });
        }
      } finally {
        checkInFlightRef.current = false;
        setIsCheckingUpdate(false);
      }
    },
    [
      currentVersionCode,
      currentVersionName,
      effectiveGithubRepo,
      t.appUpdateUpToDateMsg,
    ]
  );

  // Auto-present update modal cleanly once per version after app initialization, or clear stale dialogs
  useEffect(() => {
    if (!availableUpdate) {
      setIsUpdateModalOpen(false);
      return;
    }
    if (!authInitialized) return;
    const key = `${availableUpdate.versionName}_${availableUpdate.versionCode ?? 0}`;
    if (availableUpdate.isMandatory) {
      autoShownVersionKeyRef.current = key;
      setIsUpdateModalOpen(true);
    } else if (
      dismissedOptionalVersionKey !== key &&
      autoShownVersionKeyRef.current !== key &&
      route.name !== 'quiz'
    ) {
      autoShownVersionKeyRef.current = key;
      setIsUpdateModalOpen(true);
    }
  }, [authInitialized, availableUpdate, dismissedOptionalVersionKey, route.name]);

  // Re-check once when Firestore release config or update notifications change after startup
  useEffect(() => {
    if (lastCheckedConfigKeyRef.current && lastCheckedConfigKeyRef.current !== releaseConfigKey) {
      void checkForUpdates(false, false);
    }
  }, [checkForUpdates, releaseConfigKey]);

  // Automatic update check on startup, foreground resume, and 15-minute intervals
  useEffect(() => {
    void checkForUpdates(false, true);

    const onResumeCheck = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdates(false, false);
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkForUpdates(false, true);
      }
    }, 15 * 60 * 1000);

    document.addEventListener('visibilitychange', onResumeCheck);
    window.addEventListener('focus', onResumeCheck);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onResumeCheck);
      window.removeEventListener('focus', onResumeCheck);
    };
  }, [checkForUpdates]);

  const handleSaveGithubRepo = useCallback(
    async (repo: string) => {
      const cleanRepo = sanitizeOwnerRepo(repo);
      saveGithubOwnerRepoPreference(cleanRepo);
      setIsBusy(true);
      try {
        await saveReleaseConfig(cleanRepo, releaseConfig?.releaseNotes ?? '');
        if (cleanRepo) {
          void checkForUpdates(true, true, cleanRepo);
        }
      } catch (err) {
        setBanner({
          isError: true,
          message: formatAppError(err, 'Save failed'),
        });
        throw err;
      } finally {
        setIsBusy(false);
      }
    },
    [checkForUpdates, formatAppError, releaseConfig?.releaseNotes]
  );

  const persistUserMeta = useCallback((name: string, mobile: string) => {
    const cleanMobile = normalizeIndianMobileInput(mobile);
    const next = { name: name.trim().slice(0, 60), mobile: cleanMobile };
    setSavedUserMeta(next);
    if (cleanMobile) {
      setNativeActiveStudentMobile(cleanMobile);
    }
    try {
      localStorage.setItem(LOCAL_USER_META_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    if (cleanMobile) {
      setLocalUnlockedSubjects((prev) =>
        Array.from(new Set([...prev, ...loadSavedUnlockedSubjects(cleanMobile)]))
      );
      setLocalFreeMockUsedSubjects((prev) =>
        Array.from(new Set([...prev, ...loadSavedFreeMockUsedSubjects(cleanMobile)]))
      );
      setMyPaymentIds((prev) =>
        Array.from(new Set([...prev, ...loadMyPaymentRequestIds(cleanMobile)])).slice(0, 25)
      );
    }
  }, []);

  const hydrateLinkedStudentAccount = useCallback(
    async (profile: UserProfile, showReturningToast = false, navigateToQuiz = true) => {
      const cleanMobile = normalizeIndianMobile10(profile.mobileNumber);
      if (!isValidIndianMobile10(cleanMobile)) return;
      const effectiveName = (profile.name || authUser?.displayName || 'Student')
        .trim()
        .slice(0, 60);

      persistUserMeta(effectiveName, cleanMobile);

      // Admin's reserved mobile skips mob_9099592283 lookup; regular students hydrate students/mob_<10digits>
      if (cleanMobile === ADMIN_PHONE_TEN_DIGITS) {
        if (navigateToQuiz) setRoute({ name: 'public', tab: 'quiz' });
        return;
      }

      const studentProfile = await loginStudentByMobile({
        mobileNumber: cleanMobile,
        fullName: effectiveName,
        email: profile.email || authUser?.email || '',
      });

      const resolvedName = (studentProfile.fullName || effectiveName).trim().slice(0, 60);
      setStudent(studentProfile);
      persistUserMeta(resolvedName, cleanMobile);

      const restoredSubjects = new Set<string>(studentProfile.unlockedSubjects ?? []);
      if (studentProfile.hasQuizAccess) {
        restoredSubjects.add('all');
        ALL_SUBJECT_IDS.forEach((s) => restoredSubjects.add(s));
      }
      if (restoredSubjects.size > 0) {
        const arr = Array.from(restoredSubjects);
        setLocalUnlockedSubjects(arr);
        try {
          localStorage.setItem(`${LOCAL_UNLOCKS_KEY}_${cleanMobile}`, JSON.stringify(arr));
        } catch {
          // Ignore
        }
      }

      const restoredFreeMock = Array.from(
        new Set([
          ...loadSavedFreeMockUsedSubjects(cleanMobile),
          ...(studentProfile.freeMockUsedSubjects ?? []).filter((s) =>
            ALL_FREE_MOCK_SUBJECT_IDS.includes(s as QuizSubjectId)
          ),
        ])
      );
      setLocalFreeMockUsedSubjects(restoredFreeMock);
      if (restoredFreeMock.length > 0) {
        try {
          localStorage.setItem(
            `${LOCAL_FREE_MOCK_KEY}_${cleanMobile}`,
            JSON.stringify(restoredFreeMock)
          );
        } catch {
          // Ignore
        }
      }

      if (studentProfile.paymentRequestIds && studentProfile.paymentRequestIds.length > 0) {
        let latestIds = loadMyPaymentRequestIds(cleanMobile);
        studentProfile.paymentRequestIds.forEach((pid) => {
          if (/^pay_[a-f0-9]{32}$/.test(pid)) {
            latestIds = saveMyPaymentRequestId(pid, cleanMobile);
          }
        });
        setMyPaymentIds(latestIds);
      }

      if (navigateToQuiz) {
        setRoute({ name: 'public', tab: 'quiz' });
      }
      if (showReturningToast && studentProfile.isReturningUser) {
        setBanner({
          isError: false,
          message: `${resolvedName} — ${t.returningWelcomeMsg}`,
        });
      }
    },
    [authUser?.displayName, authUser?.email, persistUserMeta, t.returningWelcomeMsg]
  );

  const fetchedProfileUidRef = useRef<string>('');

  // Auto-restore Admin status FIRST, then /users/{uid} student profile whenever a verified Google Auth session is present
  useEffect(() => {
    if (!authUser?.uid) {
      fetchedProfileUidRef.current = '';
      setUserProfile(null);
      setIsUserProfileLoading(false);
      return;
    }
    if (fetchedProfileUidRef.current === authUser.uid) {
      return;
    }
    fetchedProfileUidRef.current = authUser.uid;
    let cancelled = false;
    setIsUserProfileLoading(true);

    void (async () => {
      const isVerifiedAdmin = await checkCurrentUserIsAdmin(authUser).catch(() => false);
      if (cancelled) return;

      if (isVerifiedAdmin) {
        if (authUser.email) registerVerifiedAdminEmail(authUser.email);
        setVerifiedAdminUid(authUser.uid);

        if (isAdminOnlyAccountEmail(authUser.email ?? '')) {
          clearLocalStudentSession();
          setUserProfile(null);
          setIsUserProfileLoading(false);
          saveAdminSessionPref(true);
          setRoute({ name: 'public', tab: 'admin' });
          return;
        }

        const preferAdminPanel = isAdminSessionPrefActive();
        if (preferAdminPanel) {
          setRoute({ name: 'public', tab: 'admin' });
        }

        try {
          const profile = await fetchCurrentUserProfile();
          if (cancelled) return;
          setUserProfile(profile);
          setIsUserProfileLoading(false);
          if (profile && isValidIndianMobile10(normalizeIndianMobile10(profile.mobileNumber))) {
            void hydrateLinkedStudentAccount(profile, false, !preferAdminPanel).catch(() => {});
          } else {
            clearLocalStudentSession();
            setRoute({ name: 'public', tab: 'admin' });
          }
        } catch {
          if (cancelled) return;
          setIsUserProfileLoading(false);
          setRoute({ name: 'public', tab: 'admin' });
        }
        return;
      }

      // Regular student flow
      try {
        const profile = await fetchCurrentUserProfile();
        if (cancelled) return;
        setUserProfile(profile);
        setIsUserProfileLoading(false);
        if (profile && isValidIndianMobile10(normalizeIndianMobile10(profile.mobileNumber))) {
          void hydrateLinkedStudentAccount(profile, false, true).catch(() => {});
        } else {
          // If student ID was deleted by Admin from Firestore, clear stale local cache on this device
          clearLocalStudentSession();
        }
      } catch {
        if (cancelled) return;
        setUserProfile({
          uid: authUser.uid,
          name: authUser.displayName || authUser.email?.split('@')[0] || 'Student',
          email: authUser.email || '',
          photoURL: authUser.photoUrl || '',
          mobileNumber: '',
          mobileVerified: false,
          createdAt: null,
          lastLoginAt: null,
        });
        setIsUserProfileLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authUser, clearLocalStudentSession, hydrateLinkedStudentAccount]);

  const handleGoogleUserSignIn = async () => {
    const res = await signInUserWithGoogle();
    fetchedProfileUidRef.current = res.user.uid;
    setAuthUser(res.user);

    const isVerifiedAdmin = await checkCurrentUserIsAdmin(res.user).catch(() => false);
    if (isVerifiedAdmin) {
      if (res.user.email) registerVerifiedAdminEmail(res.user.email);
      setVerifiedAdminUid(res.user.uid);
      if (
        isAdminOnlyAccountEmail(res.user.email ?? '') ||
        !isValidIndianMobile10(normalizeIndianMobile10(res.profile.mobileNumber))
      ) {
        clearLocalStudentSession();
        setUserProfile(null);
        saveAdminSessionPref(true);
        setRoute({ name: 'public', tab: 'admin' });
        return;
      }
    }

    setUserProfile(res.profile);
    if (isValidIndianMobile10(normalizeIndianMobile10(res.profile.mobileNumber))) {
      await hydrateLinkedStudentAccount(res.profile, true, true);
    }
  };

  const handleLinkMobileSubmit = async (params: { mobileNumber: string; displayName: string }) => {
    const updatedProfile = await linkMobileNumberToUserProfile({
      mobileNumber: params.mobileNumber,
      displayName: params.displayName,
    });
    setUserProfile(updatedProfile);
    await hydrateLinkedStudentAccount(updatedProfile, true, true);
  };

  const latestStudentForStreakRef = useRef<StudentProfile | null>(student);
  latestStudentForStreakRef.current = student;
  const latestLocalStreakRef = useRef<StreakData | null>(localStreakState);
  latestLocalStreakRef.current = localStreakState;

  useEffect(() => {
    if (!studentDocId) {
      setLocalStreakState(null);
      return;
    }
    setLocalStreakState(loadLocalStreakData(studentDocId));
  }, [studentDocId]);

  const mergedStreakData = useMemo(
    () => mergeStreakData(student, localStreakState),
    [student, localStreakState]
  );

  const streakSnapshot = useMemo(
    () => computeEffectiveStreakSnapshot(mergedStreakData),
    [mergedStreakData]
  );

  const flushPendingStreakToCloud = useCallback(() => {
    if (streakSyncTimerRef.current !== null) {
      window.clearTimeout(streakSyncTimerRef.current);
      streakSyncTimerRef.current = null;
    }
    const pending = pendingStreakSyncRef.current;
    if (!pending) return;
    pendingStreakSyncRef.current = null;
    void updateStudentStreak({
      studentId: pending.studentId,
      dailyStreak: pending.data.dailyStreak,
      longestStreak: pending.data.longestStreak,
      lastStreakDate: pending.data.lastStreakDate,
      todayQuizDate: pending.data.todayQuizDate,
      todayQuestionsCount: pending.data.todayQuestionsCount,
      streakHistoryDates: pending.data.streakHistoryDates,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      flushPendingStreakToCloud();
    };
  }, [flushPendingStreakToCloud]);

  const handleQuestionsPracticed = useCallback(
    (deltaCount: number) => {
      const safeDelta = Math.max(0, Math.round(deltaCount));
      if (safeDelta <= 0) return;
      const targetStudentId = studentDocId || (authUser?.uid ?? '');
      const currentMerged = mergeStreakData(
        latestStudentForStreakRef.current,
        latestLocalStreakRef.current
      );
      const { nextState, justCompletedToday } = applyQuizQuestionsToStreak(
        currentMerged,
        safeDelta
      );
      latestLocalStreakRef.current = nextState;
      setLocalStreakState(nextState);
      if (targetStudentId) {
        saveLocalStreakData(targetStudentId, nextState);
      }
      setStudent((prev) =>
        prev
          ? {
              ...prev,
              dailyStreak: nextState.dailyStreak,
              longestStreak: nextState.longestStreak,
              lastStreakDate: nextState.lastStreakDate,
              todayQuizDate: nextState.todayQuizDate,
              todayQuestionsCount: nextState.todayQuestionsCount,
              streakHistoryDates: nextState.streakHistoryDates,
            }
          : prev
      );

      if (targetStudentId) {
        pendingStreakSyncRef.current = { studentId: targetStudentId, data: nextState };
        if (justCompletedToday) {
          flushPendingStreakToCloud();
        } else {
          if (streakSyncTimerRef.current !== null) {
            window.clearTimeout(streakSyncTimerRef.current);
          }
          streakSyncTimerRef.current = window.setTimeout(() => {
            flushPendingStreakToCloud();
          }, 4000);
        }
      }

      if (justCompletedToday) {
        setBanner({
          isError: false,
          message:
            lang === 'en'
              ? `Daily Streak Complete! ${nextState.dailyStreak} day${nextState.dailyStreak === 1 ? '' : 's'} in a row (20+ questions today).`
              : `આજની 20 પ્રશ્નોની સ્ટ્રીક પૂર્ણ! સતત ${nextState.dailyStreak} દિવસની સ્ટ્રીક ચાલુ છે.`,
        });
      }
    },
    [authUser?.uid, flushPendingStreakToCloud, lang, studentDocId]
  );

  const handleUpdateDisplayName = useCallback(
    async (newName: string) => {
      const trimmed = newName.trim().slice(0, 80);
      if (trimmed.length < 2) {
        throw new Error(
          lang === 'en'
            ? 'Please enter at least 2 characters for your name.'
            : 'કૃપા કરીને ઓછામાં ઓછા 2 અક્ષરનું નામ લખો.'
        );
      }
      await updateStudentDisplayName({
        studentId: studentDocId,
        uid: authUser?.uid ?? userProfile?.uid ?? '',
        newName: trimmed,
      });
      setStudent((prev) => (prev ? { ...prev, fullName: trimmed } : prev));
      setUserProfile((prev) => (prev ? { ...prev, name: trimmed } : prev));
      persistUserMeta(trimmed, linkedMobile10 || savedUserMeta.mobile);
      setBanner({
        isError: false,
        message:
          lang === 'en'
            ? `Name updated to "${trimmed}".`
            : `તમારું નામ "${trimmed}" તરીકે અપડેટ થઈ ગયું છે.`,
      });
    },
    [
      authUser?.uid,
      lang,
      linkedMobile10,
      persistUserMeta,
      savedUserMeta.mobile,
      studentDocId,
      userProfile?.uid,
    ]
  );

  const handleStudentLogout = async () => {
    flushPendingStreakToCloud();
    setShowStreakModal(false);
    setRoute({ name: 'public', tab: 'quiz' });
    try {
      await signOutUserSession();
    } catch {
      // Ignore secondary sign-out errors
    }
    setAuthUser(null);
    setVerifiedAdminUid('');
    saveAdminSessionPref(false);
    setUserProfile(null);
    setLocalStreakState(null);
    setHomeFolder('root');
    setLocalPaperDemoUsed([]);
    clearLocalStudentSession();
    setBanner({
      isError: false,
      message:
        lang === 'en'
          ? 'Signed out successfully.'
          : 'તમે સફળતાપૂર્વક લોગ આઉટ થઈ ગયા છો.',
    });
  };

  const persistUnlockedSubject = (
    subjectId: string,
    mobile = savedUserMeta.mobile,
    seedExisting: string[] = []
  ) => {
    const cleanMob = mobile.replace(/\D/g, '').slice(-10);
    const scopedKey = cleanMob ? `${LOCAL_UNLOCKS_KEY}_${cleanMob}` : LOCAL_UNLOCKS_KEY;
    setLocalUnlockedSubjects((prev) => {
      const next = new Set([...prev, ...seedExisting]);
      if (subjectId === 'all') {
        next.add('all');
        ALL_SUBJECT_IDS.forEach((s) => next.add(s));
      } else {
        next.add(subjectId);
        if (CORE_STD10_BUNDLE_SUBJECT_IDS.every((s) => next.has(s))) {
          next.add('all');
          ALL_SUBJECT_IDS.forEach((s) => next.add(s));
        }
      }
      const arr = Array.from(next);
      try {
        localStorage.setItem(scopedKey, JSON.stringify(arr));
      } catch {
        // Ignore
      }
      return arr;
    });
  };

  const handleConsumeFreeMockTest = useCallback(
    (subjectId: QuizSubjectId) => {
      const cleanMob = savedUserMeta.mobile.replace(/\D/g, '').slice(-10);
      setLocalFreeMockUsedSubjects((prev) => {
        const next = Array.from(new Set([...prev, subjectId]));
        if (cleanMob) {
          try {
            localStorage.setItem(`${LOCAL_FREE_MOCK_KEY}_${cleanMob}`, JSON.stringify(next));
          } catch {
            // Ignore
          }
        }
        return next;
      });
      setStudent((prev) =>
        prev
          ? {
              ...prev,
              freeMockUsedSubjects: Array.from(
                new Set([...(prev.freeMockUsedSubjects ?? []), subjectId])
              ),
            }
          : prev
      );
      if (studentDocId) {
        void markFreeMockTestUsed(studentDocId, subjectId).catch(() => {});
      }
    },
    [savedUserMeta.mobile, studentDocId]
  );

  const startSubjectMockTest = useCallback((subject: QuizSubject) => {
    const mockCh = buildBoardExamMockTestChapter(subject);
    setActiveMockChapter(mockCh);
    setRoute({ name: 'quiz', subjectId: subject.id, chapterId: mockCh.id });
  }, []);

  const handlePublicPushDeepLink = useCallback(
    (payload: AdminDeepLinkPayload) => {
      const target = payload.targetRoute;
      if (target === 'app_update') {
        handleIncomingAppUpdateDeepLink(payload);
        if (availableUpdate?.isUpdateAvailable) {
          setIsUpdateModalOpen(true);
        } else {
          void checkForUpdates(true);
        }
        return;
      }

      if (
        target === 'subject_maths' ||
        target === 'subject_science' ||
        target === 'subject_social_science' ||
        target === 'subject_english' ||
        target === 'subject_gujarati' ||
        target === 'subject_hindi' ||
        target === 'subject_sanskrit'
      ) {
        const subjectId: SubjectId =
          target === 'subject_maths'
            ? 'maths'
            : target === 'subject_science'
              ? 'science'
              : target === 'subject_english'
                ? 'english'
                : target === 'subject_gujarati'
                  ? 'gujarati'
                  : target === 'subject_hindi'
                    ? 'hindi'
                    : target === 'subject_sanskrit'
                      ? 'sanskrit'
                      : 'social_science';
        if (isStudentLoggedIn) {
          setRoute({ name: 'subject', subjectId });
        } else {
          setRoute({ name: 'public', tab: 'quiz' });
        }
        if (payload.broadcastTitle || payload.broadcastBody) {
          setBanner({
            isError: false,
            message: [payload.broadcastTitle, payload.broadcastBody].filter(Boolean).join('\n'),
          });
        }
        return;
      }

      if (target === 'mock_test') {
        if (isStudentLoggedIn) {
          const cached = loadedSubjects.maths ?? getCachedSubject('maths');
          if (cached) {
            startSubjectMockTest(cached);
          } else {
            setRoute({ name: 'subject', subjectId: 'maths' });
            void loadSubjectWithChapters('maths')
              .then((sub) => {
                if (sub) {
                  setLoadedSubjects((prev) => ({ ...prev, maths: sub }));
                  startSubjectMockTest(sub);
                }
              })
              .catch(() => {});
          }
        } else {
          setRoute({ name: 'public', tab: 'quiz' });
        }
        if (payload.broadcastTitle || payload.broadcastBody) {
          setBanner({
            isError: false,
            message: [payload.broadcastTitle, payload.broadcastBody].filter(Boolean).join('\n'),
          });
        }
        return;
      }

      // Default 'home' push broadcast click -> open Home + announcement banner
      setRoute({ name: 'public', tab: 'quiz' });
      if (payload.broadcastTitle || payload.broadcastBody) {
        setBanner({
          isError: false,
          message: [payload.broadcastTitle, payload.broadcastBody].filter(Boolean).join('\n'),
        });
      }
    },
    [
      availableUpdate?.isUpdateAvailable,
      checkForUpdates,
      handleIncomingAppUpdateDeepLink,
      isStudentLoggedIn,
      loadedSubjects.maths,
      startSubjectMockTest,
    ]
  );

  useEffect(() => {
    handlePublicPushDeepLinkRef.current = handlePublicPushDeepLink;
  }, [handlePublicPushDeepLink]);

  const handleRequestNotificationsWithFeedback = useCallback(async () => {
    const status = await requestAppNotificationPermission();
    setNotificationPermissionStatus(status);
    if (status === 'granted') {
      setDismissedNotifPrompt(true);
      setBanner({
        isError: false,
        message: 'Real-Time Push Notifications ચાલુ થઈ ગઈ છે! એપ બંધ હશે ત્યારે પણ સૂચના મળશે.',
      });
    } else if (status === 'denied') {
      setBanner({
        isError: true,
        message: hasNativeFirebaseBridge()
          ? 'Notification Permission બંધ છે. કૃપા કરીને Settings માંથી Notifications ચાલુ કરો.'
          : 'બ્રાઉઝરમાં Notification Permission બંધ છે. બ્રાઉઝર Settings માંથી Allow કરો.',
      });
    }
  }, []);

  const handleSendPushBroadcast = useCallback(async (input: SendPushBroadcastInput) => {
    await sendPushBroadcastNotification(input);
    setBanner({
      isError: false,
      message: `Push Notification સફળતાપૂર્વક મોકલાઈ ગઈ છે: "${input.title}"`,
    });
  }, []);

  const handleDeletePushBroadcast = useCallback(
    async (broadcastId: string) => {
      try {
        await deletePushBroadcastNotification(broadcastId);
        setBanner({
          isError: false,
          message: 'Push Notification ઇતિહાસમાંથી દૂર કરી દેવાઈ છે.',
        });
      } catch (err) {
        setBanner({ isError: true, message: formatAppError(err, 'Delete failed') });
      }
    },
    [formatAppError]
  );

  const handleSubmitPayment = async (params: {
    studentName: string;
    mobileNumber: string;
    amountRupees: number;
    upiTransactionRef?: string;
    imageBlob: Blob;
    fallbackBase64: string;
    subjectId: string;
    academicYear?: string;
  }): Promise<string | undefined> => {
    setIsBusy(true);
    setBanner(null);
    persistUserMeta(params.studentName, params.mobileNumber);
    try {
      const reqId = await submitPaymentRequest(params);
      setMyPaymentIds(saveMyPaymentRequestId(reqId, params.mobileNumber));
      setBanner({ isError: false, message: t.requestSentTitle });
      return reqId;
    } finally {
      setIsBusy(false);
    }
  };

  const handleRedeemCode = async (params: {
    code: string;
    name: string;
    mobile: string;
    expectedSubjectId?: string;
    academicYear?: string;
  }): Promise<{ code: string; subjectId: string; academicYear?: string } | undefined> => {
    setIsBusy(true);
    setBanner(null);
    persistUserMeta(params.name, params.mobile);
    try {
      const res = await redeemAccessCodePublic({
        rawCode: params.code,
        userName: params.name,
        mobileNumber: params.mobile,
        expectedSubjectId: params.expectedSubjectId,
        academicYear: params.academicYear,
      });
      const currentYear = getCurrentAcademicYear();
      const redeemedYear = normalizeAcademicYear(res.academicYear ?? params.academicYear);
      const isUpcoming = redeemedYear !== currentYear;
      const bounds = getAcademicYearBounds(redeemedYear);
      let bonusTriggered = Boolean(res.bonusUnlockedStd10);

      if (isPaperCodeScope(res.subjectId)) {
        const unlockKey = paperCodeScopeToUnlockKey(res.subjectId);
        setStudent((prev) => {
          if (!prev) return prev;
          let nextPaperSubs = seedLegacyPaperSubscriptions(prev);
          if (unlockKey === 'all') {
            nextPaperSubs = addSubscriptionYear(nextPaperSubs, 'all', redeemedYear);
            ALL_PAPER_UNLOCK_KEYS.forEach((k) => {
              nextPaperSubs = addSubscriptionYear(nextPaperSubs, k, redeemedYear);
            });
          } else if (unlockKey === 'std10_all') {
            STD10_PAPER_UNLOCK_KEYS.forEach((k) => {
              nextPaperSubs = addSubscriptionYear(nextPaperSubs, k, redeemedYear);
            });
            if (ALL_PAPER_UNLOCK_KEYS.every((k) => (nextPaperSubs[k] ?? []).includes(redeemedYear))) {
              nextPaperSubs = addSubscriptionYear(nextPaperSubs, 'all', redeemedYear);
            }
          } else {
            nextPaperSubs = addSubscriptionYear(nextPaperSubs, unlockKey, redeemedYear);
            const hasCoreForYear = CORE_STD10_BUNDLE_SUBJECT_IDS.every((k) =>
              (nextPaperSubs[k] ?? []).includes(redeemedYear)
            );
            if (hasCoreForYear) {
              STD10_PAPER_UNLOCK_KEYS.forEach((k) => {
                nextPaperSubs = addSubscriptionYear(nextPaperSubs, k, redeemedYear);
              });
            }
            if (ALL_PAPER_UNLOCK_KEYS.every((k) => (nextPaperSubs[k] ?? []).includes(redeemedYear))) {
              nextPaperSubs = addSubscriptionYear(nextPaperSubs, 'all', redeemedYear);
            }
          }
          const base = Array.isArray(prev.unlockedPaperSubjects)
            ? prev.unlockedPaperSubjects
            : prev.paperGeneratorAccess
              ? ['all', ...ALL_PAPER_UNLOCK_KEYS]
              : [];
          const nextSet = new Set(base);
          if (!isUpcoming) {
            if (unlockKey === 'all') {
              nextSet.add('all');
              ALL_PAPER_UNLOCK_KEYS.forEach((k) => nextSet.add(k));
            } else if (unlockKey === 'std10_all') {
              STD10_PAPER_UNLOCK_KEYS.forEach((k) => nextSet.add(k));
              if (ALL_PAPER_UNLOCK_KEYS.every((k) => nextSet.has(k))) {
                nextSet.add('all');
              }
            } else {
              nextSet.add(unlockKey);
              if (CORE_STD10_BUNDLE_SUBJECT_IDS.every((k) => nextSet.has(k))) {
                STD10_PAPER_UNLOCK_KEYS.forEach((k) => nextSet.add(k));
              }
              if (ALL_PAPER_UNLOCK_KEYS.every((k) => nextSet.has(k))) {
                nextSet.add('all');
              }
            }
          }
          return {
            ...prev,
            paperGeneratorAccess: prev.paperGeneratorAccess || !isUpcoming,
            unlockedPaperSubjects: Array.from(nextSet),
            paperSubscriptions: nextPaperSubs,
            redeemedCode: res.code,
          };
        });
      } else {
        if (!isUpcoming) {
          const existingStudentUnlocks = student
            ? getActiveQuizSubjectsForCurrentYear(student)
            : [];
          persistUnlockedSubject(res.subjectId, params.mobile, existingStudentUnlocks);
        }
        setStudent((prev) => {
          if (!prev) return prev;
          let nextQuizSubs = seedLegacyQuizSubscriptions(prev);
          const hadAllForYear =
            (nextQuizSubs.all ?? []).includes(redeemedYear) ||
            ALL_SUBJECT_IDS.every((s) => (nextQuizSubs[s] ?? []).includes(redeemedYear));
          if (res.subjectId === 'all') {
            nextQuizSubs = addSubscriptionYear(nextQuizSubs, 'all', redeemedYear);
            ALL_SUBJECT_IDS.forEach((s) => {
              nextQuizSubs = addSubscriptionYear(nextQuizSubs, s, redeemedYear);
            });
          } else {
            nextQuizSubs = addSubscriptionYear(nextQuizSubs, res.subjectId, redeemedYear);
            const hasCoreForYear = CORE_STD10_BUNDLE_SUBJECT_IDS.every((s) =>
              (nextQuizSubs[s] ?? []).includes(redeemedYear)
            );
            if (hasCoreForYear) {
              nextQuizSubs = addSubscriptionYear(nextQuizSubs, 'all', redeemedYear);
              ALL_SUBJECT_IDS.forEach((s) => {
                nextQuizSubs = addSubscriptionYear(nextQuizSubs, s, redeemedYear);
              });
              if (!hadAllForYear) {
                bonusTriggered = true;
              }
            }
          }
          const nextSet = new Set<string>(prev.unlockedSubjects ?? []);
          if (!isUpcoming) {
            if (res.subjectId === 'all') {
              nextSet.add('all');
              ALL_SUBJECT_IDS.forEach((s) => nextSet.add(s));
            } else {
              nextSet.add(res.subjectId);
              if (CORE_STD10_BUNDLE_SUBJECT_IDS.every((s) => nextSet.has(s))) {
                nextSet.add('all');
                ALL_SUBJECT_IDS.forEach((s) => nextSet.add(s));
              }
            }
          }
          const hasFull =
            nextSet.has('all') || ALL_SUBJECT_IDS.every((s) => nextSet.has(s));
          return {
            ...prev,
            hasQuizAccess: prev.hasQuizAccess || (!isUpcoming && hasFull),
            unlockedSubjects: Array.from(nextSet).slice(0, 12),
            quizSubscriptions: nextQuizSubs,
            redeemedCode: res.code,
          };
        });
      }
      setBanner({
        isError: false,
        message: isUpcoming
          ? lang === 'en'
            ? `Session ${redeemedYear} booked! Starts ${bounds.startLabelEn}, valid till ${bounds.endLabelEn}. (${res.code})`
            : `સત્ર ${redeemedYear} સબ્સ્ક્રિપ્શન સફળ! ${bounds.startLabelGu} થી શરૂ થશે અને ${bounds.endLabelGu} સુધી માન્ય રહેશે. (${res.code})`
          : bonusTriggered
            ? `ગણિત, વિજ્ઞાન અને સામાજિક વિજ્ઞાન અનલૉક થવાથી ધોરણ 10 ના બાકીના બધા વિષયો પણ ${bounds.endLabelGu} સુધી અનલૉક થઈ ગયા છે! (${res.code})`
            : lang === 'en'
              ? `${t.codeSuccessTitle} • Valid till ${bounds.endLabelEn} (${res.code})`
              : `${t.codeSuccessTitle} • ${bounds.endLabelGu} સુધી માન્ય (${res.code})`,
      });
      return res;
    } finally {
      setIsBusy(false);
    }
  };

  useEffect(() => {
    const mob = linkedMobile10 || savedUserMeta.mobile;
    const uid = authUser?.uid || '';
    setLocalPaperDemoUsed(loadSavedPaperDemoUsed(mob, uid));
  }, [authUser?.uid, linkedMobile10, savedUserMeta.mobile]);

  const effectiveStudentForPaper = useMemo<StudentProfile | null>(() => {
    const mergedDemos = Array.from(
      new Set([...(student?.paperDemoUsed ?? []), ...localPaperDemoUsed])
    );
    if (student) {
      if (mergedDemos.length === (student.paperDemoUsed?.length ?? 0)) {
        return student;
      }
      return {
        ...student,
        paperDemoUsed: mergedDemos,
      };
    }
    if (mergedDemos.length === 0) return null;
    return {
      id: '',
      userId: authUser?.uid ?? '',
      fullName: effectiveStudentName,
      mobileNumber: linkedMobile10 || savedUserMeta.mobile,
      email: authUser?.email ?? '',
      standard: 'Std 10',
      paymentStatus: 'none',
      hasQuizAccess: false,
      unlockedSubjects: [],
      paperGeneratorAccess: false,
      unlockedPaperSubjects: [],
      paperDemoUsed: mergedDemos,
      redeemedCode: '',
      totalQuizzesTaken: 0,
      bestScorePercent: 0,
      createdAt: null,
      updatedAt: null,
    };
  }, [
    authUser?.email,
    authUser?.uid,
    effectiveStudentName,
    linkedMobile10,
    localPaperDemoUsed,
    savedUserMeta.mobile,
    student,
  ]);

  const handleConsumePaperDemo = useCallback(
    (paperSubjectId: string) => {
      const cleanId = paperSubjectId.trim().toLowerCase();
      if (!cleanId) return;
      const mob = linkedMobile10 || savedUserMeta.mobile;
      const uid = authUser?.uid || '';
      const updatedLocal = savePaperDemoUsedLocal(cleanId, mob, uid);
      setLocalPaperDemoUsed(updatedLocal);
      setStudent((prev) => {
        if (!prev) return prev;
        const existing = prev.paperDemoUsed ?? [];
        if (existing.includes(cleanId)) return prev;
        return {
          ...prev,
          paperDemoUsed: [...existing, cleanId],
        };
      });
      const studentDocId =
        student?.id ||
        (linkedMobile10 ? getStudentDocId(linkedMobile10) : '') ||
        (savedUserMeta.mobile ? getStudentDocId(savedUserMeta.mobile) : '');
      if (studentDocId) {
        void markPaperDemoUsed(studentDocId, cleanId).catch(() => {});
      }
    },
    [authUser?.uid, linkedMobile10, savedUserMeta.mobile, student?.id]
  );

  const handleApprovePayment = async (
    req: PaymentRequest,
    adminNote: string,
    subjectId: string,
    academicYear?: string
  ) => {
    setIsBusy(true);
    setBanner(null);
    const resolvedSub = subjectId || resolvePaymentSubjectId(req);
    const resolvedYear = normalizeAcademicYear(academicYear ?? req.academicYear);
    try {
      const code = await approvePaymentAndAssignCode({
        paymentRequest: req,
        adminNote,
        approvedSubjectId: resolvedSub,
        academicYear: resolvedYear,
      });
      const approvedReq: PaymentRequest = {
        ...req,
        status: 'approved',
        assignedCode: code,
        subjectId: resolvedSub,
        academicYear: resolvedYear,
        adminNote: adminNote.trim() || req.adminNote,
      };
      setApprovedConfirmation(approvedReq);
      setBanner({
        isError: false,
        message:
          lang === 'en'
            ? `Approved (${resolvedYear})! Generated 8-char code: ${code}`
            : `મંજૂર (${resolvedYear})! 8-અક્ષરનો કોડ જનરેટ થયો: ${code}`,
      });
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Approval failed'),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleRejectPayment = async (req: PaymentRequest, reason: string) => {
    setIsBusy(true);
    setBanner(null);
    try {
      await rejectPaymentRequest(req, reason);
      setBanner({ isError: false, message: t.statusRejected });
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Reject failed'),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleGenerateBulkCodes = async (
    count: number,
    batchName: string,
    subjectId: string,
    academicYear?: string
  ): Promise<{ batchName: string; codes: string[] } | null> => {
    setIsBusy(true);
    try {
      const normalizedSubject = isValidAccessScope(subjectId)
        ? subjectId.trim().toLowerCase()
        : 'all';
      const resolvedYear = normalizeAcademicYear(academicYear);
      const cleanBatch = (
        batchName.trim() || `${getSubjectDisplayName(normalizedSubject)} Batch`
      ).slice(0, 60);
      const codes = await generateBulkAccessCodes(
        count,
        cleanBatch,
        normalizedSubject,
        resolvedYear
      );
      setLastGeneratedBatch(codes);

      const nowSec = Math.floor(Date.now() / 1000);
      const optimisticTs = {
        seconds: nowSec,
        nanoseconds: 0,
        toMillis: () => nowSec * 1000,
        toDate: () => new Date(nowSec * 1000),
      } as unknown as AccessCode['createdAt'];

      const optimisticRecords: AccessCode[] = codes.map((code) => ({
        id: code,
        code,
        requestId: '',
        userName: '',
        mobileNumber: '',
        amountRupees: 0,
        batchName: cleanBatch,
        status: 'unused',
        isUsed: false,
        usedAt: null,
        usedBy: null,
        usedByUserId: '',
        usedByMobile: '',
        usedByName: '',
        source: 'book',
        subjectId: normalizedSubject,
        academicYear: resolvedYear,
        createdAt: optimisticTs,
        updatedAt: optimisticTs,
      }));

      setAllCodes((prev) => {
        const seen = new Set(optimisticRecords.map((c) => c.code));
        return [...optimisticRecords, ...prev.filter((c) => !seen.has(c.code))];
      });

      setBanner({
        isError: false,
        message:
          lang === 'en'
            ? `${codes.length} codes (${resolvedYear}) generated in folder "${cleanBatch}"`
            : `"${cleanBatch}" ફોલ્ડરમાં ${codes.length} નવા કોડ (${resolvedYear}) બની ગયા છે`,
      });
      return { batchName: cleanBatch, codes };
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Code generation error'),
      });
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const handleFetchBatchCodes = async (batchName: string): Promise<AccessCode[]> => {
    try {
      const batchItems = await fetchAccessCodesByBatchAdmin(batchName);
      if (batchItems.length > 0) {
        setAllCodes((prev) => {
          const batchSet = new Set(batchItems.map((c) => c.code));
          return [...batchItems, ...prev.filter((c) => !batchSet.has(c.code))];
        });
      }
      return batchItems;
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Failed to load batch codes'),
      });
      return [];
    }
  };

  const handleDeleteUnusedCodes = async (batchName?: string): Promise<number> => {
    setIsBusy(true);
    try {
      const res = await deleteUnusedAccessCodesAdmin(batchName);
      if (res.deletedCodes.length > 0) {
        const deletedSet = new Set(res.deletedCodes);
        setAllCodes((prev) => prev.filter((c) => !deletedSet.has(c.code)));
        setLastGeneratedBatch((prev) => prev.filter((code) => !deletedSet.has(code)));
      }
      setBanner({
        isError: false,
        message:
          res.deletedCount > 0
            ? lang === 'en'
              ? `Deleted ${res.deletedCount} unused codes (used codes kept safe)`
              : `${res.deletedCount} ન વપરાયેલા કોડ ડિલીટ થઈ ગયા (વપરાયેલા કોડ સુરક્ષિત છે)`
            : lang === 'en'
              ? 'No unused codes found to delete'
              : 'ડિલીટ કરવા માટે કોઈ ન વપરાયેલા કોડ નથી',
      });
      return res.deletedCount;
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Delete unused codes failed'),
      });
      return 0;
    } finally {
      setIsBusy(false);
    }
  };

  const handleGenerateDirectCode = async (params: {
    mobileNumber: string;
    userName?: string;
    subjectId: string;
    academicYear?: string;
  }): Promise<DirectMobileCodeResult> => {
    setIsBusy(true);
    setBanner(null);
    try {
      const result = await generateDirectCodeForMobile(params);
      setBanner({
        isError: false,
        message:
          lang === 'en'
            ? `Code ${result.code} (${result.academicYear || getCurrentAcademicYear()}) created for +91 ${result.mobileNumber}`
            : `+91 ${result.mobileNumber} માટે કોડ ${result.code} (${result.academicYear || getCurrentAcademicYear()}) તૈયાર છે`,
      });
      return result;
    } catch (err) {
      const msg = formatAppError(err, 'Direct code generation failed');
      setBanner({ isError: true, message: msg });
      throw err;
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleStudentAccess = async (
    st: StudentProfile,
    grantAccess: boolean,
    academicYear?: string
  ) => {
    setIsBusy(true);
    const yr = normalizeAcademicYear(academicYear);
    try {
      await toggleStudentQuizAccess(st, grantAccess, yr);
      setBanner({
        isError: false,
        message: grantAccess
          ? lang === 'en'
            ? `Full Quiz Access (${yr}) unlocked for ${st.fullName}`
            : `${st.fullName} માટે બધા વિષયો (${yr}) અનલૉક થયા`
          : lang === 'en'
            ? `Updated access (${yr}) for ${st.fullName}`
            : `${st.fullName} માટે એક્સેસ (${yr}) અપડેટ થયું`,
      });
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Update failed'),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleStudentPaperAccess = async (
    st: StudentProfile,
    grantAccess: boolean,
    academicYear?: string
  ) => {
    setIsBusy(true);
    const yr = normalizeAcademicYear(academicYear);
    try {
      await toggleStudentPaperAccess(st, grantAccess, yr);
      setBanner({
        isError: false,
        message: grantAccess
          ? lang === 'en'
            ? `All Papers (${yr}) unlocked for ${st.fullName}`
            : `${st.fullName} માટે બધા પેપર (${yr}) અનલૉક કરવામાં આવ્યા`
          : lang === 'en'
            ? `Paper Generator access (${yr}) revoked for ${st.fullName}`
            : `${st.fullName} નું બધા પેપરનું એક્સેસ (${yr}) બંધ કરવામાં આવ્યું`,
      });
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Paper access update failed'),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleUpdateStudentPaperSubjectAccess = async (
    st: StudentProfile,
    paperKey: PaperUnlockKey,
    grantAccess: boolean,
    academicYear?: string
  ) => {
    setIsBusy(true);
    const yr = normalizeAcademicYear(academicYear);
    try {
      await updateStudentPaperSubjectAccess(st, paperKey, grantAccess, yr);
      const label = getPaperUnlockDisplayName(paperKey, lang);
      setBanner({
        isError: false,
        message: grantAccess
          ? lang === 'en'
            ? `${label} (${yr}) unlocked for ${st.fullName}`
            : `${st.fullName} માટે ${label} (${yr}) અનલૉક થયું`
          : lang === 'en'
            ? `${label} (${yr}) locked for ${st.fullName}`
            : `${st.fullName} માટે ${label} (${yr}) લૉક કરવામાં આવ્યું`,
      });
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Paper subject update failed'),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleUpdateStudentSubjectAccess = async (
    st: StudentProfile,
    subjectId: SubjectId | 'tst_quiz',
    grantAccess: boolean,
    academicYear?: string
  ) => {
    setIsBusy(true);
    const yr = normalizeAcademicYear(academicYear);
    try {
      await updateStudentSubjectAccess(st, subjectId, grantAccess, yr);
      setBanner({
        isError: false,
        message: grantAccess
          ? lang === 'en'
            ? `${st.fullName} • ${getSubjectDisplayName(subjectId, lang)} (${yr}) unlocked`
            : `${st.fullName} • ${getSubjectDisplayName(subjectId, lang)} (${yr}) અનલૉક થયું`
          : lang === 'en'
            ? `${st.fullName} • ${getSubjectDisplayName(subjectId, lang)} (${yr}) updated`
            : `${st.fullName} • ${getSubjectDisplayName(subjectId, lang)} (${yr}) અપડેટ થયું`,
      });
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Update failed'),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handlePublishAppUpdate = async (input: PublishAppUpdateInput) => {
    setIsBusy(true);
    setBanner(null);
    try {
      const result = await publishFirebaseAppUpdate(input);
      setBanner({
        isError: false,
        message: t.adminUpdatePublishedSuccess,
      });
      return result;
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Publish failed'),
      });
      throw err;
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteReleaseHistory = async (releaseId: string) => {
    setIsBusy(true);
    try {
      await deleteAppReleaseRecord(releaseId);
      setBanner({ isError: false, message: t.deleteSuccessMsg });
    } catch (err) {
      setBanner({ isError: true, message: formatAppError(err, 'Delete failed') });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeletePayment = async (req: PaymentRequest) => {
    setIsBusy(true);
    try {
      await deletePaymentRequestAdmin(req);
      setBanner({ isError: false, message: t.deleteSuccessMsg });
    } catch (err) {
      setBanner({ isError: true, message: formatAppError(err, 'Delete failed') });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteCode = async (item: AccessCode) => {
    setIsBusy(true);
    try {
      await deleteAccessCodeAdmin(item.code);
      setBanner({ isError: false, message: t.deleteSuccessMsg });
    } catch (err) {
      setBanner({ isError: true, message: formatAppError(err, 'Delete failed') });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteStudent = async (st: StudentProfile) => {
    setIsBusy(true);
    try {
      await deleteStudentAdmin(st);
      const deletedId = (st.id || st.userId).trim();
      const deletedMob = normalizeIndianMobile10(st.mobileNumber);
      setAllStudents((prev) =>
        prev.filter(
          (item) =>
            (item.id || item.userId).trim() !== deletedId &&
            (!deletedMob || normalizeIndianMobile10(item.mobileNumber) !== deletedMob)
        )
      );
      setAllPayments((prev) =>
        prev.filter(
          (p) =>
            p.userId !== deletedId &&
            (!deletedMob || normalizeIndianMobile10(p.mobileNumber) !== deletedMob)
        )
      );
      setBanner({
        isError: false,
        message:
          lang === 'en'
            ? `${st.fullName} ID permanently deleted from database.`
            : `${st.fullName} નું ID ડેટાબેઝમાંથી કાયમ માટે ડિલીટ થઈ ગયું.`,
      });
    } catch (err) {
      setBanner({ isError: true, message: formatAppError(err, 'Delete failed') });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAdminSignOut = useCallback(async () => {
    try {
      await signOutAdminSession().catch(() => {});
      setAuthUser(null);
      setVerifiedAdminUid('');
      saveAdminSessionPref(false);
      setUserProfile(null);
      setShowStreakModal(false);
      setApprovedConfirmation(null);
      clearLocalStudentSession();
      setRoute({ name: 'public', tab: 'quiz' });
    } catch (err) {
      setBanner({
        isError: true,
        message: formatAppError(err, 'Sign out error'),
      });
    }
  }, [clearLocalStudentSession, formatAppError]);

  const handleAdminLoginSuccess = (result: AdminPasscodeAuthResult) => {
    if (result.user.email) registerVerifiedAdminEmail(result.user.email);
    setVerifiedAdminUid(result.user.uid);
    saveAdminSessionPref(true);
    if (isAdminOnlyAccountEmail(result.user.email ?? '')) {
      clearLocalStudentSession();
      setUserProfile(null);
    }
    setAuthUser(result.user);
    setSyncVersion((v) => v + 1);
    setRoute({ name: 'public', tab: 'admin' });
    setBanner({
      isError: false,
      message:
        lang === 'en'
          ? 'Admin Panel connected live!'
          : 'એડમિન પેનલ લાઇવ ખુલી ગઈ છે!',
    });
  };

  // Track document visibility + refresh student profile unlocks on resume (throttled inside repository)
  useEffect(() => {
    const onVisibility = () => {
      const visible = document.visibilityState !== 'hidden';
      setIsDocumentVisible(visible);
      if (!visible) return;
      if (!hasValidMobile) return;
      void verifyActiveSessionOnResume(studentDocId);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [hasValidMobile, studentDocId]);

  const handleLoadMorePayments = async () => {
    if (isLoadingMorePayments || allPayments.length === 0) return;
    const lastCursor = allPayments[allPayments.length - 1]?.createdAt ?? null;
    if (!lastCursor) {
      setHasMorePayments(false);
      return;
    }
    setIsLoadingMorePayments(true);
    try {
      const res = await loadMoreAdminPayments(lastCursor, ADMIN_PAGE_SIZE);
      if (res.items.length > 0) {
        setAllPayments((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          return [...prev, ...res.items.filter((x) => !seen.has(x.id))];
        });
      }
      setHasMorePayments(res.hasMore);
    } finally {
      setIsLoadingMorePayments(false);
    }
  };

  const handleLoadMoreCodes = async () => {
    if (isLoadingMoreCodes || allCodes.length === 0) return;
    const lastCursor = allCodes[allCodes.length - 1]?.createdAt ?? null;
    if (!lastCursor) {
      setHasMoreCodes(false);
      return;
    }
    setIsLoadingMoreCodes(true);
    try {
      const res = await loadMoreAdminCodes(lastCursor, ADMIN_CODES_PAGE_SIZE);
      if (res.items.length > 0) {
        setAllCodes((prev) => {
          const seen = new Set(prev.map((x) => x.code));
          return [...prev, ...res.items.filter((x) => !seen.has(x.code))];
        });
      }
      setHasMoreCodes(res.hasMore);
    } finally {
      setIsLoadingMoreCodes(false);
    }
  };

  const handleLoadMoreStudents = async () => {
    if (isLoadingMoreStudents || allStudents.length === 0) return;
    const lastCursor = allStudents[allStudents.length - 1]?.updatedAt ?? null;
    if (!lastCursor) {
      setHasMoreStudents(false);
      return;
    }
    setIsLoadingMoreStudents(true);
    try {
      const res = await loadMoreAdminStudents(lastCursor, ADMIN_PAGE_SIZE);
      if (res.items.length > 0) {
        setAllStudents((prev) => {
          const seen = new Set(prev.map((x) => x.id || x.userId));
          return [...prev, ...res.items.filter((x) => !seen.has(x.id || x.userId))];
        });
      }
      setHasMoreStudents(res.hasMore);
    } finally {
      setIsLoadingMoreStudents(false);
    }
  };

  const handleAdminSyncNow = async () => {
    const res = await flushPendingSyncOperations({ forceDue: true });
    if (hasNativeFirebaseBridge()) {
      forceRefreshNativeAdminListeners();
    } else {
      await syncAdminDeltaSince(syncStatus.lastSyncAtMs ?? 0);
      setSyncVersion((v) => v + 1);
    }
    setBanner({
      isError: false,
      message:
        lang === 'en'
          ? `Sync finished (${res.synced} uploaded, ${res.remaining} pending)`
          : `સિંક પૂર્ણ (${res.synced} અપલોડ, ${res.remaining} બાકી)`,
    });
  };

  if (!authInitialized) {
    return (
      <div className="min-h-[100dvh] bg-black flex flex-col items-center justify-center gap-4 p-6 text-white">
        <img
          src="/images/ic_app_logo.png"
          alt="Quick Quiz"
          className="h-32 w-32 object-contain rounded-2xl"
        />
        <h1 className="text-2xl font-extrabold tracking-wide text-[#FACC15]">Quick Quiz</h1>
        <div className="h-8 w-8 rounded-full border-3 border-[#FACC15] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-slate-300">{t.loadingApp}</p>
      </div>
    );
  }

  const routeSpinner = (
    <div className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] flex flex-col items-center justify-center gap-3 text-[#0F172A] dark:text-[#F8FAFC]">
      <img
        src="/images/ic_app_logo.png"
        alt="Quick Quiz"
        className="h-20 w-20 object-contain rounded-2xl bg-black p-1"
      />
      <div className="h-8 w-8 rounded-full border-3 border-[#1E3A8A] border-t-transparent animate-spin" />
      <p className="text-sm font-semibold">{t.loadingApp}</p>
    </div>
  );

  let bodyNode: React.ReactNode;

  if (route.name === 'paper_generator' && canUsePaperGenerator) {
    bodyNode = (
      <Suspense fallback={routeSpinner}>
        <LazyPaperGeneratorScreen
          currentUserId={authUser?.uid ?? ''}
          student={effectiveStudentForPaper}
          studentName={effectiveStudentName}
          studentMobile={linkedMobile10 || savedUserMeta.mobile}
          isAdmin={isAdmin}
          initialFocusFolder={route.focusFolder}
          onRedeemPaperCode={handleRedeemCode}
          onConsumePaperDemo={handleConsumePaperDemo}
          onBack={() =>
            setRoute(
              route.returnTo === 'admin' && isAdmin
                ? { name: 'public', tab: 'admin' }
                : { name: 'public', tab: 'quiz' }
            )
          }
          onNotify={(msg, isErr) => setBanner({ isError: Boolean(isErr), message: msg })}
        />
      </Suspense>
    );
  } else if (route.name === 'quick_book_demo' && canAccessAppHome) {
    bodyNode = (
      <Suspense fallback={routeSpinner}>
        <LazyQuickBookDemoScreen
          studentName={effectiveStudentName}
          studentMobile={linkedMobile10 || savedUserMeta.mobile}
          initialView={route.initialView ?? 'demos'}
          onBack={() => setRoute({ name: 'public', tab: 'quiz' })}
          onSubmitOrder={async (input) => {
            try {
              const res = await submitCustomerBookOrder(input);
              return res.id;
            } catch (err) {
              const msg = formatAppError(err, 'ઓર્ડર સબમિટ કરવામાં ભૂલ આવી.');
              setBanner({ isError: true, message: msg });
              throw new Error(msg);
            }
          }}
          onNotify={(msg, isErr) => setBanner({ isError: Boolean(isErr), message: msg })}
        />
      </Suspense>
    );
  } else if (route.name === 'profile' && canAccessAppHome) {
    bodyNode = (
      <Suspense fallback={routeSpinner}>
        <LazyUserProfileScreen
          userProfile={userProfile}
          student={effectiveStudentForPaper}
          studentId={studentDocId}
          isAdmin={isAdmin}
          unlockedSubjects={effectiveUnlockedSubjects}
          myAttempts={myAttempts}
          myPayments={myPayments}
          streakSnapshot={streakSnapshot}
          themeMode={themeMode}
          isDarkTheme={isDarkTheme}
          notificationPermissionStatus={notificationPermissionStatus}
          pushBroadcastCount={pushBroadcasts.length}
          latestPushBroadcast={
            pushBroadcasts[0]
              ? { title: pushBroadcasts[0].title, body: pushBroadcasts[0].body }
              : null
          }
          currentVersionName={currentVersionName}
          currentVersionCode={currentVersionCode}
          hasAvailableUpdate={Boolean(availableUpdate?.isUpdateAvailable)}
          latestVersionName={availableUpdate?.versionName ?? ''}
          isCheckingUpdate={isCheckingUpdate}
          onBack={() => setRoute({ name: 'public', tab: 'quiz' })}
          onUpdateDisplayName={handleUpdateDisplayName}
          onOpenStreak={() => setShowStreakModal(true)}
          onOpenDisplaySettings={() => setShowDisplaySettings(true)}
          onChangeThemeMode={(mode) => setThemeMode(mode)}
          onRequestNotifications={() => {
            if (notificationPermissionStatus === 'granted') {
              if (pushBroadcasts[0]) {
                setBanner({
                  isError: false,
                  message: [pushBroadcasts[0].title, pushBroadcasts[0].body]
                    .filter(Boolean)
                    .join('\n'),
                });
              } else if (hasNativeFirebaseBridge()) {
                openAppNotificationSettings();
              } else {
                setBanner({
                  isError: false,
                  message:
                    lang === 'en'
                      ? 'Notifications are enabled for exam notices & updates.'
                      : 'પરીક્ષા સૂચના અને અપડેટ માટે નોટિફિકેશન ચાલુ છે.',
                });
              }
            } else if (notificationPermissionStatus === 'denied' && hasNativeFirebaseBridge()) {
              openAppNotificationSettings();
            } else {
              void handleRequestNotificationsWithFeedback();
            }
          }}
          onOpenQuickBookOrder={() =>
            setRoute({ name: 'quick_book_demo', initialView: 'order' })
          }
          onCheckUpdate={() => void checkForUpdates(true)}
          onOpenUpdateModal={() => {
            if (availableUpdate) {
              setIsUpdateModalOpen(true);
            } else {
              void checkForUpdates(true);
            }
          }}
          onLogout={() => void handleStudentLogout()}
        />
      </Suspense>
    );
  } else if (route.name === 'public' && route.tab === 'admin' && isAdmin) {
    bodyNode = (
      <Suspense fallback={routeSpinner}>
        <LazyAdminPanelScreen
          payments={allPayments}
          accessCodes={allCodes}
          students={allStudents}
          lastGeneratedBatch={lastGeneratedBatch}
          liveAlerts={liveAlerts}
          isSoundEnabled={isSoundEnabled}
          releaseConfig={releaseConfig}
          installedAppInfo={installedAppInfo}
          updateNotifications={updateNotifications}
          currentVersionName={currentVersionName}
          currentVersionCode={currentVersionCode}
          isBusy={isBusy}
          isCheckingUpdate={isCheckingUpdate}
          syncStatus={syncStatus}
          hasMorePayments={hasMorePayments}
          isLoadingMorePayments={isLoadingMorePayments}
          onLoadMorePayments={() => void handleLoadMorePayments()}
          hasMoreCodes={hasMoreCodes}
          isLoadingMoreCodes={isLoadingMoreCodes}
          onLoadMoreCodes={() => void handleLoadMoreCodes()}
          hasMoreStudents={hasMoreStudents}
          isLoadingMoreStudents={isLoadingMoreStudents}
          onLoadMoreStudents={() => void handleLoadMoreStudents()}
          approvedConfirmation={approvedConfirmation}
          onDismissApprovedConfirmation={() => setApprovedConfirmation(null)}
          onBackToPublic={() => setRoute({ name: 'public', tab: 'quiz' })}
          onForceSync={() => {
            if (hasNativeFirebaseBridge()) {
              forceRefreshNativeAdminListeners();
            } else {
              setSyncVersion((v) => v + 1);
            }
          }}
          onSyncNow={() => void handleAdminSyncNow()}
          onToggleSound={() => setIsSoundEnabled((prev) => !prev)}
          onClearAlerts={() => setLiveAlerts([])}
          onSignOut={() => void handleAdminSignOut()}
          onGenerateBulkCodes={handleGenerateBulkCodes}
          onGenerateDirectCode={handleGenerateDirectCode}
          onApprovePayment={(r, n, s, yr) => void handleApprovePayment(r, n, s, yr)}
          onRejectPayment={(r, reason) => void handleRejectPayment(r, reason)}
          onToggleStudentAccess={(st, grant, yr) =>
            void handleToggleStudentAccess(st, grant, yr)
          }
          onToggleStudentPaperAccess={(st, grant, yr) =>
            void handleToggleStudentPaperAccess(st, grant, yr)
          }
          onUpdateStudentPaperSubjectAccess={(st, paperKey, grant, yr) =>
            void handleUpdateStudentPaperSubjectAccess(st, paperKey, grant, yr)
          }
          onOpenPaperGenerator={() => setRoute({ name: 'paper_generator', returnTo: 'admin' })}
          onUpdateStudentSubjectAccess={(st, subId, grant, yr) =>
            void handleUpdateStudentSubjectAccess(st, subId, grant, yr)
          }
          onPublishAppUpdate={handlePublishAppUpdate}
          onDeleteReleaseHistory={handleDeleteReleaseHistory}
          onSaveGithubRepo={handleSaveGithubRepo}
          onTestUpdateCheck={() => void checkForUpdates(true, true)}
          onDeletePayment={handleDeletePayment}
          onDeleteCode={handleDeleteCode}
          onDeleteUnusedCodes={handleDeleteUnusedCodes}
          onFetchBatchCodes={handleFetchBatchCodes}
          onDeleteStudent={handleDeleteStudent}
          onOpenDisplaySettings={() => setShowDisplaySettings(true)}
          onNotify={(msg, isErr) => setBanner({ isError: Boolean(isErr), message: msg })}
          currentAdminUid={authUser?.uid ?? ''}
          currentAdminEmail={authUser?.email ?? ''}
          isSuperAdmin={isSuperAdmin}
          adminDirectory={adminDirectory}
          adminInvites={adminInvites}
          adminNotifications={adminNotifications}
          adminChats={adminChats}
          notificationPrefs={currentNotificationPrefs}
          notificationPermissionStatus={notificationPermissionStatus}
          activeChatId={activeAdminChatId}
          activeChatMessages={activeAdminChatMessages}
          controlledTab={adminSelectedTab}
          onSelectTab={setAdminSelectedTab}
          onSelectChat={setActiveAdminChatId}
          onRequestNotificationPermission={async () => {
            const st = await requestAppNotificationPermission();
            setNotificationPermissionStatus(st);
          }}
          onUpdateNotificationPrefs={async (next) => {
            try {
              await updateAdminNotificationPrefs(next);
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'Save failed') });
            }
          }}
          onMarkNotificationRead={async (nid) => {
            await markAdminNotificationAsRead(nid).catch(() => {});
          }}
          onMarkAllNotificationsRead={async () => {
            await markAllAdminNotificationsAsRead().catch(() => {});
          }}
          onDeleteNotification={async (nid) => {
            await deleteAdminNotificationItem(nid).catch(() => {});
          }}
          onSendChatMessage={async (payload) => {
            try {
              const sent = await sendAdminChatMessage(payload);
              if (sent.chatId && activeAdminChatId !== sent.chatId) {
                setActiveAdminChatId(sent.chatId);
              }
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'Failed to send') });
              throw err;
            }
          }}
          onMarkChatRead={async (cid) => {
            await markAdminChatMessagesRead(cid).catch(() => {});
          }}
          onInviteAdmin={async (email, displayName) => {
            await inviteAdminByEmail(email, displayName);
          }}
          onRemoveAdminInvite={async (email) => {
            await removeAdminInviteByEmail(email).catch((err) => {
              setBanner({ isError: true, message: formatAppError(err, 'Remove failed') });
            });
          }}
          pushBroadcasts={pushBroadcasts}
          onOpenNotificationSettings={openAppNotificationSettings}
          onSendPushBroadcast={handleSendPushBroadcast}
          onDeletePushBroadcast={handleDeletePushBroadcast}
          focusedTarget={focusedAdminTarget}
          onClearFocusedTarget={() => setFocusedAdminTarget(null)}
          onFocusNotificationTarget={setFocusedAdminTarget}
          bookOrders={bookOrders}
          bookStocksMap={bookStocksMap}
          currentAdminName={
            adminProfile?.displayName ||
            authUser?.displayName ||
            authUser?.email?.split('@')[0] ||
            'Admin'
          }
          onSaveBookOrder={async (input) => {
            try {
              await saveBookOrderAdmin(input);
              setBanner({
                isError: false,
                message: input.id
                  ? 'બુક ઓર્ડર સફળતાપૂર્વક સુધારાઈ ગયો.'
                  : 'નવો બુક ઓર્ડર સફળતાપૂર્વક ઉમેરાઈ ગયો.',
              });
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'ઓર્ડર સેવ કરવામાં ભૂલ આવી.') });
              throw err;
            }
          }}
          onToggleBookOrderStatus={async (orderId, nextStatus) => {
            try {
              await toggleBookOrderPaymentStatusAdmin(orderId, nextStatus);
              setBanner({
                isError: false,
                message:
                  nextStatus === 'done'
                    ? 'પેમેન્ટ Done તરીકે અપડેટ થયું.'
                    : 'પેમેન્ટ બાકી તરીકે અપડેટ થયું.',
              });
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'સ્થિતિ બદલવામાં ભૂલ આવી.') });
            }
          }}
          onDeleteBookOrder={async (order) => {
            try {
              await deleteBookOrderAdmin(order.id);
              setBanner({
                isError: false,
                message: `${order.customerName} નો ઓર્ડર કાઢી નાખવામાં આવ્યો.`,
              });
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'ઓર્ડર કાઢવામાં ભૂલ આવી.') });
            }
          }}
          onUpdateBookStock={async (nextStock) => {
            try {
              await updateBookStockAdmin(nextStock);
              setBanner({
                isError: false,
                message: 'બુક સ્ટોક સફળતાપૂર્વક અપડેટ થઈ ગયો.',
              });
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'સ્ટોક અપડેટ કરવામાં ભૂલ આવી.') });
              throw err;
            }
          }}
          customerOrders={customerBookOrders}
          onToggleCustomerOrderStatus={async (
            orderId,
            nextStatus: CustomerBookOrderStatus,
            customStatus: string,
            tracking?: { courierName?: string; trackingId?: string; trackingUrl?: string }
          ) => {
            try {
              await markCustomerBookOrderStatusAdmin(orderId, nextStatus, customStatus, tracking);
              const statusLabel =
                nextStatus === 'shipped'
                  ? 'Shipped 🚚'
                  : nextStatus === 'completed'
                    ? 'Completed ✓'
                    : nextStatus === 'cancelled'
                      ? 'Cancelled'
                      : nextStatus === 'query'
                        ? 'Query'
                        : 'Pending';
              const detail =
                nextStatus === 'shipped' && tracking?.trackingId?.trim()
                  ? ` (${tracking.courierName?.trim() ? `${tracking.courierName.trim()} • ` : ''}${tracking.trackingId.trim()})`
                  : customStatus.trim()
                    ? ` (${customStatus.trim()})`
                    : '';
              setBanner({
                isError: false,
                message: `ઓર્ડર સ્ટેટસ અપડેટ થયું: ${statusLabel}${detail}`,
              });
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'ઓર્ડર સ્થિતિ બદલવામાં ભૂલ આવી.') });
            }
          }}
          onDeleteCustomerBookOrder={async (order) => {
            try {
              await deleteCustomerBookOrderAdmin(order.id);
              setBanner({
                isError: false,
                message: `${order.customerName} નો ઓર્ડર કાઢી નાખવામાં આવ્યો.`,
              });
            } catch (err) {
              setBanner({ isError: true, message: formatAppError(err, 'ઓર્ડર કાઢવામાં ભૂલ આવી.') });
            }
          }}
        />
      </Suspense>
    );
  } else if (route.name === 'subject' && canAccessAppHome) {
    const subject = loadedSubjects[route.subjectId] ?? getCachedSubject(route.subjectId);
    if (!subject) {
      bodyNode = routeSpinner;
    } else {
      const hasAccess = hasUnlockedQuizSubject(effectiveUnlockedSubjects, subject.id, isAdmin);
      const hasUsedFreeMock = !isAdmin && effectiveFreeMockUsedSubjects.includes(subject.id);
      bodyNode = (
        <Suspense fallback={routeSpinner}>
          <LazySubjectChaptersScreen
            subject={subject}
            student={effectiveStudentForPaper}
            isAdmin={isAdmin}
            hasQuizAccess={hasAccess}
            hasUsedFreeMock={hasUsedFreeMock}
            studentName={effectiveStudentName}
            studentMobile={savedUserMeta.mobile}
            myPayments={myPayments}
            isBusy={isBusy}
            initialModalMode={pendingSubjectUnlockModal}
            onConsumeInitialModalMode={() => setPendingSubjectUnlockModal(null)}
            streakSnapshot={streakSnapshot}
            onBack={() => setRoute({ name: 'public', tab: 'quiz' })}
            onStartMockTest={() => startSubjectMockTest(subject)}
            onStartChapterQuiz={(ch, options) =>
              setRoute({
                name: 'quiz',
                subjectId: subject.id,
                chapterId: ch.id,
                questionCount: options?.questionCount,
                shuffleQuestions: options?.shuffleQuestions,
              })
            }
            onSubmitPayment={handleSubmitPayment}
            onRedeemCode={handleRedeemCode}
            onNotify={(msg, isErr) => setBanner({ isError: Boolean(isErr), message: msg })}
          />
        </Suspense>
      );
    }
  } else if (route.name === 'quiz' && canAccessAppHome) {
    const subject = loadedSubjects[route.subjectId] ?? getCachedSubject(route.subjectId);
    const isMockRoute = route.chapterId === `mock_test_${route.subjectId}`;
    const chapter = isMockRoute
      ? activeMockChapter?.subjectId === route.subjectId
        ? activeMockChapter
        : undefined
      : subject?.chapters.find((c) => c.id === route.chapterId) ??
        getCachedChapter(route.subjectId, route.chapterId);
    if (!subject || !chapter) {
      bodyNode = routeSpinner;
    } else {
      const hasFolderAccess = hasUnlockedQuizSubject(effectiveUnlockedSubjects, subject.id, isAdmin);
      bodyNode = (
        <Suspense fallback={routeSpinner}>
          <LazyQuizPlayScreen
            subject={subject}
            chapter={chapter}
            questionLimit={isMockRoute ? undefined : route.questionCount}
            shuffleQuestions={isMockRoute ? false : Boolean(route.shuffleQuestions)}
            hasFolderAccess={hasFolderAccess}
            onConsumeFreeMockTest={() => handleConsumeFreeMockTest(subject.id)}
            onRebuildMockTest={() => setActiveMockChapter(buildBoardExamMockTestChapter(subject))}
            onRequestUnlockForMockTest={() => {
              flushPendingStreakToCloud();
              setActiveMockChapter(null);
              setPendingSubjectUnlockModal('pay');
              setRoute({ name: 'subject', subjectId: subject.id });
            }}
            onQuestionsPracticed={handleQuestionsPracticed}
            onQuizCompleted={(score, total, elapsedSeconds) => {
              flushPendingStreakToCloud();
              void recordQuizAttempt({
                studentId: studentDocId,
                studentName: effectiveStudentName || student?.fullName || '',
                studentMobile: savedUserMeta.mobile || student?.mobileNumber || '',
                subjectId: subject.id,
                subjectTitle: subject.title,
                chapterTitle: chapter.title,
                score,
                totalQuestions: total,
                timeTakenSeconds: elapsedSeconds,
                previousTotalQuizzes: student?.totalQuizzesTaken ?? myAttempts.length,
                previousBestScore: student?.bestScorePercent ?? 0,
              })
                .then((attempt) => {
                  if (attempt) {
                    setMyAttempts((prev) =>
                      [attempt, ...prev.filter((a) => a.id !== attempt.id)].slice(0, 50)
                    );
                    const pct = attempt.percentage;
                    setStudent((prev) =>
                      prev
                        ? {
                            ...prev,
                            totalQuizzesTaken: prev.totalQuizzesTaken + 1,
                            bestScorePercent: Math.max(prev.bestScorePercent, pct),
                          }
                        : prev
                    );
                  }
                })
                .catch(() => {});
            }}
            onExit={() => {
              flushPendingStreakToCloud();
              setActiveMockChapter(null);
              setRoute({ name: 'subject', subjectId: subject.id });
            }}
          />
        </Suspense>
      );
    }
  } else {
    const pendingBadge =
      allPayments.filter((p) => p.status === 'pending').length +
      customerBookOrders.filter((o) => o.status === 'pending').length;
    const unreadNotifBadge = adminNotifications.filter(
      (n) => !n.isRead && (!authUser?.uid || !n.readBy.includes(authUser.uid))
    ).length;
    const unreadChatBadge = adminChats.reduce(
      (sum, c) => sum + (authUser?.uid ? Number(c.unreadCounts?.[authUser.uid] ?? 0) : 0),
      0
    );

    bodyNode = (
      <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col">
        <TopNavHeader
          activeTab="quiz"
          isStudentLoggedIn={canAccessAppHome}
          studentName={effectiveStudentName || (isAdmin ? 'Admin' : '')}
          studentMobile={linkedMobile10 || savedUserMeta.mobile}
          studentPhotoUrl={userProfile?.photoURL || authUser?.photoUrl || ''}
          studentEmail={userProfile?.email || authUser?.email || ''}
          mobileVerified={Boolean(userProfile?.mobileVerified)}
          isAdmin={isAdmin}
          adminBadgeCount={unreadNotifBadge + unreadChatBadge + pendingBadge || liveAlerts.length}
          onSelectTab={(tab) => setRoute({ name: 'public', tab })}
          onStudentLogout={() => void handleStudentLogout()}
          onOpenProfile={() => setRoute({ name: 'profile' })}
          streakSnapshot={streakSnapshot}
          onOpenStreak={() => setShowStreakModal(true)}
        />

        <main className="flex-1 pb-14">
          {isStudentLoggedIn &&
            notificationPermissionStatus !== 'granted' &&
            !dismissedNotifPrompt && (
              <div
                data-testid="student_push_permission_strip"
                className="max-w-4xl mx-auto px-3 sm:px-4 pt-3"
              >
                <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="h-8 w-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                      <BellOff className="h-4 w-4" />
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100 leading-snug">
                      પરીક્ષા સૂચના, Admin સંદેશા અને App Update મેળવવા Notifications ચાલુ કરો.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      data-testid="student_strip_enable_notif_btn"
                      onClick={() => void handleRequestNotificationsWithFeedback()}
                      className="min-h-[40px] px-3 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      <span>ચાલુ કરો</span>
                    </button>
                    {hasNativeFirebaseBridge() && notificationPermissionStatus === 'denied' && (
                      <button
                        type="button"
                        data-testid="student_strip_open_settings_btn"
                        onClick={openAppNotificationSettings}
                        className="min-h-[40px] px-2.5 rounded-xl border border-amber-400 dark:border-amber-700 bg-white dark:bg-slate-900 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Settings className="h-3.5 w-3.5" />
                        <span>Settings</span>
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={t.closeBtn}
                      onClick={() => setDismissedNotifPrompt(true)}
                      className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-amber-200/60 dark:hover:bg-amber-900/50 flex items-center justify-center cursor-pointer"
                    >
                      <X className="h-4 w-4 text-amber-900 dark:text-amber-200" />
                    </button>
                  </div>
                </div>
              </div>
            )}

          {!canAccessAppHome ? (
            <StudentMobileLoginScreen
              authUser={authUser}
              userProfile={userProfile}
              isProfileLoading={isUserProfileLoading}
              isAdmin={isAdmin}
              initialName={savedUserMeta.name}
              initialMobile={savedUserMeta.mobile}
              onGoogleSignIn={handleGoogleUserSignIn}
              onLinkMobileSubmit={handleLinkMobileSubmit}
              onSignOut={handleStudentLogout}
              onOpenAdminPanel={
                isAdmin ? () => setRoute({ name: 'public', tab: 'admin' }) : undefined
              }
              onAdminAuthenticated={handleAdminLoginSuccess}
            />
          ) : (
            <UseCodeScreen
              studentName={effectiveStudentName}
              studentMobile={linkedMobile10 || savedUserMeta.mobile}
              student={effectiveStudentForPaper}
              isAdmin={isAdmin}
              syncStatus={syncStatus}
              unlockedSubjects={effectiveUnlockedSubjects}
              freeMockUsedSubjects={effectiveFreeMockUsedSubjects}
              myPayments={myPayments}
              prefilledCode={prefilledCode}
              isBusy={isBusy}
              activeFolder={homeFolder}
              onChangeFolder={setHomeFolder}
              onOpenPaperGenerator={
                canUsePaperGenerator
                  ? (focusFolder) =>
                      setRoute({ name: 'paper_generator', returnTo: 'quiz', focusFolder })
                  : undefined
              }
              onOpenQuickBookDemo={(initialView = 'demos') =>
                setRoute({ name: 'quick_book_demo', initialView })
              }
              onSubmitPayment={handleSubmitPayment}
              onRedeemCode={handleRedeemCode}
              onOpenSubject={(subjectId) => setRoute({ name: 'subject', subjectId })}
              onNotify={(msg, isErr) => setBanner({ isError: Boolean(isErr), message: msg })}
              currentVersionName={currentVersionName}
              currentVersionCode={currentVersionCode}
              isCheckingUpdate={isCheckingUpdate}
              hasAvailableUpdate={Boolean(availableUpdate?.isUpdateAvailable)}
              latestVersionName={availableUpdate?.versionName ?? ''}
              onCheckUpdateClick={() => void checkForUpdates(true)}
              onOpenUpdateModal={() => {
                if (availableUpdate) {
                  setIsUpdateModalOpen(true);
                } else {
                  void checkForUpdates(true);
                }
              }}
            />
          )}
        </main>
      </div>
    );
  }

  const isShowingFullScreenUpdate = Boolean(
    availableUpdate && (availableUpdate.isMandatory || isUpdateModalOpen)
  );
  const dismissUpdateModalSafely = () => {
    if (availableUpdate?.isMandatory) {
      return;
    }
    if (availableUpdate) {
      setDismissedOptionalVersionKey(
        `${availableUpdate.versionName}_${availableUpdate.versionCode ?? 0}`
      );
    }
    setIsUpdateModalOpen(false);
  };

  backHandlerRef.current = () => {
    // 1) Let any active child-screen modal / picker / sub-view consume back first
    if (runRegisteredBackHandlers()) {
      return true;
    }

    // 2) Close App-level modals/overlays
    if (showDisplaySettings) {
      setShowDisplaySettings(false);
      return true;
    }
    if (showStreakModal) {
      setShowStreakModal(false);
      return true;
    }
    if (approvedConfirmation) {
      setApprovedConfirmation(null);
      return true;
    }
    if (isUpdateModalOpen && availableUpdate && !availableUpdate.isMandatory) {
      dismissUpdateModalSafely();
      return true;
    }
    if (availableUpdate?.isMandatory) {
      // Do not dismiss mandatory update overlay via back
      return true;
    }

    // 3) Step back through routes cleanly
    if (route.name === 'quiz') {
      flushPendingStreakToCloud();
      setActiveMockChapter(null);
      setRoute({ name: 'subject', subjectId: route.subjectId });
      return true;
    }
    if (route.name === 'subject') {
      setRoute({ name: 'public', tab: 'quiz' });
      return true;
    }
    if (route.name === 'paper_generator') {
      setRoute(
        route.returnTo === 'admin' && isAdmin
          ? { name: 'public', tab: 'admin' }
          : { name: 'public', tab: 'quiz' }
      );
      return true;
    }
    if (route.name === 'quick_book_demo') {
      setRoute({ name: 'public', tab: 'quiz' });
      return true;
    }
    if (route.name === 'profile') {
      setRoute({ name: 'public', tab: 'quiz' });
      return true;
    }
    if (route.name === 'public' && route.tab === 'admin') {
      setRoute({ name: 'public', tab: 'quiz' });
      return true;
    }
    if (route.name === 'public' && route.tab === 'quiz' && homeFolder !== 'root') {
      setHomeFolder('root');
      return true;
    }

    // Root screen with no open modal/sub-folder: let Android show double-back exit toast
    return false;
  };

  return (
    <>
      <div aria-hidden={isShowingFullScreenUpdate ? true : undefined}>
        {bodyNode}
      </div>

      {isShowingFullScreenUpdate && availableUpdate && (
        <UpdateModalErrorBoundary onErrorFallback={dismissUpdateModalSafely}>
          <UpdateAvailableModal
            release={availableUpdate}
            currentVersionName={currentVersionName}
            currentVersionCode={currentVersionCode}
            updateHistory={updateNotifications}
            onNotify={(msg, isErr) => setBanner({ isError: Boolean(isErr), message: msg })}
            onDismiss={() => {
              if (!availableUpdate.isMandatory) {
                dismissUpdateModalSafely();
              }
            }}
          />
        </UpdateModalErrorBoundary>
      )}

      {banner && isAdmin && (
        <div
          className="fixed top-0 inset-x-0 z-[95] flex justify-center px-3 sm:px-6 pt-[max(env(safe-area-inset-top),0.75rem)] pointer-events-none"
          data-testid="admin_top_popup"
        >
          <div
            role="alert"
            aria-live="assertive"
            className={`admin-top-popup pointer-events-auto ${
              isTvOrSmartBoard ? 'max-w-3xl p-5' : isLargeScreen ? 'max-w-xl p-4' : 'max-w-lg p-3.5 sm:p-4'
            } w-full h-auto rounded-2xl shadow-2xl border-2 flex items-start gap-3 ${
              banner.isError
                ? 'bg-[#FEF2F2] dark:bg-[#450A0A] text-[#7F1D1D] dark:text-[#FEE2E2] border-[#DC2626]'
                : 'bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F8FAFC] border-[#1E3A8A] dark:border-[#3B82F6]'
            }`}
          >
            <div
              className={`${
                isTvOrSmartBoard ? 'h-11 w-11' : 'h-9 w-9 sm:h-10 sm:w-10'
              } rounded-xl flex items-center justify-center shrink-0 ${
                banner.isError
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#1E3A8A] dark:bg-[#2563EB] text-white'
              }`}
            >
              {banner.isError ? (
                <AlertTriangle className={isTvOrSmartBoard ? 'h-5 w-5' : 'h-4 w-4'} />
              ) : (
                <BellRing className={`${isTvOrSmartBoard ? 'h-5 w-5' : 'h-4 w-4'} animate-bounce`} />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${
                    isTvOrSmartBoard ? 'text-xs' : 'text-[10px] sm:text-xs'
                  } font-extrabold uppercase tracking-wide ${
                    banner.isError
                      ? 'bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FECACA]'
                      : 'bg-[#DBEAFE] dark:bg-[#1E3A8A] text-[#1E3A8A] dark:text-[#DBEAFE]'
                  }`}
                >
                  {banner.isError
                    ? lang === 'en'
                      ? 'Admin Alert'
                      : 'એડમિન એલર્ટ'
                    : lang === 'en'
                      ? 'Admin Notification'
                      : 'એડમિન મેસેજ'}
                </span>
              </div>
              <p
                className={`${
                  isTvOrSmartBoard
                    ? 'text-base sm:text-lg'
                    : isLargeScreen
                      ? 'text-sm sm:text-base'
                      : 'text-xs sm:text-sm'
                } font-bold leading-relaxed whitespace-pre-line break-words`}
              >
                {banner.message}
              </p>
              {(route.name !== 'public' || route.tab !== 'admin' || bannerTargetAction) && (
                <button
                  type="button"
                  onClick={() => {
                    setRoute({ name: 'public', tab: 'admin' });
                    if (bannerTargetAction) {
                      setAdminSelectedTab(bannerTargetAction.tab);
                      if (bannerTargetAction.chatId) {
                        setActiveAdminChatId(bannerTargetAction.chatId);
                      }
                      setBannerTargetAction(null);
                    }
                    setBanner(null);
                  }}
                  className={`mt-1 inline-flex items-center rounded-xl bg-[#1E3A8A] hover:bg-[#172554] dark:bg-[#2563EB] text-white ${
                    isTvOrSmartBoard ? 'min-h-[48px] px-4 text-sm' : 'min-h-[40px] px-3 text-xs'
                  } font-extrabold cursor-pointer`}
                >
                  {bannerTargetAction?.tab === 'chat'
                    ? lang === 'en'
                      ? 'Reply in Chat'
                      : 'ચેટમાં જવાબ આપો'
                    : lang === 'en'
                      ? 'Open Admin Panel'
                      : 'એડમિન પેનલ ખોલો'}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setBannerTargetAction(null);
                setBanner(null);
              }}
              aria-label={t.closeBtn}
              className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {banner && !isAdmin && (
        <div
          className="fixed bottom-0 inset-x-0 z-[95] flex justify-center px-3 sm:px-6 pb-[max(env(safe-area-inset-bottom),1rem)] pointer-events-none"
          data-testid="app_status_toast"
        >
          <div
            role="status"
            className={`pointer-events-auto ${
              isTvOrSmartBoard ? 'max-w-3xl px-5 py-4 text-base sm:text-lg' : isLargeScreen ? 'max-w-2xl px-4 py-3.5 text-sm sm:text-base' : 'max-w-xl px-4 py-3.5 text-sm sm:text-base'
            } w-full h-auto rounded-2xl shadow-2xl flex items-start justify-between gap-3 font-semibold border-2 ${
              banner.isError
                ? 'bg-[#FEE2E2] text-[#7F1D1D] border-[#DC2626] dark:bg-[#7F1D1D] dark:text-[#FEE2E2]'
                : 'bg-[#0F172A] text-white border-slate-700 dark:bg-[#1E3A8A] dark:border-[#3B82F6]'
            }`}
          >
            <span className="min-w-0 flex-1 whitespace-pre-line break-words leading-relaxed">
              {banner.message}
            </span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label={t.closeBtn}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-black/15 cursor-pointer shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {availableUpdate &&
        !isShowingFullScreenUpdate &&
        route.name === 'quiz' &&
        !availableUpdate.isMandatory &&
        dismissedOptionalVersionKey !==
          `${availableUpdate.versionName}_${availableUpdate.versionCode ?? 0}` && (
          <UpdateAvailableBanner
            release={availableUpdate}
            onUpdateNow={() => setIsUpdateModalOpen(true)}
            onUpdateLater={() => {
              setDismissedOptionalVersionKey(
                `${availableUpdate.versionName}_${availableUpdate.versionCode ?? 0}`
              );
            }}
          />
        )}

      <DailyStreakModal
        isOpen={showStreakModal}
        streak={streakSnapshot}
        onClose={() => setShowStreakModal(false)}
      />

      <DisplaySettingsModal
        isOpen={showDisplaySettings}
        onClose={() => setShowDisplaySettings(false)}
      />
    </>
  );
};

export const App: React.FC = () => (
  <AdaptiveDisplayProvider>
    <AppContent />
  </AdaptiveDisplayProvider>
);

export default App;
