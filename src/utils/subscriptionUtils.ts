import type { PaperUnlockKey, QuizSubjectId, StudentProfile, SubjectId } from '../types/models';

const SUB_ALL_SUBJECT_IDS: SubjectId[] = [
  'maths',
  'science',
  'social_science',
  'english',
  'gujarati',
  'hindi',
  'sanskrit',
];

const SUB_CORE_STD10_IDS: SubjectId[] = ['maths', 'science', 'social_science'];

const SUB_STD10_PAPER_KEYS: PaperUnlockKey[] = [
  'maths',
  'science',
  'social_science',
  'gujarati',
  'english',
  'hindi',
  'sanskrit',
];

const SUB_ALL_PAPER_KEYS: PaperUnlockKey[] = [...SUB_STD10_PAPER_KEYS, 'tst_9'];

function isTstPracticeId(id: string): boolean {
  return id === 'tst_paper_1' || id === 'tst_paper_2';
}

function toPaperKey(paperSubjectId: string): PaperUnlockKey {
  const clean = paperSubjectId.trim().toLowerCase();
  if (clean === 'tst_paper_1' || clean === 'tst_paper_2' || clean === 'tst_9') return 'tst_9';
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

export type AcademicYearId = `${number}-${string}`;

/** Legacy unlocks granted before the academic-year subscription rollout default to 2026-27 (ends 31 May 2027). */
export const LEGACY_DEFAULT_ACADEMIC_YEAR: AcademicYearId = '2026-27';

export type SubscriptionMap = Record<string, string[]>;

export type SubscriptionState = 'active' | 'upcoming' | 'expired' | 'none';

export interface SubscriptionStatusInfo {
  state: SubscriptionState;
  academicYear?: AcademicYearId;
  startLabelGu?: string;
  endLabelGu?: string;
  startLabelEn?: string;
  endLabelEn?: string;
}

export interface AcademicYearBounds {
  id: AcademicYearId;
  startYear: number;
  endYear: number;
  startLabelGu: string;
  endLabelGu: string;
  startLabelEn: string;
  endLabelEn: string;
}

const ACADEMIC_YEAR_REGEX = /^([0-9]{4})-([0-9]{2})$/;

export function formatAcademicYearId(startYear: number): AcademicYearId {
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endShort}` as AcademicYearId;
}

export function parseAcademicYearStart(yearId: string | null | undefined): number | null {
  if (!yearId) return null;
  const match = ACADEMIC_YEAR_REGEX.exec(yearId.trim());
  if (!match) return null;
  const startYear = Number(match[1]);
  const endShort = Number(match[2]);
  if (!Number.isFinite(startYear) || startYear < 2020 || startYear > 2099) return null;
  if ((startYear + 1) % 100 !== endShort) return null;
  return startYear;
}

export function isValidAcademicYear(yearId: string | null | undefined): yearId is AcademicYearId {
  return parseAcademicYearStart(yearId) !== null;
}

export function normalizeAcademicYear(
  yearId: string | null | undefined,
  fallbackNow: Date = new Date()
): AcademicYearId {
  const trimmed = (yearId ?? '').trim();
  if (isValidAcademicYear(trimmed)) return trimmed;
  return getCurrentAcademicYear(fallbackNow);
}

/**
 * Returns year, month (1..12), day (1..31) in India Standard Time (UTC+5:30).
 * Uses fixed UTC+05:30 offset (India has no DST) so it behaves identically on every device/WebView.
 */
export function getIstCalendarParts(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
} {
  const istMs = now.getTime() + 330 * 60 * 1000;
  const ist = new Date(istMs);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth() + 1,
    day: ist.getUTCDate(),
  };
}

/**
 * Academic year runs 1 June YYYY -> 31 May (YYYY+1).
 * - June..December of year Y => "Y-(Y+1)" (ends 31 May Y+1)
 * - January..May of year Y   => "(Y-1)-Y" (ends 31 May Y)
 */
export function getCurrentAcademicYear(now: Date = new Date()): AcademicYearId {
  const { year, month } = getIstCalendarParts(now);
  const startYear = month >= 6 ? year : year - 1;
  return formatAcademicYearId(startYear);
}

export function getNextAcademicYear(now: Date = new Date()): AcademicYearId {
  const currentStart = parseAcademicYearStart(getCurrentAcademicYear(now)) ?? 2026;
  return formatAcademicYearId(currentStart + 1);
}

/**
 * March (3) and April (4) trigger the Current vs Next Academic Year prompt.
 */
export function isMarchOrApril(now: Date = new Date()): boolean {
  const { month } = getIstCalendarParts(now);
  return month === 3 || month === 4;
}

export function getAcademicYearBounds(yearId: string): AcademicYearBounds {
  const startYear = parseAcademicYearStart(yearId) ?? 2026;
  const endYear = startYear + 1;
  const id = formatAcademicYearId(startYear);
  return {
    id,
    startYear,
    endYear,
    startLabelGu: `1 જૂન ${startYear}`,
    endLabelGu: `31 મે ${endYear}`,
    startLabelEn: `1 June ${startYear}`,
    endLabelEn: `31 May ${endYear}`,
  };
}

export function compareAcademicYears(a: string, b: string): number {
  const sa = parseAcademicYearStart(a) ?? 0;
  const sb = parseAcademicYearStart(b) ?? 0;
  return sa - sb;
}

export function sanitizeSubscriptionMap(raw: unknown): SubscriptionMap | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const result: SubscriptionMap = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const cleanKey = key.trim().toLowerCase();
    if (!cleanKey) continue;
    if (Array.isArray(val)) {
      const years = Array.from(
        new Set(
          val
            .map((v) => String(v ?? '').trim())
            .filter((v) => isValidAcademicYear(v))
        )
      ).sort(compareAcademicYears);
      if (years.length > 0) {
        result[cleanKey] = years.slice(-8);
      }
    }
  }
  return result;
}

export function seedLegacyQuizSubscriptions(
  student: Pick<StudentProfile, 'hasQuizAccess' | 'unlockedSubjects' | 'quizSubscriptions'> | null | undefined
): SubscriptionMap {
  if (!student) return {};
  if (student.quizSubscriptions !== undefined) {
    const copy: SubscriptionMap = {};
    for (const [k, years] of Object.entries(student.quizSubscriptions)) {
      const clean = years.filter((y) => isValidAcademicYear(y));
      if (clean.length > 0) copy[k] = Array.from(new Set(clean)).sort(compareAcademicYears);
    }
    return copy;
  }
  const seeded: SubscriptionMap = {};
  const unlocked = Array.isArray(student.unlockedSubjects) ? student.unlockedSubjects : [];
  if (student.hasQuizAccess || unlocked.includes('all')) {
    seeded.all = [LEGACY_DEFAULT_ACADEMIC_YEAR];
  }
  for (const sub of unlocked) {
    const clean = sub.trim().toLowerCase();
    if (!clean) continue;
    seeded[clean] = [LEGACY_DEFAULT_ACADEMIC_YEAR];
  }
  return seeded;
}

export function seedLegacyPaperSubscriptions(
  student:
    | Pick<StudentProfile, 'paperGeneratorAccess' | 'unlockedPaperSubjects' | 'paperSubscriptions'>
    | null
    | undefined
): SubscriptionMap {
  if (!student) return {};
  if (student.paperSubscriptions !== undefined) {
    const copy: SubscriptionMap = {};
    for (const [k, years] of Object.entries(student.paperSubscriptions)) {
      const clean = years.filter((y) => isValidAcademicYear(y));
      if (clean.length > 0) copy[k] = Array.from(new Set(clean)).sort(compareAcademicYears);
    }
    return copy;
  }
  const seeded: SubscriptionMap = {};
  if (Array.isArray(student.unlockedPaperSubjects)) {
    for (const key of student.unlockedPaperSubjects) {
      const clean = key.trim().toLowerCase();
      if (!clean) continue;
      seeded[clean] = [LEGACY_DEFAULT_ACADEMIC_YEAR];
    }
  } else if (student.paperGeneratorAccess) {
    seeded.all = [LEGACY_DEFAULT_ACADEMIC_YEAR];
  }
  return seeded;
}

export function addSubscriptionYear(
  existing: SubscriptionMap,
  scopeKey: string,
  academicYear: AcademicYearId
): SubscriptionMap {
  const cleanKey = scopeKey.trim().toLowerCase();
  const next: SubscriptionMap = {};
  for (const [k, years] of Object.entries(existing)) {
    next[k] = [...years];
  }
  const current = new Set(next[cleanKey] ?? []);
  current.add(academicYear);
  next[cleanKey] = Array.from(current).sort(compareAcademicYears).slice(-8);
  return next;
}

export function mergeSubscriptionMaps(
  remote: SubscriptionMap | undefined,
  local: SubscriptionMap | undefined
): SubscriptionMap | undefined {
  if (remote === undefined && local === undefined) return undefined;
  const merged: SubscriptionMap = {};
  const keys = new Set([
    ...Object.keys(remote ?? {}),
    ...Object.keys(local ?? {}),
  ]);
  for (const key of keys) {
    const combined = Array.from(
      new Set([...(remote?.[key] ?? []), ...(local?.[key] ?? [])].filter((y) => isValidAcademicYear(y)))
    ).sort(compareAcademicYears);
    if (combined.length > 0) {
      merged[key] = combined.slice(-8);
    }
  }
  return merged;
}

function resolveYearsToStatus(years: string[], now: Date = new Date()): SubscriptionStatusInfo {
  const validYears = Array.from(new Set(years.filter((y) => isValidAcademicYear(y)))).sort(
    compareAcademicYears
  );
  if (validYears.length === 0) {
    return { state: 'none' };
  }
  const currentYear = getCurrentAcademicYear(now);
  const currentStart = parseAcademicYearStart(currentYear) ?? 2026;

  if (validYears.includes(currentYear)) {
    const bounds = getAcademicYearBounds(currentYear);
    return {
      state: 'active',
      academicYear: bounds.id,
      startLabelGu: bounds.startLabelGu,
      endLabelGu: bounds.endLabelGu,
      startLabelEn: bounds.startLabelEn,
      endLabelEn: bounds.endLabelEn,
    };
  }

  const upcomingYears = validYears.filter((y) => (parseAcademicYearStart(y) ?? 0) > currentStart);
  if (upcomingYears.length > 0) {
    const earliestUpcoming = upcomingYears[0];
    const bounds = getAcademicYearBounds(earliestUpcoming);
    return {
      state: 'upcoming',
      academicYear: bounds.id,
      startLabelGu: bounds.startLabelGu,
      endLabelGu: bounds.endLabelGu,
      startLabelEn: bounds.startLabelEn,
      endLabelEn: bounds.endLabelEn,
    };
  }

  const latestExpired = validYears[validYears.length - 1];
  const bounds = getAcademicYearBounds(latestExpired);
  return {
    state: 'expired',
    academicYear: bounds.id,
    startLabelGu: bounds.startLabelGu,
    endLabelGu: bounds.endLabelGu,
    startLabelEn: bounds.startLabelEn,
    endLabelEn: bounds.endLabelEn,
  };
}

/**
 * Collects all academic years granting quiz access for a specific subject.
 * - For TST (`tst_paper_1`, `tst_paper_2`): checks `tst_quiz` and the subject ID itself.
 * - For Std 10 subjects: checks `all`, the subject ID, and any academic year where all 3 core Std 10 subjects (maths, science, social_science) are unlocked.
 */
export function getQuizSubscriptionStatus(
  student:
    | Pick<StudentProfile, 'hasQuizAccess' | 'unlockedSubjects' | 'quizSubscriptions'>
    | null
    | undefined,
  subjectId: QuizSubjectId | 'all' | 'tst_quiz',
  now: Date = new Date()
): SubscriptionStatusInfo {
  if (!student) return { state: 'none' };
  const map = seedLegacyQuizSubscriptions(student);
  const candidateYears: string[] = [];

  if (subjectId === 'tst_quiz' || isTstPracticeId(subjectId)) {
    candidateYears.push(...(map.tst_quiz ?? []), ...(map[subjectId] ?? []));
    return resolveYearsToStatus(candidateYears, now);
  }

  if (subjectId === 'all') {
    candidateYears.push(...(map.all ?? []));
    // Also check years where all 3 core Std 10 subjects are unlocked
    const coreSets = SUB_CORE_STD10_IDS.map((s) => new Set(map[s] ?? []));
    for (const yr of coreSets[0]) {
      if (coreSets.every((set) => set.has(yr))) {
        candidateYears.push(yr);
      }
    }
    return resolveYearsToStatus(candidateYears, now);
  }

  candidateYears.push(...(map.all ?? []), ...(map[subjectId] ?? []));
  // Check core 3 Std 10 bundle for each academic year
  const coreSets = SUB_CORE_STD10_IDS.map((s) => new Set(map[s] ?? []));
  for (const yr of coreSets[0]) {
    if (coreSets.every((set) => set.has(yr))) {
      candidateYears.push(yr);
    }
  }
  return resolveYearsToStatus(candidateYears, now);
}

export function getPaperSubscriptionStatus(
  student:
    | Pick<StudentProfile, 'paperGeneratorAccess' | 'unlockedPaperSubjects' | 'paperSubscriptions'>
    | null
    | undefined,
  paperSubjectId: string,
  now: Date = new Date()
): SubscriptionStatusInfo {
  if (!student) return { state: 'none' };
  const map = seedLegacyPaperSubscriptions(student);
  const clean = paperSubjectId.trim().toLowerCase();
  const candidateYears: string[] = [];

  if (clean === 'all' || clean === 'paper_all') {
    candidateYears.push(...(map.all ?? []));
    const allKeySets = SUB_ALL_PAPER_KEYS.map((k) => new Set(map[k] ?? []));
    for (const yr of allKeySets[0]) {
      if (allKeySets.every((set) => set.has(yr))) {
        candidateYears.push(yr);
      }
    }
    return resolveYearsToStatus(candidateYears, now);
  }

  if (clean === 'std10_all' || clean === 'paper_std10_all') {
    candidateYears.push(...(map.all ?? []), ...(map.std10_all ?? []));
    const std10KeySets = SUB_STD10_PAPER_KEYS.map((k) => new Set(map[k] ?? []));
    for (const yr of std10KeySets[0]) {
      if (std10KeySets.every((set) => set.has(yr))) {
        candidateYears.push(yr);
      }
    }
    return resolveYearsToStatus(candidateYears, now);
  }

  const key: PaperUnlockKey = toPaperKey(clean);
  candidateYears.push(...(map.all ?? []), ...(map[key] ?? []));
  if (key !== 'tst_9') {
    candidateYears.push(...(map.std10_all ?? []));
    const coreSets = SUB_CORE_STD10_IDS.map((k) => new Set(map[k] ?? []));
    for (const yr of coreSets[0]) {
      if (coreSets.every((set) => set.has(yr))) {
        candidateYears.push(yr);
      }
    }
  }
  return resolveYearsToStatus(candidateYears, now);
}

/**
 * Returns the list of quiz subject scopes currently ACTIVE for today's academic year.
 */
export function getActiveQuizSubjectsForCurrentYear(
  student:
    | Pick<StudentProfile, 'hasQuizAccess' | 'unlockedSubjects' | 'quizSubscriptions'>
    | null
    | undefined,
  now: Date = new Date()
): string[] {
  if (!student) return [];
  const active: string[] = [];
  if (getQuizSubscriptionStatus(student, 'all', now).state === 'active') {
    active.push('all', ...SUB_ALL_SUBJECT_IDS);
  } else {
    for (const sub of SUB_ALL_SUBJECT_IDS) {
      if (getQuizSubscriptionStatus(student, sub as SubjectId, now).state === 'active') {
        active.push(sub);
      }
    }
  }
  if (getQuizSubscriptionStatus(student, 'tst_quiz', now).state === 'active') {
    active.push('tst_quiz');
  }
  return Array.from(new Set(active));
}

export function getActivePaperKeysForCurrentYear(
  student:
    | Pick<StudentProfile, 'paperGeneratorAccess' | 'unlockedPaperSubjects' | 'paperSubscriptions'>
    | null
    | undefined,
  now: Date = new Date()
): string[] {
  if (!student) return [];
  if (getPaperSubscriptionStatus(student, 'all', now).state === 'active') {
    return ['all', ...SUB_ALL_PAPER_KEYS];
  }
  const active: string[] = [];
  for (const key of SUB_ALL_PAPER_KEYS) {
    if (getPaperSubscriptionStatus(student, key, now).state === 'active') {
      active.push(key);
    }
  }
  return active;
}

/**
 * Summarizes all unique academic years present in a student's quiz or paper subscriptions for admin badges.
 */
export function getStudentSubscriptionYearSummary(
  student: Pick<
    StudentProfile,
    | 'hasQuizAccess'
    | 'unlockedSubjects'
    | 'quizSubscriptions'
    | 'paperGeneratorAccess'
    | 'unlockedPaperSubjects'
    | 'paperSubscriptions'
  >,
  now: Date = new Date()
): { activeYears: AcademicYearId[]; upcomingYears: AcademicYearId[]; expiredYears: AcademicYearId[] } {
  const quizMap = seedLegacyQuizSubscriptions(student);
  const paperMap = seedLegacyPaperSubscriptions(student);
  const allYears = new Set<AcademicYearId>();
  for (const years of [...Object.values(quizMap), ...Object.values(paperMap)]) {
    for (const y of years) {
      if (isValidAcademicYear(y)) allYears.add(y);
    }
  }
  const current = getCurrentAcademicYear(now);
  const currentStart = parseAcademicYearStart(current) ?? 2026;
  const sorted = Array.from(allYears).sort(compareAcademicYears);
  return {
    activeYears: sorted.filter((y) => y === current),
    upcomingYears: sorted.filter((y) => (parseAcademicYearStart(y) ?? 0) > currentStart),
    expiredYears: sorted.filter((y) => (parseAcademicYearStart(y) ?? 0) < currentStart),
  };
}

export function formatSubscriptionValidityLabel(
  yearId: string,
  lang: 'gu' | 'en' = 'gu'
): string {
  const b = getAcademicYearBounds(yearId);
  return lang === 'en'
    ? `Session ${b.id} (Valid till ${b.endLabelEn})`
    : `સત્ર ${b.id} (${b.endLabelGu} સુધી માન્ય)`;
}
