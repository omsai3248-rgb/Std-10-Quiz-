export const DAILY_STREAK_MIN_QUESTIONS = 20;

export interface StreakData {
  dailyStreak: number;
  longestStreak: number;
  lastStreakDate: string; // "YYYY-MM-DD" in IST or ""
  todayQuizDate: string; // "YYYY-MM-DD" in IST or ""
  todayQuestionsCount: number;
  streakHistoryDates: string[]; // Up to 14 recent "YYYY-MM-DD" qualified IST dates
}

export interface EffectiveStreakSnapshot {
  currentStreak: number;
  longestStreak: number;
  todayQuestions: number;
  minQuestions: number;
  remainingToday: number;
  completedToday: boolean;
  atRiskToday: boolean;
  todayKey: string;
  streakHistoryDates: string[];
}

const DATE_KEY_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const LOCAL_STREAK_PREFIX = 'std10_daily_streak_v1_';
const IST_OFFSET_MS = 330 * 60 * 1000;

const WEEKDAYS_GU = ['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function isValidIstDateKey(val: string | null | undefined): val is string {
  return typeof val === 'string' && DATE_KEY_REGEX.test(val.trim());
}

export function getIstDateKey(now: Date = new Date()): string {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIstOffsetDateKey(daysOffset: number, now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + daysOffset * 86_400_000);
  return getIstDateKey(shifted);
}

export function getLast7DaysCalendar(
  qualifiedDates: string[],
  now: Date = new Date()
): Array<{
  dateKey: string;
  dayNum: number;
  weekdayGu: string;
  weekdayEn: string;
  isToday: boolean;
  isCompleted: boolean;
}> {
  const set = new Set(qualifiedDates.filter(isValidIstDateKey));
  const result: Array<{
    dateKey: string;
    dayNum: number;
    weekdayGu: string;
    weekdayEn: string;
    isToday: boolean;
    isCompleted: boolean;
  }> = [];

  for (let offset = -6; offset <= 0; offset++) {
    const shifted = new Date(now.getTime() + offset * 86_400_000);
    const ist = new Date(shifted.getTime() + IST_OFFSET_MS);
    const dateKey = getIstDateKey(shifted);
    const dow = ist.getUTCDay();
    result.push({
      dateKey,
      dayNum: ist.getUTCDate(),
      weekdayGu: WEEKDAYS_GU[dow] ?? '',
      weekdayEn: WEEKDAYS_EN[dow] ?? '',
      isToday: offset === 0,
      isCompleted: set.has(dateKey),
    });
  }
  return result;
}

export function sanitizeStreakData(raw?: Partial<StreakData> | null): StreakData {
  const dailyStreak = Math.max(0, Math.min(10000, Math.round(Number(raw?.dailyStreak ?? 0) || 0)));
  const longestStreak = Math.max(
    dailyStreak,
    Math.min(10000, Math.round(Number(raw?.longestStreak ?? 0) || 0))
  );
  const lastStreakDate = isValidIstDateKey(raw?.lastStreakDate) ? raw!.lastStreakDate.trim() : '';
  const todayQuizDate = isValidIstDateKey(raw?.todayQuizDate) ? raw!.todayQuizDate.trim() : '';
  const todayQuestionsCount = Math.max(
    0,
    Math.min(10000, Math.round(Number(raw?.todayQuestionsCount ?? 0) || 0))
  );
  const historySet = new Set<string>();
  if (Array.isArray(raw?.streakHistoryDates)) {
    for (const item of raw!.streakHistoryDates) {
      if (isValidIstDateKey(item)) historySet.add(item.trim());
    }
  }
  if (lastStreakDate) {
    historySet.add(lastStreakDate);
  }
  const streakHistoryDates = Array.from(historySet).sort().slice(-14);

  return {
    dailyStreak,
    longestStreak,
    lastStreakDate,
    todayQuizDate,
    todayQuestionsCount,
    streakHistoryDates,
  };
}

export function loadLocalStreakData(studentId: string): StreakData | null {
  if (typeof localStorage === 'undefined' || !studentId.trim()) return null;
  try {
    const raw = localStorage.getItem(`${LOCAL_STREAK_PREFIX}${studentId.trim()}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StreakData>;
    return sanitizeStreakData(parsed);
  } catch {
    return null;
  }
}

export function saveLocalStreakData(studentId: string, data: StreakData): void {
  if (typeof localStorage === 'undefined' || !studentId.trim()) return;
  try {
    localStorage.setItem(`${LOCAL_STREAK_PREFIX}${studentId.trim()}`, JSON.stringify(sanitizeStreakData(data)));
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeStreakData(
  remoteRaw?: Partial<StreakData> | null,
  localRaw?: Partial<StreakData> | null,
  now: Date = new Date()
): StreakData {
  const r = sanitizeStreakData(remoteRaw);
  const l = sanitizeStreakData(localRaw);
  const todayKey = getIstDateKey(now);

  const history = Array.from(new Set([...r.streakHistoryDates, ...l.streakHistoryDates]))
    .sort()
    .slice(-14);

  // Pick the fresher lastStreakDate; if equal, pick higher dailyStreak
  let lastStreakDate = r.lastStreakDate;
  let dailyStreak = r.dailyStreak;
  if (l.lastStreakDate > r.lastStreakDate) {
    lastStreakDate = l.lastStreakDate;
    dailyStreak = l.dailyStreak;
  } else if (l.lastStreakDate === r.lastStreakDate) {
    dailyStreak = Math.max(r.dailyStreak, l.dailyStreak);
  }

  // Merge today's question counter for current IST day
  let todayQuizDate = '';
  let todayQuestionsCount = 0;
  if (r.todayQuizDate === todayKey || l.todayQuizDate === todayKey) {
    todayQuizDate = todayKey;
    const rCount = r.todayQuizDate === todayKey ? r.todayQuestionsCount : 0;
    const lCount = l.todayQuizDate === todayKey ? l.todayQuestionsCount : 0;
    todayQuestionsCount = Math.max(rCount, lCount);
  } else if (l.todayQuizDate > r.todayQuizDate) {
    todayQuizDate = l.todayQuizDate;
    todayQuestionsCount = l.todayQuestionsCount;
  } else {
    todayQuizDate = r.todayQuizDate;
    todayQuestionsCount = r.todayQuestionsCount;
  }

  const longestStreak = Math.max(r.longestStreak, l.longestStreak, dailyStreak);

  return {
    dailyStreak,
    longestStreak,
    lastStreakDate,
    todayQuizDate,
    todayQuestionsCount,
    streakHistoryDates: history,
  };
}

export function computeEffectiveStreakSnapshot(
  raw?: Partial<StreakData> | null,
  now: Date = new Date()
): EffectiveStreakSnapshot {
  const data = sanitizeStreakData(raw);
  const todayKey = getIstDateKey(now);
  const yesterdayKey = getIstOffsetDateKey(-1, now);

  const todayQuestions = data.todayQuizDate === todayKey ? data.todayQuestionsCount : 0;
  const completedToday =
    data.lastStreakDate === todayKey || todayQuestions >= DAILY_STREAK_MIN_QUESTIONS;

  let currentStreak = 0;
  if (data.lastStreakDate === todayKey) {
    currentStreak = Math.max(1, data.dailyStreak);
  } else if (data.lastStreakDate === yesterdayKey) {
    currentStreak = Math.max(1, data.dailyStreak);
  } else if (todayQuestions >= DAILY_STREAK_MIN_QUESTIONS) {
    currentStreak = 1;
  }

  const longestStreak = Math.max(data.longestStreak, currentStreak);
  const remainingToday = Math.max(0, DAILY_STREAK_MIN_QUESTIONS - todayQuestions);
  const atRiskToday = !completedToday && data.lastStreakDate === yesterdayKey && currentStreak > 0;

  const history = completedToday
    ? Array.from(new Set([...data.streakHistoryDates, todayKey])).sort().slice(-14)
    : data.streakHistoryDates;

  return {
    currentStreak,
    longestStreak,
    todayQuestions,
    minQuestions: DAILY_STREAK_MIN_QUESTIONS,
    remainingToday,
    completedToday,
    atRiskToday,
    todayKey,
    streakHistoryDates: history,
  };
}

export function applyQuizQuestionsToStreak(
  prevRaw: Partial<StreakData> | null | undefined,
  addedQuestions: number,
  now: Date = new Date()
): { nextState: StreakData; justCompletedToday: boolean } {
  const safeAdded = Math.max(0, Math.round(addedQuestions));
  const prev = sanitizeStreakData(prevRaw);
  const todayKey = getIstDateKey(now);
  const yesterdayKey = getIstOffsetDateKey(-1, now);

  const prevTodayCount = prev.todayQuizDate === todayKey ? prev.todayQuestionsCount : 0;
  const nextTodayCount = Math.min(10000, prevTodayCount + safeAdded);

  const wasCompletedToday = prev.lastStreakDate === todayKey;
  let nextDailyStreak = prev.dailyStreak;
  let nextLastStreakDate = prev.lastStreakDate;
  let nextHistory = [...prev.streakHistoryDates];
  let justCompletedToday = false;

  if (nextTodayCount >= DAILY_STREAK_MIN_QUESTIONS && !wasCompletedToday) {
    if (prev.lastStreakDate === yesterdayKey) {
      nextDailyStreak = Math.max(1, prev.dailyStreak) + 1;
    } else {
      nextDailyStreak = 1;
    }
    nextLastStreakDate = todayKey;
    nextHistory = Array.from(new Set([...nextHistory, todayKey])).sort().slice(-14);
    justCompletedToday = true;
  } else if (!wasCompletedToday && prev.lastStreakDate !== yesterdayKey) {
    // Streak expired before today and not yet completed today
    nextDailyStreak = 0;
  }

  const nextLongest = Math.max(prev.longestStreak, nextDailyStreak);

  return {
    nextState: {
      dailyStreak: nextDailyStreak,
      longestStreak: nextLongest,
      lastStreakDate: nextLastStreakDate,
      todayQuizDate: todayKey,
      todayQuestionsCount: nextTodayCount,
      streakHistoryDates: nextHistory,
    },
    justCompletedToday,
  };
}
