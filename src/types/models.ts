import type { Timestamp } from 'firebase/firestore';
import {
  getPaperSubscriptionStatus,
  getQuizSubscriptionStatus,
} from '../utils/subscriptionUtils';

export type SubjectId =
  | 'maths'
  | 'science'
  | 'social_science'
  | 'english'
  | 'gujarati'
  | 'hindi'
  | 'sanskrit';

export type TstPracticeSubjectId = 'tst_paper_1' | 'tst_paper_2';

export type QuizSubjectId = SubjectId | TstPracticeSubjectId;

export function isTstPracticeSubjectId(id: string): id is TstPracticeSubjectId {
  return id === 'tst_paper_1' || id === 'tst_paper_2';
}

export type PaperUnlockKey =
  | 'maths'
  | 'science'
  | 'social_science'
  | 'gujarati'
  | 'english'
  | 'hindi'
  | 'sanskrit'
  | 'tst_9';

export type PaperCodeScopeId =
  | 'paper_maths'
  | 'paper_science'
  | 'paper_social_science'
  | 'paper_gujarati'
  | 'paper_english'
  | 'paper_hindi'
  | 'paper_sanskrit'
  | 'paper_std10_all'
  | 'paper_tst_9'
  | 'paper_all';

export type TstQuizScopeId = 'tst_quiz';

export type AccessScopeId = SubjectId | 'all' | TstQuizScopeId | PaperCodeScopeId;

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  mobileNumber: string; // "" until set, then "+91XXXXXXXXXX"
  mobileVerified: boolean; // Always false without real SMS OTP
  createdAt: Timestamp | null;
  lastLoginAt: Timestamp | null;
}

export function normalizeIndianMobile10(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function isValidIndianMobile10(digits10: string): boolean {
  return /^[0-9]{10}$/.test(digits10);
}

export function toIndianE164(input: string): string {
  const d10 = normalizeIndianMobile10(input);
  return isValidIndianMobile10(d10) ? `+91${d10}` : '';
}

export function formatIndianMobileDisplay(mobileNumber: string): string {
  const d10 = normalizeIndianMobile10(mobileNumber);
  if (!isValidIndianMobile10(d10)) return mobileNumber || '';
  return `+91 ${d10.slice(0, 5)} ${d10.slice(5)}`;
}

export interface StudentProfile {
  id: string;
  userId: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  standard: string;
  hasQuizAccess: boolean;
  paperGeneratorAccess?: boolean;
  redeemedCode: string;
  paymentStatus: 'none' | 'pending' | 'approved' | 'rejected';
  totalQuizzesTaken: number;
  bestScorePercent: number;
  unlockedSubjects: string[];
  unlockedPaperSubjects?: string[];
  quizSubscriptions?: Record<string, string[]>;
  paperSubscriptions?: Record<string, string[]>;
  paperDemoUsed?: string[];
  freeMockUsedSubjects?: string[];
  paymentRequestIds?: string[];
  activeDeviceId?: string;
  activeDeviceName?: string;
  dailyStreak?: number;
  longestStreak?: number;
  lastStreakDate?: string;
  todayQuizDate?: string;
  todayQuestionsCount?: number;
  streakHistoryDates?: string[];
  isReturningUser?: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AccessCodeUsedBy {
  uid: string;
  name: string;
  mobile: string;
  deviceInfo: string;
}

export interface AccessCode {
  id: string;
  code: string;
  requestId: string;
  userName: string;
  mobileNumber: string;
  amountRupees: number;
  batchName: string;
  status: 'unused' | 'used';
  isUsed: boolean;
  usedAt: Timestamp | null;
  usedBy: AccessCodeUsedBy | null;
  usedByUserId: string;
  usedByMobile: string;
  usedByName: string;
  source: 'book' | 'upi_payment';
  subjectId?: string;
  academicYear?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PaymentRequest {
  id: string;
  userId: string;
  studentName: string;
  mobileNumber: string;
  amountRupees: number;
  upiId: string;
  upiTransactionRef: string;
  utrNormalized: string;
  screenshotUrl: string;
  screenshotPath: string;
  screenshotBase64: string;
  status: 'pending' | 'approved' | 'rejected';
  assignedCode: string;
  adminNote: string;
  subjectId?: string;
  academicYear?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  subjectId: QuizSubjectId;
  subjectTitle: string;
  chapterTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeTakenSeconds: number;
  createdAt: Timestamp | null;
}

export type PolynomialGraphPattern =
  | 'Q01_X_EQ_PY_ONE_Y_TOUCH'
  | 'Q02_Y_EQ_PX_ONE_X_CROSS'
  | 'Q03_Y_EQ_PX_THREE_X_CROSS'
  | 'Q04_X_EQ_PY_ONE_Y_CROSS'
  | 'Q05_Y_EQ_PX_THREE_X_WAVE'
  | 'Q06_Y_EQ_PX_FOUR_X_WAVE'
  | 'Q07_Y_EQ_PX_TWO_X_PARABOLA'
  | 'Q08_X_EQ_PY_THREE_Y_WAVE'
  | 'Q09_Y_EQ_PX_ONE_X_TOUCH'
  | 'Q10_X_EQ_PY_ZERO_Y_LINE'
  | 'Q11_Y_EQ_PX_TWO_X_PARABOLA'
  | 'Q12_Y_EQ_PX_ONE_X_RIGHT_TOUCH';

export interface TapFillBlankSpec {
  options: string[];
  correctAnswer: string;
}

export interface MatchingColumnEntry {
  id: string;
  label: string;
  text: string;
}

export interface InteractiveMatchingSpec {
  header: string;
  colATitle: string;
  colBTitle: string;
  colA: MatchingColumnEntry[];
  colB: MatchingColumnEntry[];
  /** Maps each colA index (0..colA.length-1) to its correct colB index */
  correctMapping: number[];
}

export interface DualChoicePart {
  promptWord: string;
  options: string[];
  correctIndex: number;
}

export interface DualChoiceSpec {
  header: string;
  parts: DualChoicePart[];
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  graphPattern?: PolynomialGraphPattern;
  dataTable?: { headers: string[]; rows: string[][] };
  sourceLabel?: string;
  groupId?: string;
  questionMode?:
    | 'mcq'
    | 'true_false'
    | 'fill_blank'
    | 'matching'
    | 'dual_choice'
    | 'short_answer'
    | 'tap_fill_bank'
    | 'tap_fill_per_blank';
  marksWeight?: number;
  matchingSpec?: InteractiveMatchingSpec;
  dualChoiceSpec?: DualChoiceSpec;
  dialogueLines?: Array<{ speaker: string; text: string }>;
  blanks?: TapFillBlankSpec[];
  wordBank?: string[];
}

export interface QuizChapter {
  id: string;
  subjectId: QuizSubjectId;
  chapterNumber: string;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
  questionTypeLabel: string;
  isFreeUnlocked?: boolean;
  isMockTest?: boolean;
  folderGroupId?: string;
  folderGroupTitle?: string;
  folderGroupSubtitle?: string;
}

export interface QuizSubject {
  id: QuizSubjectId;
  title: string;
  englishSubtitle: string;
  description: string;
  imageUrl: string;
  accentHex: string;
  chapters: QuizChapter[];
}

export interface AppReleaseConfig {
  id: string;
  githubOwnerRepo: string;
  releaseNotes: string;
  latestVersionName?: string;
  latestVersionCode?: number;
  updateTitle?: string;
  apkDownloadUrl?: string;
  apkStoragePath?: string;
  apkFileName?: string;
  apkSizeBytes?: number;
  apkSha256?: string;
  signingCertSha256?: string;
  packageName?: string;
  isMandatory?: boolean;
  publishedByUid?: string;
  publishedAt?: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface GitHubReleaseInfo {
  tagName: string;
  versionName: string;
  versionCode?: number;
  releaseTitle: string;
  releaseNotes: string;
  apkDownloadUrl: string;
  htmlUrl: string;
  apkSizeBytes: number;
  apkSha256?: string;
  signingCertSha256?: string;
  packageName?: string;
  isMandatory?: boolean;
  source?: 'firebase' | 'github' | 'web_sw';
  isUpdateAvailable: boolean;
}

export interface AppReleaseRecord {
  id: string;
  versionName: string;
  versionCode: number;
  updateTitle: string;
  releaseNotes: string;
  apkDownloadUrl: string;
  apkStoragePath: string;
  apkFileName: string;
  apkSizeBytes: number;
  apkSha256: string;
  signingCertSha256: string;
  packageName: string;
  isMandatory: boolean;
  publishedByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface UpdateNotificationRecord {
  id: string;
  releaseId: string;
  appName: string;
  versionName: string;
  versionCode: number;
  title: string;
  body: string;
  isMandatory: boolean;
  apkDownloadUrl: string;
  targetRoute: 'app_update';
  pushDispatched: boolean;
  recipientCount: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface InstalledAppInfo {
  packageName: string;
  versionName: string;
  versionCode: number;
  signingCertSha256: string;
  signingCertSha1: string;
  canRequestPackageInstalls: boolean;
}

export interface InspectedApkMetadata {
  fileName: string;
  stagedFilePath: string;
  fileSizeBytes: number;
  packageName: string;
  versionName: string;
  versionCode: number;
  apkSha256: string;
  signingCertSha256: string;
  signingCertSha1: string;
  packageMatches: boolean;
  signatureMatches: boolean;
  isUpgradeOverInstalled: boolean;
}

export interface AppUpdateProgressEvent {
  status:
    | 'idle'
    | 'uploading'
    | 'downloading'
    | 'verifying'
    | 'permission_required'
    | 'permission_denied'
    | 'installing'
    | 'error';
  progressPercent: number;
  bytesTransferred?: number;
  bytesDownloaded?: number;
  totalBytes: number;
  message?: string;
}

export interface PublishAppUpdateInput {
  stagedFilePath?: string;
  file?: File | null;
  versionName: string;
  versionCode: number;
  updateTitle: string;
  releaseNotes: string;
  isMandatory: boolean;
  apkDownloadUrl?: string;
  apkStoragePath?: string;
  apkFileName?: string;
  apkSizeBytes?: number;
  apkSha256?: string;
  signingCertSha256?: string;
  packageName?: string;
  githubOwnerRepo?: string;
  onUploadProgress?: (pct: number, transferred: number, total: number) => void;
}

export interface ActionBanner {
  isError: boolean;
  message: string;
}

export const ALL_SUBJECT_IDS: SubjectId[] = [
  'maths',
  'science',
  'social_science',
  'english',
  'gujarati',
  'hindi',
  'sanskrit',
];

/** Core 3 Std 10 subjects: unlocking all 3 unlocks the remaining Std 10 subjects only (not TST). */
export const CORE_STD10_BUNDLE_SUBJECT_IDS: SubjectId[] = [
  'maths',
  'science',
  'social_science',
];

export const ALL_FREE_MOCK_SUBJECT_IDS: QuizSubjectId[] = [
  ...ALL_SUBJECT_IDS,
  'tst_paper_1',
  'tst_paper_2',
];

export const ALL_PAPER_UNLOCK_KEYS: PaperUnlockKey[] = [
  'maths',
  'science',
  'social_science',
  'gujarati',
  'english',
  'hindi',
  'sanskrit',
  'tst_9',
];

export const STD10_PAPER_UNLOCK_KEYS: PaperUnlockKey[] = [
  'maths',
  'science',
  'social_science',
  'gujarati',
  'english',
  'hindi',
  'sanskrit',
];

export const ALL_PAPER_CODE_SCOPES: PaperCodeScopeId[] = [
  'paper_maths',
  'paper_science',
  'paper_social_science',
  'paper_gujarati',
  'paper_english',
  'paper_hindi',
  'paper_sanskrit',
  'paper_std10_all',
  'paper_tst_9',
  'paper_all',
];

export const PRICE_SINGLE_SUBJECT = 49;
export const PRICE_ALL_SUBJECTS = 99;
export const PRICE_TST_QUIZ_BUNDLE = 99;
export const PRICE_PAPER_SINGLE = 49;
export const PRICE_PAPER_STD10_ALL = 149;
export const PRICE_PAPER_TST_BUNDLE = 99;
export const PRICE_PAPER_ALL = 125;

export function isPaperCodeScope(scope: string): scope is PaperCodeScopeId {
  return ALL_PAPER_CODE_SCOPES.includes(scope.trim().toLowerCase() as PaperCodeScopeId);
}

export function isTstQuizScope(scope: string): boolean {
  const clean = scope.trim().toLowerCase();
  return clean === 'tst_quiz' || clean === 'tst_paper_1' || clean === 'tst_paper_2';
}

export function isValidAccessScope(scope: string): scope is AccessScopeId {
  const clean = scope.trim().toLowerCase();
  return (
    clean === 'all' ||
    clean === 'tst_quiz' ||
    ALL_SUBJECT_IDS.includes(clean as SubjectId) ||
    ALL_PAPER_CODE_SCOPES.includes(clean as PaperCodeScopeId)
  );
}

export function paperCodeScopeToUnlockKey(
  scope: PaperCodeScopeId
): PaperUnlockKey | 'std10_all' | 'all' {
  switch (scope) {
    case 'paper_maths':
      return 'maths';
    case 'paper_science':
      return 'science';
    case 'paper_social_science':
      return 'social_science';
    case 'paper_gujarati':
      return 'gujarati';
    case 'paper_english':
      return 'english';
    case 'paper_hindi':
      return 'hindi';
    case 'paper_sanskrit':
      return 'sanskrit';
    case 'paper_std10_all':
      return 'std10_all';
    case 'paper_tst_9':
      return 'tst_9';
    case 'paper_all':
      return 'all';
  }
}

export function getPaperUnlockKeyForSubject(paperSubjectId: string): PaperUnlockKey {
  const clean = paperSubjectId.trim().toLowerCase();
  if (clean === 'tst_paper_1' || clean === 'tst_paper_2' || clean === 'tst_9') {
    return 'tst_9';
  }
  if (
    clean === 'maths' ||
    clean === 'science' ||
    clean === 'social_science' ||
    clean === 'gujarati' ||
    clean === 'english' ||
    clean === 'hindi' ||
    clean === 'sanskrit'
  ) {
    return clean;
  }
  return 'maths';
}

export function getPaperCodeScopeForSubject(paperSubjectId: string): PaperCodeScopeId {
  const clean = paperSubjectId.trim().toLowerCase();
  if (clean === 'std10_all' || clean === 'paper_std10_all') return 'paper_std10_all';
  const key = getPaperUnlockKeyForSubject(clean);
  return `paper_${key}` as PaperCodeScopeId;
}

export function getPaperPriceInr(subjectOrKey: string): number {
  const clean = subjectOrKey.trim().toLowerCase();
  if (clean === 'paper_std10_all' || clean === 'std10_all') return PRICE_PAPER_STD10_ALL;
  if (clean === 'paper_all' || clean === 'all') return PRICE_PAPER_ALL;
  if (clean === 'tst_9' || clean === 'paper_tst_9' || clean === 'tst_paper_1' || clean === 'tst_paper_2') {
    return PRICE_PAPER_TST_BUNDLE;
  }
  return PRICE_PAPER_SINGLE;
}

export function getPaperUnlockDisplayName(
  key: PaperUnlockKey | 'std10_all' | 'all',
  lang: 'gu' | 'en' = 'gu'
): string {
  if (lang === 'en') {
    switch (key) {
      case 'maths':
        return 'Std 10 Maths Paper';
      case 'science':
        return 'Std 10 Science Paper';
      case 'social_science':
        return 'Std 10 Social Science Paper';
      case 'gujarati':
        return 'Std 10 Gujarati Paper';
      case 'english':
        return 'Std 10 English Paper';
      case 'hindi':
        return 'Std 10 Hindi Paper';
      case 'sanskrit':
        return 'Std 10 Sanskrit Paper';
      case 'std10_all':
        return 'All Std 10 Papers (7 Subjects)';
      case 'tst_9':
        return 'Std 9 TST Papers (1 & 2)';
      case 'all':
        return 'All Papers (Std 10 + Std 9 TST)';
    }
  }
  switch (key) {
    case 'maths':
      return 'ધો.10 ગણિત પેપર';
    case 'science':
      return 'ધો.10 વિજ્ઞાન પેપર';
    case 'social_science':
      return 'ધો.10 સામાજિક વિજ્ઞાન પેપર';
    case 'gujarati':
      return 'ધો.10 ગુજરાતી પેપર';
    case 'english':
      return 'ધો.10 English પેપર';
    case 'hindi':
      return 'ધો.10 હિન્દી પેપર';
    case 'sanskrit':
      return 'ધો.10 સંસ્કૃત પેપર';
    case 'std10_all':
      return 'ધો.10 ના બધા પેપર (7 વિષય)';
    case 'tst_9':
      return 'ધો.9 TST પેપર (1 અને 2)';
    case 'all':
      return 'બધા પેપર (ધો.10 + ધો.9 TST)';
  }
}

export function getFixedPlanPrice(subjectId: string): number {
  const clean = subjectId.trim().toLowerCase();
  if (clean === 'paper_std10_all') return PRICE_PAPER_STD10_ALL;
  if (clean === 'paper_all') return PRICE_PAPER_ALL;
  if (clean === 'paper_tst_9') return PRICE_PAPER_TST_BUNDLE;
  if (isPaperCodeScope(clean)) return PRICE_PAPER_SINGLE;
  if (clean === 'tst_quiz' || clean === 'tst_paper_1' || clean === 'tst_paper_2') {
    return PRICE_TST_QUIZ_BUNDLE;
  }
  return clean === 'all' ? PRICE_ALL_SUBJECTS : PRICE_SINGLE_SUBJECT;
}

export function getSubjectDisplayName(subjectId: string, lang: 'gu' | 'en' = 'gu'): string {
  const clean = subjectId.trim().toLowerCase();
  if (clean === 'paper_maths') return getPaperUnlockDisplayName('maths', lang);
  if (clean === 'paper_science') return getPaperUnlockDisplayName('science', lang);
  if (clean === 'paper_social_science') return getPaperUnlockDisplayName('social_science', lang);
  if (clean === 'paper_gujarati') return getPaperUnlockDisplayName('gujarati', lang);
  if (clean === 'paper_english') return getPaperUnlockDisplayName('english', lang);
  if (clean === 'paper_hindi') return getPaperUnlockDisplayName('hindi', lang);
  if (clean === 'paper_sanskrit') return getPaperUnlockDisplayName('sanskrit', lang);
  if (clean === 'paper_std10_all' || clean === 'std10_all') return getPaperUnlockDisplayName('std10_all', lang);
  if (clean === 'paper_tst_9' || clean === 'tst_9') return getPaperUnlockDisplayName('tst_9', lang);
  if (clean === 'paper_all') return getPaperUnlockDisplayName('all', lang);
  if (clean === 'tst_quiz') {
    return lang === 'en' ? 'Std 9 TST Practice (Paper 1 & 2)' : 'ધો.9 TST પ્રેક્ટિસ (1 & 2)';
  }
  if (clean === 'tst_paper_1') return lang === 'en' ? 'Std 9 TST Paper 1' : 'ધો.9 TST પેપર 1';
  if (clean === 'tst_paper_2') return lang === 'en' ? 'Std 9 TST Paper 2' : 'ધો.9 TST પેપર 2';

  if (lang === 'en') {
    switch (clean) {
      case 'maths':
        return 'Mathematics';
      case 'science':
        return 'Science';
      case 'social_science':
        return 'Social Science';
      case 'english':
        return 'English';
      case 'gujarati':
        return 'Gujarati';
      case 'hindi':
        return 'Hindi';
      case 'sanskrit':
        return 'Sanskrit';
      default:
        return 'All Subjects';
    }
  }
  switch (clean) {
    case 'maths':
      return 'ગણિત';
    case 'science':
      return 'વિજ્ઞાન';
    case 'social_science':
      return 'સામાજિક વિજ્ઞાન';
    case 'english':
      return 'English (અંગ્રેજી)';
    case 'gujarati':
      return 'ગુજરાતી';
    case 'hindi':
      return 'હિન્દી';
    case 'sanskrit':
      return 'સંસ્કૃત';
    default:
      return 'બધા વિષયો';
  }
}

export function getDefaultPrefix(subjectId: string): string {
  switch (subjectId.trim().toLowerCase()) {
    case 'paper_maths':
      return 'PMT';
    case 'paper_science':
      return 'PSC';
    case 'paper_social_science':
      return 'PSS';
    case 'paper_gujarati':
      return 'PGJ';
    case 'paper_english':
      return 'PEN';
    case 'paper_hindi':
      return 'PHN';
    case 'paper_sanskrit':
      return 'PSK';
    case 'paper_std10_all':
      return 'P10';
    case 'paper_tst_9':
      return 'TST';
    case 'paper_all':
      return 'PAL';
    case 'tst_quiz':
    case 'tst_paper_1':
    case 'tst_paper_2':
      return 'TQZ';
    case 'maths':
      return 'MAT';
    case 'science':
      return 'SCI';
    case 'social_science':
      return 'SOC';
    case 'english':
      return 'ENG';
    case 'gujarati':
      return 'GUJ';
    case 'hindi':
      return 'HIN';
    case 'sanskrit':
      return 'SKT';
    default:
      return 'ALL';
  }
}

export function resolveCodeSubjectId(
  code: string,
  batchName: string,
  explicitSubjectId = ''
): AccessScopeId {
  const normalizedExplicit = explicitSubjectId.trim().toLowerCase();
  if (normalizedExplicit === 'all') {
    return 'all';
  }
  if (
    normalizedExplicit === 'tst_quiz' ||
    normalizedExplicit === 'tst_paper_1' ||
    normalizedExplicit === 'tst_paper_2'
  ) {
    return 'tst_quiz';
  }
  if (isPaperCodeScope(normalizedExplicit)) {
    return normalizedExplicit;
  }
  if (
    normalizedExplicit === 'maths' ||
    normalizedExplicit === 'science' ||
    normalizedExplicit === 'social_science' ||
    normalizedExplicit === 'english' ||
    normalizedExplicit === 'gujarati' ||
    normalizedExplicit === 'hindi' ||
    normalizedExplicit === 'sanskrit'
  ) {
    return normalizedExplicit;
  }
  const upperCode = code.trim().toUpperCase();
  if (upperCode.startsWith('PMT')) return 'paper_maths';
  if (upperCode.startsWith('PSC')) return 'paper_science';
  if (upperCode.startsWith('PSS')) return 'paper_social_science';
  if (upperCode.startsWith('PGJ')) return 'paper_gujarati';
  if (upperCode.startsWith('PEN')) return 'paper_english';
  if (upperCode.startsWith('PHN')) return 'paper_hindi';
  if (upperCode.startsWith('PSK')) return 'paper_sanskrit';
  if (upperCode.startsWith('P10')) return 'paper_std10_all';
  if (upperCode.startsWith('TST')) return 'paper_tst_9';
  if (upperCode.startsWith('PAL')) return 'paper_all';
  if (upperCode.startsWith('TQZ')) return 'tst_quiz';

  if (upperCode.startsWith('MAT') || upperCode.startsWith('MTH')) return 'maths';
  if (upperCode.startsWith('SCI')) return 'science';
  if (upperCode.startsWith('SOC') || upperCode.startsWith('SS-')) return 'social_science';
  if (upperCode.startsWith('ENG')) return 'english';
  if (upperCode.startsWith('GUJ')) return 'gujarati';
  if (upperCode.startsWith('HIN')) return 'hindi';
  if (upperCode.startsWith('SKT')) return 'sanskrit';
  if (upperCode.startsWith('ALL')) return 'all';

  const cleanBatch = batchName.trim().toLowerCase();
  if (
    cleanBatch.includes('tst') &&
    (cleanBatch.includes('quiz') || cleanBatch.includes('practice') || cleanBatch.includes('પ્રેક્ટિસ') || cleanBatch.includes('ક્વિઝ'))
  ) {
    return 'tst_quiz';
  }
  if (cleanBatch.includes('tst')) return 'paper_tst_9';
  if (
    (cleanBatch.includes('ધો.10') || cleanBatch.includes('std 10')) &&
    (cleanBatch.includes('બધા પેપર') || cleanBatch.includes('all std 10 papers'))
  ) {
    return 'paper_std10_all';
  }
  if (cleanBatch.includes('ગણિત') || cleanBatch.includes('maths') || cleanBatch.includes('math')) {
    return 'maths';
  }
  if (cleanBatch.includes('સામાજિક') || cleanBatch.includes('social')) {
    return 'social_science';
  }
  if (
    cleanBatch.includes('અંગ્રેજી') ||
    cleanBatch.includes('अंग्रेजी') ||
    cleanBatch.includes('english')
  ) {
    return 'english';
  }
  if (cleanBatch.includes('ગુજરાતી') || cleanBatch.includes('gujarati')) {
    return 'gujarati';
  }
  if (
    cleanBatch.includes('હિન્દી') ||
    cleanBatch.includes('हिन्दी') ||
    cleanBatch.includes('हिंदी') ||
    cleanBatch.includes('hindi')
  ) {
    return 'hindi';
  }
  if (
    cleanBatch.includes('સંસ્કૃત') ||
    cleanBatch.includes('संस्कृत') ||
    cleanBatch.includes('sanskrit')
  ) {
    return 'sanskrit';
  }
  if (cleanBatch.includes('વિજ્ઞાન') || cleanBatch.includes('science')) {
    return 'science';
  }
  return 'all';
}

const PAYMENT_SUBJECT_TAG_REGEX =
  /^\[SUB:(maths|science|social_science|english|gujarati|hindi|sanskrit|tst_quiz|all)\]\s*\|?\s*/i;

export function encodePaymentRefWithSubject(rawUpiRef: string, subjectId: string): string {
  const cleanInput = subjectId.trim().toLowerCase();
  const cleanSub =
    cleanInput === 'tst_quiz' || cleanInput === 'tst_paper_1' || cleanInput === 'tst_paper_2'
      ? 'tst_quiz'
      : ALL_SUBJECT_IDS.includes(cleanInput as SubjectId)
        ? cleanInput
        : 'all';
  const cleanRef = rawUpiRef.replace(PAYMENT_SUBJECT_TAG_REGEX, '').trim();
  const tagged = cleanRef.length > 0 ? `[SUB:${cleanSub}] ${cleanRef}` : `[SUB:${cleanSub}]`;
  return tagged.slice(0, 60);
}

export function resolvePaymentSubjectId(req: PaymentRequest): AccessScopeId {
  const normalizedExplicit = (req.subjectId || '').trim().toLowerCase();
  if (
    normalizedExplicit === 'tst_quiz' ||
    normalizedExplicit === 'tst_paper_1' ||
    normalizedExplicit === 'tst_paper_2'
  ) {
    return 'tst_quiz';
  }
  if (isPaperCodeScope(normalizedExplicit)) {
    return normalizedExplicit;
  }
  if (ALL_SUBJECT_IDS.includes(normalizedExplicit as SubjectId)) {
    return normalizedExplicit as SubjectId;
  }
  const match = req.upiTransactionRef.match(PAYMENT_SUBJECT_TAG_REGEX);
  if (match) {
    const tagged = match[1].toLowerCase();
    if (tagged === 'tst_quiz') return 'tst_quiz';
    if (ALL_SUBJECT_IDS.includes(tagged as SubjectId)) return tagged as SubjectId;
    if (tagged === 'all') return 'all';
  }
  if (req.assignedCode.trim().length > 0) {
    return resolveCodeSubjectId(req.assignedCode, '', '');
  }
  return 'all';
}

export function displayPaymentTransactionRef(req: PaymentRequest): string {
  const cleaned = req.upiTransactionRef.replace(PAYMENT_SUBJECT_TAG_REGEX, '').trim();
  if (
    !cleaned ||
    cleaned.startsWith('SS-') ||
    cleaned === 'SCREENSHOT' ||
    cleaned === 'SCREENSHOT_ONLY'
  ) {
    return '';
  }
  return cleaned;
}

export function studentHasAccessToSubject(
  student: StudentProfile,
  subjectId: QuizSubjectId
): boolean {
  return getQuizSubscriptionStatus(student, subjectId).state === 'active';
}

export function hasUnlockedQuizSubject(
  unlockedSubjects: string[],
  subjectId: QuizSubjectId,
  isAdmin = false
): boolean {
  if (isAdmin) return true;
  if (isTstPracticeSubjectId(subjectId)) {
    return unlockedSubjects.includes('tst_quiz') || unlockedSubjects.includes(subjectId);
  }
  return (
    unlockedSubjects.includes('all') ||
    unlockedSubjects.includes(subjectId) ||
    CORE_STD10_BUNDLE_SUBJECT_IDS.every((s) => unlockedSubjects.includes(s))
  );
}

export function studentHasPaperAccess(
  student: StudentProfile | null | undefined,
  paperSubjectId: string,
  isAdmin = false
): boolean {
  if (isAdmin) return true;
  if (!student) return false;
  return getPaperSubscriptionStatus(student, paperSubjectId).state === 'active';
}

export function studentHasAllPapersUnlocked(
  student: StudentProfile | null | undefined,
  isAdmin = false
): boolean {
  if (isAdmin) return true;
  if (!student) return false;
  return getPaperSubscriptionStatus(student, 'all').state === 'active';
}

export function studentHasUsedGlobalPaperDemo(
  student: StudentProfile | null | undefined
): boolean {
  return (student?.paperDemoUsed?.length ?? 0) > 0;
}

export function studentHasPaperDemoAvailable(
  student: StudentProfile | null | undefined,
  paperSubjectId?: string,
  isAdmin = false
): boolean {
  if (isAdmin) return false;
  if (!paperSubjectId) return false;
  if (studentHasPaperAccess(student, paperSubjectId, isAdmin)) return false;
  const cleanId = paperSubjectId.trim().toLowerCase();
  const used = (student?.paperDemoUsed ?? []).map((x) => x.trim().toLowerCase());
  return !used.includes(cleanId);
}

export type AdminNotificationCategory =
  | 'registration'
  | 'login'
  | 'payment'
  | 'code_redeem'
  | 'quiz_activity'
  | 'data_update'
  | 'admin_chat'
  | 'book_order';

export type AdminNotificationRoute =
  | 'admin_requests'
  | 'admin_codes'
  | 'admin_students'
  | 'admin_updates'
  | 'admin_notifications'
  | 'admin_customer_orders';

export type PushBroadcastCategory = 'admin_message' | 'exam_notice' | 'app_update';

export type PushBroadcastTargetRoute =
  | 'home'
  | 'mock_test'
  | 'app_update'
  | 'subject_maths'
  | 'subject_science'
  | 'subject_social_science'
  | 'subject_english'
  | 'subject_gujarati'
  | 'subject_hindi'
  | 'subject_sanskrit';

export interface PushBroadcastRecord {
  id: string;
  category: PushBroadcastCategory;
  title: string;
  body: string;
  targetRoute: PushBroadcastTargetRoute;
  referenceId: string;
  senderUid: string;
  senderName: string;
  pushDispatched: boolean;
  recipientCount: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SendPushBroadcastInput {
  category: PushBroadcastCategory;
  title: string;
  body: string;
  targetRoute: PushBroadcastTargetRoute;
  referenceId?: string;
}

export type AdminDeepLinkRoute =
  | AdminNotificationRoute
  | 'admin_chat'
  | 'app_update'
  | PushBroadcastTargetRoute;

export interface AdminNotificationPrefs {
  registrations: boolean;
  logins: boolean;
  payments: boolean;
  codeRedemptions: boolean;
  quizActivity: boolean;
  dataUpdates: boolean;
  adminChat: boolean;
}

export const DEFAULT_ADMIN_NOTIFICATION_PREFS: AdminNotificationPrefs = {
  registrations: true,
  logins: true,
  payments: true,
  codeRedemptions: true,
  quizActivity: true,
  dataUpdates: true,
  adminChat: true,
};

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
  role: 'super_admin' | 'admin';
  isActive: boolean;
  notificationPrefs: AdminNotificationPrefs;
  fcmTokenRegistered?: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AdminInvite {
  email: string;
  displayName: string;
  addedByUid: string;
  createdAt: Timestamp | null;
}

export interface AdminNotificationItem {
  id: string;
  category: AdminNotificationCategory;
  title: string;
  body: string;
  actorName: string;
  actorMobile: string;
  actorId: string;
  targetRoute: AdminNotificationRoute;
  referenceId: string;
  isRead: boolean;
  readBy: string[];
  pushDispatched: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type ChatMessageStatus = 'sent' | 'delivered' | 'read';

export interface AdminChatParticipantMeta {
  displayName: string;
  photoUrl: string;
}

export interface AdminChatThread {
  id: string;
  participants: string[];
  participantMeta: Record<string, AdminChatParticipantMeta>;
  lastMessageText: string;
  lastMessageSenderUid: string;
  lastMessageSenderName: string;
  lastMessageStatus: ChatMessageStatus;
  lastMessageAt: Timestamp | null;
  unreadCounts: Record<string, number>;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AdminChatMessage {
  id: string;
  chatId: string;
  senderUid: string;
  senderName: string;
  senderPhotoUrl: string;
  recipientUid: string;
  participantUids: string[];
  text: string;
  status: ChatMessageStatus;
  deliveredAt: Timestamp | null;
  readAt: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AdminDeepLinkPayload {
  targetRoute: AdminDeepLinkRoute;
  category?: AdminNotificationCategory | string;
  actorName?: string;
  actorMobile?: string;
  chatId?: string;
  senderUid?: string;
  notifId?: string;
  referenceId?: string;
  broadcastId?: string;
  broadcastCategory?: PushBroadcastCategory | string;
  broadcastTitle?: string;
  broadcastBody?: string;
  versionName?: string;
  versionCode?: number;
  updateTitle?: string;
  releaseNotes?: string;
  apkDownloadUrl?: string;
  isMandatory?: boolean;
}

export interface AdminFocusedTarget {
  tab:
    | 'requests'
    | 'customer_orders'
    | 'book_orders'
    | 'all_codes'
    | 'used_codes'
    | 'students'
    | 'notifications'
    | 'chat'
    | 'updates';
  referenceId?: string;
  actorName?: string;
  actorMobile?: string;
  category?: string;
  title?: string;
  body?: string;
  notifId?: string;
}

export type BookOrderSubject = 'maths' | 'science' | 'social_science' | 'combo';

export type BookOrderPaymentStatus = 'pending' | 'done';

export interface BookOrder {
  id: string;
  customerName: string;
  subject: BookOrderSubject;
  unitPrice: number;
  quantity: number;
  totalAmount: number;
  paymentStatus: BookOrderPaymentStatus;
  createdByUid: string;
  createdByName?: string;
  createdByEmail?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface BookStockInventory {
  maths: number;
  science: number;
  social_science: number;
  updatedByUid?: string;
  updatedAt?: Timestamp | null;
}

export type BookStockMap = Record<string, BookStockInventory>;

export interface SaveBookOrderInput {
  id?: string;
  customerName: string;
  subject: BookOrderSubject;
  unitPrice: number;
  quantity: number;
  paymentStatus: BookOrderPaymentStatus;
  createdByName?: string;
}

export const DEFAULT_BOOK_STOCK: BookStockInventory = {
  maths: 350,
  science: 350,
  social_science: 300,
};

export type CustomerBookOrderStatus =
  | 'pending'
  | 'shipped'
  | 'completed'
  | 'cancelled'
  | 'query';

export interface CustomerBookOrderTrackingInput {
  courierName?: string;
  trackingId?: string;
  trackingUrl?: string;
}

export interface CustomerBookOrder {
  id: string;
  userId: string;
  customerName: string;
  mobileNumber: string;
  address: string;
  pincode: string;
  mathsQty: number;
  scienceQty: number;
  ssQty: number;
  gujaratiVyakaranQty: number;
  comboQty: number;
  autoComboCount: number;
  totalCombos: number;
  remainingMaths: number;
  remainingScience: number;
  remainingSs: number;
  totalBookUnits: number;
  totalAmount: number;
  status: CustomerBookOrderStatus;
  customStatus?: string;
  courierName?: string;
  trackingId?: string;
  trackingUrl?: string;
  shippedAt?: Timestamp | null;
  source?: 'app' | 'website';
  adminNote?: string;
  completedAt?: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CreateCustomerBookOrderInput {
  customerName: string;
  mobileNumber: string;
  address: string;
  pincode: string;
  mathsQty: number;
  scienceQty: number;
  ssQty: number;
  gujaratiVyakaranQty: number;
  comboQty: number;
  totalAmount: number;
}
