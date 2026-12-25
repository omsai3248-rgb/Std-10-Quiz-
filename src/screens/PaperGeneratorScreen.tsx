import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Folder,
  FolderOpen,
  Gift,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  MessageCircle,
  Printer,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import {
  PAPER_BLUEPRINTS,
  STD10_PAPER_SUBJECTS,
  STD9_TST_PAPER_SUBJECTS,
} from '../data/paperBank/paperBlueprints';
import { getChapterNameForPool, loadSubjectPaperBank } from '../data/paperBank';
import type {
  CustomPaperSelectionItem,
  PaperBlueprint,
  PaperMetadata,
  PaperMode,
  PaperSectionId,
  PaperSlotSpec,
  PaperSubjectId,
  SavedGeneratedPaper,
  SubjectPaperBank,
} from '../data/paperBank/types';
import {
  deleteGeneratedPaper,
  fetchMyGeneratedPapers,
  loadCachedGeneratedPapers,
  saveGeneratedPaper,
} from '../services/generatedPaperRepository';
import {
  downloadGeneratedPaperPdf,
  formatQuestionPrompt,
  formatSubjectDisplayTitle,
  printGeneratedPaperPdf,
  resolvePaperLayout,
  shareGeneratedPaperPdfOnWhatsApp,
  type PaperBuildInput,
} from '../utils/paperPdfExporter';
import { useAndroidBackHandler } from '../utils/androidBack';
import {
  PRICE_PAPER_SINGLE,
  PRICE_PAPER_STD10_ALL,
  PRICE_PAPER_TST_BUNDLE,
  getPaperCodeScopeForSubject,
  getPaperPriceInr,
  getPaperUnlockDisplayName,
  getPaperUnlockKeyForSubject,
  getSubjectDisplayName,
  studentHasPaperAccess,
  studentHasPaperDemoAvailable,
  type StudentProfile,
} from '../types/models';
import {
  buildPaperUnlockRequestWhatsAppHref,
  launchExternalUrl,
} from '../utils/imageUtils';
import { PaperCompactPreview } from '../components/PaperCompactPreview';
import { PaperCustomBuilder } from '../components/PaperCustomBuilder';
import { PaperSavedList } from '../components/PaperSavedList';
import { ProFolderGraphic } from '../components/ProFolderCard';
import { MathFormattedText } from '../components/MathFormattedText';
import { AcademicYearChoiceBanner } from '../components/AcademicYearChoiceBanner';
import {
  getAcademicYearBounds,
  getCurrentAcademicYear,
  getPaperSubscriptionStatus,
  type AcademicYearId,
} from '../utils/subscriptionUtils';

interface PaperGeneratorScreenProps {
  currentUserId?: string;
  student?: StudentProfile | null;
  studentName?: string;
  studentMobile?: string;
  isAdmin?: boolean;
  onRedeemPaperCode?: (params: {
    code: string;
    name: string;
    mobile: string;
    expectedSubjectId?: string;
    academicYear?: string;
  }) => Promise<{ code: string; subjectId: string; academicYear?: string } | undefined>;
  onConsumePaperDemo?: (paperSubjectId: PaperSubjectId) => void;
  initialFocusFolder?: 'std10' | 'std9';
  onBack: () => void;
  onNotify?: (message: string, isError?: boolean) => void;
}

type GeneratorStage = 'subjects' | 'builder' | 'preview';
type HomeTab = 'create' | 'saved';

const STORAGE_SCHOOL_NAME_KEY = 'std10_paper_gen_school_name_v1';
const STORAGE_EXAM_NAME_KEY = 'std10_paper_gen_exam_name_v1';

const EXAM_PRESETS = [
  'પ્રથમ પરીક્ષા',
  'દ્વિતીય પરીક્ષા',
  'પ્રિલિમ પરીક્ષા',
  'એકમ કસોટી',
  'બોર્ડ પ્રેક્ટિસ પેપર',
];

const SUBJECT_ACCENT: Record<
  PaperSubjectId,
  { badgeBg: string; border: string; iconBg: string; desc: string }
> = {
  maths: {
    badgeBg: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    border: 'border-blue-200 dark:border-blue-900/70',
    iconBg: 'bg-[#1E3A8A] text-white',
    desc: 'Quick Maths 2027 Book • પ્રકરણ 1 થી 14 • વિભાગ A, B, C, D',
  },
  science: {
    badgeBg: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    border: 'border-emerald-200 dark:border-emerald-900/70',
    iconBg: 'bg-[#047857] text-white',
    desc: 'Quick Science 2027 Book • પ્રકરણ 1 થી 13 • વિભાગ A, B, C, D',
  },
  social_science: {
    badgeBg: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    border: 'border-amber-200 dark:border-amber-900/70',
    iconBg: 'bg-[#B45309] text-white',
    desc: 'Quick Social Science 2027 Book • પ્રકરણ 1 થી 21 • નકશા સહિત',
  },
  gujarati: {
    badgeBg: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
    border: 'border-rose-200 dark:border-rose-900/70',
    iconBg: 'bg-[#BE123C] text-white',
    desc: 'Most IMP પ્રશ્નબેંક • ગદ્ય, પદ્ય, વ્યાકરણ અને લેખન • પ્રશ્ન 1 થી 56',
  },
  english: {
    badgeBg: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-950 dark:text-cyan-200',
    border: 'border-cyan-200 dark:border-cyan-900/70',
    iconBg: 'bg-[#0E7490] text-white',
    desc: 'Most IMP Question Bank (SL - 16) • Sections A to E • Q. 1 to 58',
  },
  hindi: {
    badgeBg: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    border: 'border-red-200 dark:border-red-900/70',
    iconBg: 'bg-[#C2410C] text-white',
    desc: 'Most IMP પ્રશ્નબેંક (14) • વિભાગ A થી D • પ્રશ્ન 1 થી 55 (ગદ્ય, પદ્ય, વ્યાકરણ, લેખન)',
  },
  sanskrit: {
    badgeBg: 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200',
    border: 'border-orange-200 dark:border-orange-900/70',
    iconBg: 'bg-[#7C2D12] text-white',
    desc: 'Most IMP પ્રશ્નબેંક (17) • વિભાગ A થી E • પ્રશ્ન 1 થી 61 (ગદ્ય, પદ્ય, નાટ્ય, વ્યાકરણ, સંયુક્ત)',
  },
  tst_paper_1: {
    badgeBg: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200',
    border: 'border-violet-200 dark:border-violet-900/70',
    iconBg: 'bg-[#6D28D9] text-white',
    desc: 'SEB TST ધો.9 • ગુજરાતી, English, સામાજિક વિજ્ઞાન અને GK • 100 MCQ (100 ગુણ)',
  },
  tst_paper_2: {
    badgeBg: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200',
    border: 'border-indigo-200 dark:border-indigo-900/70',
    iconBg: 'bg-[#4338CA] text-white',
    desc: 'SEB TST ધો.9 • ગણિત, વિજ્ઞાન અને માનસિક યોગ્યતા કસોટી • 100 MCQ (100 ગુણ)',
  },
};

function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadSavedText(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function saveText(key: string, val: string): void {
  try {
    localStorage.setItem(key, val);
  } catch {
    // ignore storage errors
  }
}

function defaultTimeForMarks(marks: number, defaultBoardTime: string): string {
  if (marks >= 75) return defaultBoardTime;
  if (marks >= 45) return '2 કલાક';
  if (marks >= 25) return '1 કલાક';
  return '45 મિનિટ';
}

function loadPreviousAutoSelections(subjectId: PaperSubjectId): Record<string, string> {
  try {
    const raw = localStorage.getItem(`std10_paper_last_auto_${subjectId}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function savePreviousAutoSelections(
  subjectId: PaperSubjectId,
  selections: Record<string, string>
): void {
  try {
    localStorage.setItem(`std10_paper_last_auto_${subjectId}`, JSON.stringify(selections));
  } catch {
    // Ignore storage errors
  }
}

function buildAutoSelections(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  existing: Record<string, string>,
  mode: 'fill_missing' | 'random_all'
): Record<string, string> {
  const next: Record<string, string> = mode === 'fill_missing' ? { ...existing } : {};
  const prevGenerated = loadPreviousAutoSelections(blueprint.subjectId);
  const usedInPool = new Map<string, Set<string>>();

  // Track previously picked IDs per pool so consecutive 1-click papers avoid repeating the same questions
  const prevUsedInPool = new Map<string, Set<string>>();
  for (const sec of blueprint.sections) {
    for (const slot of sec.slots) {
      const prevId =
        (mode === 'random_all' ? existing[slot.slotKey] : undefined) ||
        prevGenerated[slot.slotKey];
      if (prevId) {
        if (!prevUsedInPool.has(slot.poolId)) prevUsedInPool.set(slot.poolId, new Set());
        prevUsedInPool.get(slot.poolId)!.add(prevId);
      }
    }
  }

  if (mode === 'fill_missing') {
    for (const sec of blueprint.sections) {
      for (const slot of sec.slots) {
        const picked = next[slot.slotKey];
        if (picked) {
          if (!usedInPool.has(slot.poolId)) usedInPool.set(slot.poolId, new Set());
          usedInPool.get(slot.poolId)!.add(picked);
        }
      }
    }
  }

  for (const sec of blueprint.sections) {
    for (const slot of sec.slots) {
      if (mode === 'fill_missing' && next[slot.slotKey]) continue;
      const pool = bank.pools[slot.poolId] ?? [];
      if (pool.length === 0) continue;

      if (!usedInPool.has(slot.poolId)) usedInPool.set(slot.poolId, new Set());
      const usedSet = usedInPool.get(slot.poolId)!;
      const prevSet = prevUsedInPool.get(slot.poolId);
      const prevSlotId =
        (mode === 'random_all' ? existing[slot.slotKey] : undefined) ||
        prevGenerated[slot.slotKey];

      const available = pool.filter((q) => !usedSet.has(q.id));
      const basePool = available.length > 0 ? available : pool;

      // Prefer questions not used in the previous paper's pool, then not used in this same slot last time
      const freshForPool = prevSet ? basePool.filter((q) => !prevSet.has(q.id)) : basePool;
      const freshForSlot = prevSlotId ? basePool.filter((q) => q.id !== prevSlotId) : basePool;
      const candidates =
        freshForPool.length > 0
          ? freshForPool
          : freshForSlot.length > 0
            ? freshForSlot
            : basePool;

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      next[slot.slotKey] = chosen.id;
      usedSet.add(chosen.id);
    }
  }

  savePreviousAutoSelections(blueprint.subjectId, next);
  return next;
}

export const PaperGeneratorScreen: React.FC<PaperGeneratorScreenProps> = ({
  currentUserId,
  student = null,
  studentName = '',
  studentMobile = '',
  isAdmin = false,
  onRedeemPaperCode,
  onConsumePaperDemo,
  initialFocusFolder,
  onBack,
  onNotify,
}) => {
  const [stage, setStage] = useState<GeneratorStage>('subjects');
  const [homeTab, setHomeTab] = useState<HomeTab>('create');

  // Collapsible Folder States (All folders closed by default — user taps to open)
  const [std10FolderOpen, setStd10FolderOpen] = useState(initialFocusFolder === 'std10');
  const [std9FolderOpen, setStd9FolderOpen] = useState(initialFocusFolder === 'std9');
  const [tstSubfolderOpen, setTstSubfolderOpen] = useState(initialFocusFolder === 'std9');

  // Unlock Modal State
  const [unlockModalTarget, setUnlockModalTarget] = useState<{
    subjectId: PaperSubjectId | 'std10_all' | 'any';
    originSubjectId: PaperSubjectId | 'std10_all' | 'any';
    planChoice: 'single' | 'std10_all' | 'tst_9';
    title: string;
    priceInr: number;
    expectedScope: string;
  } | null>(null);
  const [unlockCodeInput, setUnlockCodeInput] = useState('');
  const [unlockAcademicYear, setUnlockAcademicYear] = useState<AcademicYearId>(() =>
    getCurrentAcademicYear()
  );
  const [unlockBusy, setUnlockBusy] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockSuccess, setUnlockSuccess] = useState<string | null>(null);

  // Track active 1-demo session so the single generated demo paper can be downloaded/shared/printed smoothly
  const activeDemoSessionSubjectRef = useRef<PaperSubjectId | null>(null);

  const [selectedSubject, setSelectedSubject] = useState<PaperSubjectId | null>(null);
  const [paperMode, setPaperMode] = useState<PaperMode>('board_80');
  const [bank, setBank] = useState<SubjectPaperBank | null>(null);
  const [isLoadingBank, setIsLoadingBank] = useState(false);

  const [activeSection, setActiveSection] = useState<PaperSectionId>('A');
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [customItems, setCustomItems] = useState<CustomPaperSelectionItem[]>([]);
  const [pickerSlot, setPickerSlot] = useState<PaperSlotSpec | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  // Saved papers state
  const [savedPapers, setSavedPapers] = useState<SavedGeneratedPaper[]>(() =>
    loadCachedGeneratedPapers(currentUserId)
  );
  const [isLoadingSaved, setIsLoadingSaved] = useState(true);
  const [activePaperId, setActivePaperId] = useState<string | null>(null);
  const [isSavingPaper, setIsSavingPaper] = useState(false);
  const [hasUnsavedMetaChanges, setHasUnsavedMetaChanges] = useState(false);
  const [busySavedPaperId, setBusySavedPaperId] = useState<string | null>(null);

  const [metadata, setMetadata] = useState<PaperMetadata>(() => ({
    schoolName: loadSavedText(STORAGE_SCHOOL_NAME_KEY, ''),
    examName: loadSavedText(STORAGE_EXAM_NAME_KEY, 'પ્રથમ પરીક્ષા'),
    examDate: todayIsoDate(),
    examTime: '3 કલાક',
    standardLabel: 'ધોરણ - 10',
    totalMarks: '80',
    showYearTags: false,
    layoutColumns: 2,
  }));

  const [busyAction, setBusyAction] = useState<'download' | 'whatsapp' | 'print' | null>(null);
  const [includeAnswers, setIncludeAnswers] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  const blueprint: PaperBlueprint | null = selectedSubject
    ? PAPER_BLUEPRINTS[selectedSubject]
    : null;

  useAndroidBackHandler(true, () => {
    if (pickerSlot) {
      setPickerSlot(null);
      return true;
    }
    if (unlockModalTarget) {
      setUnlockModalTarget(null);
      return true;
    }
    if (selectedSubject) {
      setSelectedSubject(null);
      setActivePaperId(null);
      setBank(null);
      setHasUnsavedMetaChanges(false);
      return true;
    }
    if (homeTab !== 'create') {
      setHomeTab('create');
      return true;
    }
    if (tstSubfolderOpen) {
      setTstSubfolderOpen(false);
      return true;
    }
    if (std9FolderOpen) {
      setStd9FolderOpen(false);
      return true;
    }
    if (std10FolderOpen) {
      setStd10FolderOpen(false);
      return true;
    }
    return false;
  });

  const openUnlockModal = useCallback((subjectId: PaperSubjectId | 'std10_all' | 'any') => {
    setUnlockCodeInput('');
    setUnlockAcademicYear(getCurrentAcademicYear());
    setUnlockError(null);
    setUnlockSuccess(null);
    if (subjectId === 'any') {
      setUnlockModalTarget({
        subjectId: 'any',
        originSubjectId: 'any',
        planChoice: 'std10_all',
        title: getPaperUnlockDisplayName('std10_all', 'gu'),
        priceInr: PRICE_PAPER_STD10_ALL,
        expectedScope: 'paper_any',
      });
      return;
    }
    if (subjectId === 'std10_all') {
      setUnlockModalTarget({
        subjectId: 'std10_all',
        originSubjectId: 'std10_all',
        planChoice: 'std10_all',
        title: getPaperUnlockDisplayName('std10_all', 'gu'),
        priceInr: PRICE_PAPER_STD10_ALL,
        expectedScope: 'paper_std10_all',
      });
      return;
    }
    const key = getPaperUnlockKeyForSubject(subjectId);
    const isTst = key === 'tst_9';
    setUnlockModalTarget({
      subjectId,
      originSubjectId: subjectId,
      planChoice: isTst ? 'tst_9' : 'single',
      title: getPaperUnlockDisplayName(key, 'gu'),
      priceInr: getPaperPriceInr(subjectId),
      expectedScope: getPaperCodeScopeForSubject(subjectId),
    });
  }, []);

  const handleSubmitUnlockCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRedeemPaperCode || unlockBusy) return;
    const cleanCode = unlockCodeInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (cleanCode.length < 4) {
      setUnlockError('કૃપા કરીને માન્ય 8-અક્ષરનો એક્સેસ કોડ દાખલ કરો.');
      return;
    }
    const effName = (studentName || student?.fullName || 'Student').trim();
    const effMobile = (studentMobile || student?.mobileNumber || '').replace(/\D/g, '').slice(-10);
    if (!/^[0-9]{10}$/.test(effMobile)) {
      setUnlockError('કોડ વાપરવા માટે તમારો 10 અંકનો મોબાઇલ નંબર પ્રોફાઇલમાં લિંક હોવો જરૂરી છે.');
      return;
    }

    setUnlockBusy(true);
    setUnlockError(null);
    setUnlockSuccess(null);
    try {
      const res = await onRedeemPaperCode({
        code: cleanCode,
        name: effName,
        mobile: effMobile,
        expectedSubjectId: unlockModalTarget?.expectedScope || 'paper_any',
        academicYear: unlockAcademicYear,
      });
      if (res) {
        const unlockedLabel = getSubjectDisplayName(res.subjectId, 'gu');
        const resolvedYr = res.academicYear || unlockAcademicYear;
        const bounds = getAcademicYearBounds(resolvedYr);
        const isUpcoming = resolvedYr !== getCurrentAcademicYear();
        const msg = isUpcoming
          ? `અભિનંદન! ${unlockedLabel} સત્ર ${bounds.id} માટે બુક થઈ ગયું છે — ${bounds.startLabelGu} થી ${bounds.endLabelGu} સુધી ચાલુ રહેશે (${res.code})`
          : `અભિનંદન! ${unlockedLabel} સફળતાપૂર્વક અનલૉક થઈ ગયું છે (${bounds.endLabelGu} સુધી માન્ય • ${res.code})`;
        setUnlockSuccess(msg);
        setUnlockCodeInput('');
        onNotify?.(msg, false);
        window.setTimeout(() => {
          setUnlockModalTarget(null);
        }, 1400);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err ?? '');
      if (raw === 'CODE_NOT_FOUND') {
        setUnlockError('આ કોડ માન્ય નથી. કૃપા કરીને કોડ ફરીથી તપાસો.');
      } else if (raw === 'CODE_ALREADY_USED') {
        setUnlockError('આ કોડ પહેલેથી જ વપરાઈ ગયો છે.');
      } else if (raw.startsWith('SUBJECT_MISMATCH:')) {
        const actualScope = raw.split(':')[1] || '';
        const actualLabel = getSubjectDisplayName(actualScope, 'gu');
        setUnlockError(`આ કોડ "${actualLabel}" માટેનો છે. સાચો પેપર કોડ દાખલ કરો.`);
      } else {
        setUnlockError('કોડ ચકાસવામાં ખામી આવી. કૃપા કરીને ફરી પ્રયાસ કરો.');
      }
    } finally {
      setUnlockBusy(false);
    }
  };

  useEffect(() => {
    saveText(STORAGE_SCHOOL_NAME_KEY, metadata.schoolName);
  }, [metadata.schoolName]);

  useEffect(() => {
    saveText(STORAGE_EXAM_NAME_KEY, metadata.examName);
  }, [metadata.examName]);

  // Fetch saved papers from Firestore
  useEffect(() => {
    let active = true;
    setIsLoadingSaved(true);
    fetchMyGeneratedPapers(currentUserId)
      .then((list) => {
        if (!active) return;
        setSavedPapers(list);
      })
      .finally(() => {
        if (active) setIsLoadingSaved(false);
      });
    return () => {
      active = false;
    };
  }, [currentUserId]);

  const allSlots = useMemo(
    () => (blueprint ? blueprint.sections.flatMap((s) => s.slots) : []),
    [blueprint]
  );

  const selectedCount = useMemo(
    () => allSlots.filter((slot) => Boolean(selections[slot.slotKey])).length,
    [allSlots, selections]
  );

  const totalSlotCount = allSlots.length;
  const allSelected = totalSlotCount > 0 && selectedCount === totalSlotCount;

  const pickerPool = useMemo(
    () => (pickerSlot && bank ? bank.pools[pickerSlot.poolId] ?? [] : []),
    [pickerSlot, bank]
  );

  const filteredPickerPool = useMemo(() => {
    if (!pickerSlot) return [];
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return pickerPool;
    return pickerPool.filter((item) => {
      const hay = [
        item.text,
        item.chapterName ?? '',
        item.yearTag ?? '',
        ...(item.options ?? []),
        ...(item.subItems ?? []),
        ...(item.matchingTable?.leftItems ?? []),
        ...(item.matchingTable?.rightItems.map((r) => `${r.label} ${r.text}`) ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [pickerSlot, pickerPool, pickerSearch]);

  const siblingSelectedIds = useMemo(() => {
    if (!pickerSlot) return new Set<string>();
    return new Set(
      allSlots
        .filter((s) => s.poolId === pickerSlot.poolId && s.slotKey !== pickerSlot.slotKey)
        .map((s) => selections[s.slotKey])
        .filter(Boolean)
    );
  }, [pickerSlot, allSlots, selections]);

  const currentBuildInput: PaperBuildInput = useMemo(
    () =>
      paperMode === 'board_80'
        ? { mode: 'board_80', selections }
        : { mode: 'custom_marks', customItems },
    [paperMode, selections, customItems]
  );

  const resolvedPlan = useMemo(() => {
    if (!blueprint || !bank) return null;
    return resolvePaperLayout(blueprint, bank, currentBuildInput);
  }, [blueprint, bank, currentBuildInput]);

  const persistCurrentPaper = useCallback(
    async (
      bp: PaperBlueprint,
      loadedBank: SubjectPaperBank,
      mode: PaperMode,
      nextSelections: Record<string, string>,
      nextCustomItems: CustomPaperSelectionItem[],
      nextMeta: PaperMetadata,
      existingId: string | null
    ): Promise<SavedGeneratedPaper | null> => {
      const input: PaperBuildInput =
        mode === 'board_80'
          ? { mode: 'board_80', selections: nextSelections }
          : { mode: 'custom_marks', customItems: nextCustomItems };
      const plan = resolvePaperLayout(bp, loadedBank, input);
      if (plan.questionCount <= 0) return null;

      setIsSavingPaper(true);
      try {
        const saved = await saveGeneratedPaper({
          id: existingId ?? undefined,
          isUpdate: Boolean(existingId),
          uidHint: currentUserId,
          subjectId: bp.subjectId,
          mode,
          totalMarks: plan.totalMarks,
          questionCount: plan.questionCount,
          metadata: {
            ...nextMeta,
            totalMarks: String(plan.totalMarks),
          },
          selections: nextSelections,
          customItems: nextCustomItems,
        });
        setActivePaperId(saved.id);
        setHasUnsavedMetaChanges(false);
        setSavedPapers((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
        return saved;
      } catch {
        return null;
      } finally {
        setIsSavingPaper(false);
      }
    },
    [currentUserId]
  );

  const handleStartNewPaper = async (subjectId: PaperSubjectId, mode: PaperMode) => {
    const isUnlocked = studentHasPaperAccess(student, subjectId, isAdmin);
    const hasDemo = studentHasPaperDemoAvailable(student, subjectId, isAdmin);
    if (!isUnlocked && !hasDemo) {
      openUnlockModal(subjectId);
      return;
    }

    activeDemoSessionSubjectRef.current = !isUnlocked && hasDemo ? subjectId : null;
    setSelectedSubject(subjectId);
    setPaperMode(mode);
    setActivePaperId(null);
    setIsLoadingBank(true);
    setSelections({});
    setCustomItems([]);
    setActiveSection('A');
    setStatusMessage(null);
    setHasUnsavedMetaChanges(false);

    const bp = PAPER_BLUEPRINTS[subjectId];
    const isTst = subjectId === 'tst_paper_1' || subjectId === 'tst_paper_2';
    setMetadata((prev) => ({
      ...prev,
      examName: isTst
        ? mode === 'custom_marks'
          ? 'TST પ્રેક્ટિસ કસોટી'
          : 'પ્રખરતા શોધ કસોટી (TST)'
        : subjectId === 'english'
          ? mode === 'custom_marks'
            ? 'Unit Test'
            : 'Annual / Prelim Examination'
          : mode === 'custom_marks'
            ? 'એકમ કસોટી'
            : prev.examName || 'પ્રથમ પરીક્ષા',
      examTime:
        mode === 'board_80'
          ? bp.defaultTime
          : subjectId === 'english'
            ? '1 Hour'
            : '1 કલાક',
      standardLabel: bp.standardLabel,
      totalMarks: String(bp.totalMarks),
    }));

    try {
      const loaded = await loadSubjectPaperBank(subjectId);
      setBank(loaded);
      setStage('builder');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      onNotify?.('પુસ્તકના પ્રશ્નો લોડ કરવામાં મુશ્કેલી આવી. ફરી પ્રયાસ કરો.', true);
    } finally {
      setIsLoadingBank(false);
    }
  };

  const handleOpenSavedPaper = async (
    paper: SavedGeneratedPaper,
    targetStage: 'preview' | 'builder'
  ) => {
    const isUnlocked = studentHasPaperAccess(student, paper.subjectId, isAdmin);
    if (targetStage === 'builder' && !isUnlocked) {
      onNotify?.(
        'આ વિષયનો 1 ફ્રી ડેમો પૂર્ણ થઈ ગયો છે. નવું પેપર બનાવવા કોડ અથવા એડમિન દ્વારા અનલૉક કરો.',
        true
      );
      openUnlockModal(paper.subjectId);
      return;
    }
    setBusySavedPaperId(paper.id);
    setStatusMessage(null);
    try {
      const loaded = await loadSubjectPaperBank(paper.subjectId);
      setSelectedSubject(paper.subjectId);
      setPaperMode(paper.mode);
      setBank(loaded);
      setSelections(paper.selections || {});
      setCustomItems(paper.customItems || []);
      setActivePaperId(paper.id);
      setMetadata({
        ...paper.metadata,
        totalMarks: String(paper.totalMarks),
      });
      setActiveSection('A');
      setHasUnsavedMetaChanges(false);
      setStage(targetStage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      onNotify?.('સેવ કરેલું પેપર ખોલવામાં મુશ્કેલી આવી.', true);
    } finally {
      setBusySavedPaperId(null);
    }
  };

  const handleQuickSavedAction = async (
    paper: SavedGeneratedPaper,
    action: 'download' | 'whatsapp' | 'print'
  ) => {
    if (busySavedPaperId) return;
    setBusySavedPaperId(paper.id);
    try {
      const bp = PAPER_BLUEPRINTS[paper.subjectId];
      const loaded = await loadSubjectPaperBank(paper.subjectId);
      const input: PaperBuildInput =
        paper.mode === 'board_80'
          ? { mode: 'board_80', selections: paper.selections }
          : { mode: 'custom_marks', customItems: paper.customItems };

      if (action === 'download') {
        const res = await downloadGeneratedPaperPdf(
          bp,
          loaded,
          input,
          paper.metadata,
          includeAnswers
        );
        onNotify?.(
          `પેપર PDF ડાઉનલોડ થયું${includeAnswers ? ' (Answers સાથે)' : ''} (${res.pageCount} A4 પેજ)`,
          false
        );
      } else if (action === 'whatsapp') {
        const res = await shareGeneratedPaperPdfOnWhatsApp(
          bp,
          loaded,
          input,
          paper.metadata,
          includeAnswers
        );
        onNotify?.(
          `WhatsApp શેર માટે PDF તૈયાર છે${includeAnswers ? ' (Answers સાથે)' : ''} (${res.pageCount} A4 પેજ)`,
          false
        );
      } else {
        const res = await printGeneratedPaperPdf(
          bp,
          loaded,
          input,
          paper.metadata,
          includeAnswers
        );
        onNotify?.(`પ્રિન્ટ પ્રિવ્યુ ખૂલી રહ્યું છે (${res.pageCount} A4 પેજ)`, false);
      }
    } catch {
      onNotify?.('PDF તૈયાર કરવામાં ખામી આવી.', true);
    } finally {
      setBusySavedPaperId(null);
    }
  };

  const handleDeleteSavedPaper = async (paper: SavedGeneratedPaper) => {
    try {
      await deleteGeneratedPaper(paper.id, currentUserId);
      setSavedPapers((prev) => prev.filter((item) => item.id !== paper.id));
      if (activePaperId === paper.id) setActivePaperId(null);
      onNotify?.('સેવ કરેલું પેપર ડિલીટ થયું.', false);
    } catch {
      onNotify?.('પેપર ડિલીટ કરવામાં ખામી આવી.', true);
    }
  };

  const handleAutoFillMissing = () => {
    if (!blueprint || !bank) return;
    setSelections((prev) => buildAutoSelections(blueprint, bank, prev, 'fill_missing'));
  };

  const handleRandomPaper = () => {
    if (!blueprint || !bank) return;
    setSelections((prev) => buildAutoSelections(blueprint, bank, prev, 'random_all'));
  };

  const handleClearSelections = () => {
    setSelections({});
  };

  const handleShuffleSingleSlot = (slot: PaperSlotSpec) => {
    if (!bank) return;
    const pool = bank.pools[slot.poolId] ?? [];
    if (pool.length === 0) return;

    const currentId = selections[slot.slotKey];
    const usedBySiblings = new Set(
      allSlots
        .filter((s) => s.poolId === slot.poolId && s.slotKey !== slot.slotKey)
        .map((s) => selections[s.slotKey])
        .filter(Boolean)
    );

    const freshCandidates = pool.filter((q) => q.id !== currentId && !usedBySiblings.has(q.id));
    const fallbackCandidates = pool.filter((q) => q.id !== currentId);
    const list =
      freshCandidates.length > 0
        ? freshCandidates
        : fallbackCandidates.length > 0
          ? fallbackCandidates
          : pool;

    const pick = list[Math.floor(Math.random() * list.length)];
    setSelections((prev) => ({ ...prev, [slot.slotKey]: pick.id }));
  };

  const handleOpenPreviewFromBuilder = () => {
    if (!blueprint || !bank) return;

    let finalSelections = selections;
    if (paperMode === 'board_80' && !allSelected) {
      finalSelections = buildAutoSelections(blueprint, bank, selections, 'fill_missing');
      setSelections(finalSelections);
    }

    if (paperMode === 'custom_marks' && customItems.length === 0) {
      onNotify?.('કૃપા કરીને ઓછામાં ઓછો 1 પ્રશ્ન પસંદ કરો.', true);
      return;
    }

    const input: PaperBuildInput =
      paperMode === 'board_80'
        ? { mode: 'board_80', selections: finalSelections }
        : { mode: 'custom_marks', customItems };
    const plan = resolvePaperLayout(blueprint, bank, input);

    const nextMeta: PaperMetadata = {
      ...metadata,
      totalMarks: String(plan.totalMarks),
      examTime:
        paperMode === 'custom_marks' && !activePaperId
          ? defaultTimeForMarks(plan.totalMarks, blueprint.defaultTime)
          : metadata.examTime,
    };
    setMetadata(nextMeta);
    setStatusMessage(null);
    setStage('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Consume 1-time demo for ONLY this subject upon generating its demo paper
    const isUnlocked = studentHasPaperAccess(student, blueprint.subjectId, isAdmin);
    const hasDemo = studentHasPaperDemoAvailable(student, blueprint.subjectId, isAdmin);
    if (!isUnlocked && hasDemo) {
      activeDemoSessionSubjectRef.current = blueprint.subjectId;
      onConsumePaperDemo?.(blueprint.subjectId);
    }

    // Auto-save to Firestore "બનાવેલા પેપર્સ" archive
    void persistCurrentPaper(
      blueprint,
      bank,
      paperMode,
      finalSelections,
      customItems,
      nextMeta,
      activePaperId
    );
  };

  const handleSaveMetadataNow = async () => {
    if (!blueprint || !bank) return;
    const saved = await persistCurrentPaper(
      blueprint,
      bank,
      paperMode,
      selections,
      customItems,
      metadata,
      activePaperId
    );
    if (saved) {
      setStatusMessage({ text: 'પેપરની વિગતો "બનાવેલા પેપર્સ" માં સેવ થઈ ગઈ છે.' });
    } else {
      setStatusMessage({ text: 'પેપર સેવ કરવામાં મુશ્કેલી આવી.', isError: true });
    }
  };

  const handleOutputAction = async (kind: 'download' | 'whatsapp' | 'print') => {
    if (!blueprint || !bank || busyAction) return;

    const isUnlocked = studentHasPaperAccess(student, blueprint.subjectId, isAdmin);
    const hasDemo = studentHasPaperDemoAvailable(student, blueprint.subjectId, isAdmin);
    const inActiveDemo = activeDemoSessionSubjectRef.current === blueprint.subjectId;
    if (!isUnlocked && !hasDemo && !inActiveDemo && !activePaperId) {
      openUnlockModal(blueprint.subjectId);
      return;
    }

    setBusyAction(kind);
    setStatusMessage(null);

    if (hasUnsavedMetaChanges || !activePaperId) {
      void persistCurrentPaper(
        blueprint,
        bank,
        paperMode,
        selections,
        customItems,
        metadata,
        activePaperId
      );
    }

    try {
      if (kind === 'download') {
        const res = await downloadGeneratedPaperPdf(
          blueprint,
          bank,
          currentBuildInput,
          metadata,
          includeAnswers
        );
        const msg = `પેપર PDF ડાઉનલોડ થયું${includeAnswers ? ' (Answers સાથે)' : ' (Answer Key વિના)'} (${res.pageCount} A4 પેજ • ${res.fileName})`;
        setStatusMessage({ text: msg });
        onNotify?.(msg, false);
      } else if (kind === 'whatsapp') {
        const res = await shareGeneratedPaperPdfOnWhatsApp(
          blueprint,
          bank,
          currentBuildInput,
          metadata,
          includeAnswers
        );
        const msg = `WhatsApp શેર માટે પેપર PDF તૈયાર છે${includeAnswers ? ' (Answers સાથે)' : ''} (${res.pageCount} A4 પેજ)`;
        setStatusMessage({ text: msg });
        onNotify?.(msg, false);
      } else {
        const res = await printGeneratedPaperPdf(
          blueprint,
          bank,
          currentBuildInput,
          metadata,
          includeAnswers
        );
        const msg = `પ્રિન્ટ પ્રિવ્યુ ખૂલી રહ્યું છે (${res.pageCount} A4 પેજ)`;
        setStatusMessage({ text: msg });
        onNotify?.(msg, false);
      }

      if (!isUnlocked && hasDemo) {
        activeDemoSessionSubjectRef.current = blueprint.subjectId;
        onConsumePaperDemo?.(blueprint.subjectId);
      }
    } catch {
      const errMsg = 'PDF બનાવવામાં ખામી આવી. કૃપા કરીને ફરી પ્રયાસ કરો.';
      setStatusMessage({ text: errMsg, isError: true });
      onNotify?.(errMsg, true);
    } finally {
      setBusyAction(null);
    }
  };

  const updateMetaField = <K extends keyof PaperMetadata>(key: K, value: PaperMetadata[K]) => {
    setMetadata((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedMetaChanges(true);
  };

  const renderUnlockModal = () => {
    if (!unlockModalTarget) return null;
    const isTstBundle =
      unlockModalTarget.planChoice === 'tst_9' ||
      unlockModalTarget.subjectId === 'tst_paper_1' ||
      unlockModalTarget.subjectId === 'tst_paper_2';
    const isStd10AllPlan = unlockModalTarget.planChoice === 'std10_all';
    const isFromSingleStd10 =
      unlockModalTarget.originSubjectId !== 'any' &&
      unlockModalTarget.originSubjectId !== 'std10_all' &&
      unlockModalTarget.originSubjectId !== 'tst_paper_1' &&
      unlockModalTarget.originSubjectId !== 'tst_paper_2';
    const isFromAny = unlockModalTarget.originSubjectId === 'any';
    const originSingleKey = isFromSingleStd10
      ? getPaperUnlockKeyForSubject(unlockModalTarget.originSubjectId)
      : 'maths';

    const selectedBounds = getAcademicYearBounds(unlockAcademicYear);
    const whatsappHref = buildPaperUnlockRequestWhatsAppHref({
      studentName: studentName || student?.fullName || 'વિદ્યાર્થી',
      mobileNumber: studentMobile || student?.mobileNumber || '',
      paperLabel: unlockModalTarget.title,
      priceInr: unlockModalTarget.priceInr,
      academicYear: unlockAcademicYear,
    });

    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="પેપર અનલૉક કરો"
      >
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] shadow-2xl overflow-hidden my-auto">
          <div className="bg-gradient-to-r from-[#1E3A8A] via-[#312E81] to-[#6D28D9] text-white px-4 py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <KeyRound className="h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-extrabold truncate">
                  {unlockModalTarget.title}
                </h2>
                <p className="text-[11px] text-indigo-100">
                  {isTstBundle
                    ? `₹${PRICE_PAPER_TST_BUNDLE} માં TST PAPER 1 અને TST PAPER 2 (${selectedBounds.endLabelGu} સુધી)`
                    : isStd10AllPlan
                      ? `₹${PRICE_PAPER_STD10_ALL} માં ધો.10 ના બધા 7 વિષય (${selectedBounds.endLabelGu} સુધી)`
                      : `કિંમત : ₹${unlockModalTarget.priceInr} (વાર્ષિક સત્ર ${selectedBounds.id} • ${selectedBounds.endLabelGu} સુધી)`}
                </p>
              </div>
            </div>
            <button
              type="button"
              data-testid="paper_unlock_modal_close_btn"
              onClick={() => setUnlockModalTarget(null)}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="બંધ કરો"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Academic Year Subscription Info / March-April Prompt */}
            <AcademicYearChoiceBanner
              selectedYear={unlockAcademicYear}
              onSelectYear={setUnlockAcademicYear}
              lang="gu"
              compact
            />

            {/* Plan Selector inside Modal */}
            {(isFromSingleStd10 || isFromAny) && (
              <div className="space-y-1.5">
                <span className="block text-[11px] font-extrabold text-[#475569] dark:text-[#94A3B8]">
                  પ્લાન પસંદ કરો :
                </span>
                {isFromSingleStd10 ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="paper_modal_plan_single_btn"
                      onClick={() =>
                        setUnlockModalTarget((prev) =>
                          prev
                            ? {
                                ...prev,
                                subjectId: prev.originSubjectId,
                                planChoice: 'single',
                                title: getPaperUnlockDisplayName(originSingleKey, 'gu'),
                                priceInr: PRICE_PAPER_SINGLE,
                                expectedScope: getPaperCodeScopeForSubject(prev.originSubjectId),
                              }
                            : null
                        )
                      }
                      className={`min-h-[54px] rounded-xl p-2.5 border-2 text-left transition-colors cursor-pointer ${
                        !isStd10AllPlan
                          ? 'bg-[#DBEAFE]/70 dark:bg-[#1E3A5F] border-[#1E3A8A] text-[#1E3A8A] dark:text-white'
                          : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155]'
                      }`}
                    >
                      <div className="text-[11px] font-extrabold truncate">
                        {getPaperUnlockDisplayName(originSingleKey, 'gu')}
                      </div>
                      <div className="text-sm font-extrabold tabular-nums">
                        ₹{PRICE_PAPER_SINGLE}{' '}
                        <span className="text-[10px] font-semibold opacity-80">(1 વિષય)</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      data-testid="paper_modal_plan_std10_all_btn"
                      onClick={() =>
                        setUnlockModalTarget((prev) =>
                          prev
                            ? {
                                ...prev,
                                subjectId: 'std10_all',
                                planChoice: 'std10_all',
                                title: getPaperUnlockDisplayName('std10_all', 'gu'),
                                priceInr: PRICE_PAPER_STD10_ALL,
                                expectedScope: 'paper_std10_all',
                              }
                            : null
                        )
                      }
                      className={`min-h-[54px] rounded-xl p-2.5 border-2 text-left transition-colors cursor-pointer ${
                        isStd10AllPlan
                          ? 'bg-[#FEF3C7] dark:bg-[#451A03] border-[#D97706] text-[#92400E] dark:text-[#FDE68A]'
                          : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155]'
                      }`}
                    >
                      <div className="text-[11px] font-extrabold truncate">
                        ધો.10 બધા પેપર (7)
                      </div>
                      <div className="text-sm font-extrabold tabular-nums">
                        ₹{PRICE_PAPER_STD10_ALL}{' '}
                        <span className="text-[10px] font-semibold opacity-80">માત્ર ₹149</span>
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      data-testid="paper_modal_any_std10_all_btn"
                      onClick={() =>
                        setUnlockModalTarget((prev) =>
                          prev
                            ? {
                                ...prev,
                                planChoice: 'std10_all',
                                title: getPaperUnlockDisplayName('std10_all', 'gu'),
                                priceInr: PRICE_PAPER_STD10_ALL,
                                expectedScope: 'paper_any',
                              }
                            : null
                        )
                      }
                      className={`min-h-[48px] rounded-xl px-2 py-1.5 border text-center transition-colors cursor-pointer ${
                        unlockModalTarget.planChoice === 'std10_all'
                          ? 'bg-[#FEF3C7] dark:bg-[#451A03] border-[#D97706] text-[#92400E] dark:text-[#FDE68A]'
                          : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155]'
                      }`}
                    >
                      <div className="text-[10px] font-extrabold leading-tight">ધો.10 બધા</div>
                      <div className="text-xs font-extrabold tabular-nums">₹{PRICE_PAPER_STD10_ALL}</div>
                    </button>
                    <button
                      type="button"
                      data-testid="paper_modal_any_single_btn"
                      onClick={() =>
                        setUnlockModalTarget((prev) =>
                          prev
                            ? {
                                ...prev,
                                planChoice: 'single',
                                title: 'ધો.10 1 વિષય પેપર',
                                priceInr: PRICE_PAPER_SINGLE,
                                expectedScope: 'paper_any',
                              }
                            : null
                        )
                      }
                      className={`min-h-[48px] rounded-xl px-2 py-1.5 border text-center transition-colors cursor-pointer ${
                        unlockModalTarget.planChoice === 'single'
                          ? 'bg-[#DBEAFE]/70 dark:bg-[#1E3A5F] border-[#1E3A8A] text-[#1E3A8A] dark:text-white'
                          : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155]'
                      }`}
                    >
                      <div className="text-[10px] font-extrabold leading-tight">1 વિષય</div>
                      <div className="text-xs font-extrabold tabular-nums">₹{PRICE_PAPER_SINGLE}</div>
                    </button>
                    <button
                      type="button"
                      data-testid="paper_modal_any_tst_btn"
                      onClick={() =>
                        setUnlockModalTarget((prev) =>
                          prev
                            ? {
                                ...prev,
                                planChoice: 'tst_9',
                                title: getPaperUnlockDisplayName('tst_9', 'gu'),
                                priceInr: PRICE_PAPER_TST_BUNDLE,
                                expectedScope: 'paper_any',
                              }
                            : null
                        )
                      }
                      className={`min-h-[48px] rounded-xl px-2 py-1.5 border text-center transition-colors cursor-pointer ${
                        unlockModalTarget.planChoice === 'tst_9'
                          ? 'bg-[#CCFBF1] dark:bg-[#134E4A] border-[#0F766E] text-[#115E59] dark:text-[#CCFBF1]'
                          : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155]'
                      }`}
                    >
                      <div className="text-[10px] font-extrabold leading-tight">ધો.9 TST</div>
                      <div className="text-xs font-extrabold tabular-nums">₹{PRICE_PAPER_TST_BUNDLE}</div>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Price Highlights */}
            <div className="rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-3 text-xs space-y-1">
              <div className="flex items-center justify-between font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                <span>
                  {isTstBundle
                    ? 'TST પેપર બંડલ (Paper 1 + Paper 2)'
                    : isStd10AllPlan
                      ? 'ધોરણ 10 ના બધા પેપર (7 વિષય)'
                      : 'વાર્ષિક અનલૉક ફી'}
                </span>
                <span className="text-base text-[#047857] dark:text-[#34D399]">
                  ₹{unlockModalTarget.priceInr}
                </span>
              </div>
              <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                તમે <strong>8-અક્ષરના એક્સેસ કોડ</strong> દ્વારા તરત અનલૉક કરી શકો છો અથવા{' '}
                <strong>એડમિન (Kiran Sir)</strong> દ્વારા ડાયરેક્ટ અનલૉક કરાવી શકો છો.
              </p>
            </div>

            {/* Option 1: Access Code Form */}
            <form onSubmit={(e) => void handleSubmitUnlockCode(e)} className="space-y-2.5">
              <label className="block text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                1. એક્સેસ કોડ દ્વારા અનલૉક કરો (8 અક્ષરનો કોડ)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  data-testid="paper_unlock_code_input"
                  value={unlockCodeInput}
                  onChange={(e) =>
                    setUnlockCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))
                  }
                  maxLength={16}
                  placeholder={isStd10AllPlan ? 'દા.ત. P104K9AB અથવા PAL7X2MN' : 'દા.ત. PMT4K9AB અથવા P104K9AB'}
                  className="flex-1 h-12 rounded-xl border-2 border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-extrabold tracking-wider uppercase outline-none focus:border-[#6D28D9]"
                />
                <button
                  type="submit"
                  disabled={unlockBusy || !onRedeemPaperCode}
                  data-testid="paper_unlock_code_submit_btn"
                  className="h-12 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
                >
                  {unlockBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Unlock className="h-4 w-4" />
                  )}
                  <span>અનલૉક</span>
                </button>
              </div>
              {unlockError && (
                <p className="text-xs font-bold text-red-600 dark:text-red-400">{unlockError}</p>
              )}
              {unlockSuccess && (
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {unlockSuccess}
                </p>
              )}
            </form>

            {/* Option 2: Request Admin Unlock / Code on WhatsApp */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
              <div className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                2. એડમિન દ્વારા અનલૉક કરાવો / કોડ મેળવો
              </div>
              <p className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                UPI: <strong>9099592283@upi</strong> પર ₹{unlockModalTarget.priceInr} પેમેન્ટ કરી
                WhatsApp પર મેસેજ મોકલો — એડમિન તરત જ કોડ આપશે અથવા ડાયરેક્ટ અનલૉક કરી આપશે.
              </p>
              <button
                type="button"
                data-testid="paper_unlock_whatsapp_admin_btn"
                onClick={() => launchExternalUrl(whatsappHref)}
                className="w-full min-h-[44px] rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp પર અનલૉક કોડ મેળવો (9099592283)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPaperSubjectCard = (bp: PaperBlueprint) => {
    const style = SUBJECT_ACCENT[bp.subjectId];
    const isUnlocked = studentHasPaperAccess(student, bp.subjectId, isAdmin);
    const subStatus = !isAdmin ? getPaperSubscriptionStatus(student, bp.subjectId) : null;
    const hasDemo = studentHasPaperDemoAvailable(student, bp.subjectId, isAdmin);
    const priceInr = getPaperPriceInr(bp.subjectId);
    const isTst = bp.subjectId === 'tst_paper_1' || bp.subjectId === 'tst_paper_2';
    const fullBlueprintLabel = isTst
      ? `${bp.totalMarks} ગુણ (SEB)`
      : `બોર્ડ ${bp.totalMarks} ગુણ`;

    return (
      <div
        key={bp.subjectId}
        data-testid={`paper_subject_${bp.subjectId}`}
        className="rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 p-4 shadow-[0_4px_16px_-6px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-3.5 transition-all"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`h-11 w-11 rounded-xl ${style.iconBg} flex items-center justify-center shadow-xs shrink-0`}
            >
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold leading-tight truncate text-[#0F172A] dark:text-[#F8FAFC]">
                {bp.subjectNameGu}
              </h3>
              {!isAdmin && subStatus?.state === 'active' && subStatus.endLabelGu && (
                <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {subStatus.endLabelGu} સુધી માન્ય
                </p>
              )}
              {!isAdmin && subStatus?.state === 'upcoming' && subStatus.startLabelGu && (
                <p className="text-[10px] font-bold text-blue-700 dark:text-blue-300 mt-0.5">
                  {subStatus.startLabelGu} થી શરૂ ({subStatus.academicYear})
                </p>
              )}
              {!isAdmin && subStatus?.state === 'expired' && subStatus.endLabelGu && (
                <p className="text-[10px] font-bold text-amber-700 dark:text-amber-300 mt-0.5">
                  સત્ર {subStatus.academicYear} પૂર્ણ • રિન્યૂ કરો
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isUnlocked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                <ShieldCheck className="h-3 w-3" />
                <span>અનલૉક</span>
              </span>
            ) : subStatus?.state === 'upcoming' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                <span>1 જૂન થી</span>
              </span>
            ) : hasDemo ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 dark:bg-violet-950/80 text-violet-900 dark:text-violet-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                <Gift className="h-3 w-3" />
                <span>1 ડેમો</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                <Lock className="h-3 w-3" />
                <span>₹{priceInr}</span>
              </span>
            )}
          </div>
        </div>

        {/* Clean Action Buttons */}
        <div className="space-y-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
          {isUnlocked || hasDemo ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid={`paper_subject_${bp.subjectId}_board80`}
                  onClick={() => void handleStartNewPaper(bp.subjectId, 'board_80')}
                  className="min-h-[42px] px-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Layers className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{fullBlueprintLabel}</span>
                </button>

                <button
                  type="button"
                  data-testid={`paper_subject_${bp.subjectId}_custom`}
                  onClick={() => void handleStartNewPaper(bp.subjectId, 'custom_marks')}
                  className="min-h-[42px] px-2.5 rounded-xl bg-[#EFF4FA] dark:bg-[#0F172A] hover:bg-blue-100 dark:hover:bg-slate-800 border border-[#CBD5E1] dark:border-[#334155] text-[#1E3A8A] dark:text-[#93C5FD] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">કસ્ટમ માર્ક્સ</span>
                </button>
              </div>

              {!isUnlocked && (
                <button
                  type="button"
                  data-testid={`paper_subject_${bp.subjectId}_unlock_btn`}
                  onClick={() => openUnlockModal(bp.subjectId)}
                  className="w-full min-h-[36px] rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-300/80 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>અનલૉક કરો • ₹{priceInr}</span>
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              data-testid={`paper_subject_${bp.subjectId}_locked_unlock_btn`}
              onClick={() => openUnlockModal(bp.subjectId)}
              className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#B45309] hover:to-[#92400E] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>અનલૉક કરો • ₹{priceInr}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  // ================= STAGE 1: HOME (FOLDERS: STD 10 + STD 9 TST + SAVED PAPERS) =================
  if (stage === 'subjects' || !blueprint || !bank) {
    const std10UnlockedCount = STD10_PAPER_SUBJECTS.filter((bp) =>
      studentHasPaperAccess(student, bp.subjectId, isAdmin)
    ).length;
    const tstUnlocked = studentHasPaperAccess(student, 'tst_paper_1', isAdmin);

    return (
      <div className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] pb-12">
        <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
          <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  data-testid="paper_gen_back_home_btn"
                  onClick={onBack}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  aria-label="પાછા જાઓ"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h1 className="text-base sm:text-lg font-extrabold truncate">
                  પેપર જનરેટ
                </h1>
              </div>

              {isAdmin ? (
                <span className="shrink-0 rounded-full bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] px-2.5 py-1 text-[11px] font-extrabold">
                  Admin
                </span>
              ) : (
                <button
                  type="button"
                  data-testid="paper_header_unlock_code_btn"
                  onClick={() => openUnlockModal('any')}
                  className="shrink-0 min-h-[38px] px-3 rounded-xl bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>કોડ નાખો</span>
                </button>
              )}
            </div>

            {/* Home 2-Tab Switcher */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="paper_home_tab_create"
                onClick={() => setHomeTab('create')}
                className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                  homeTab === 'create'
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm'
                    : 'bg-[#FAF9F5] dark:bg-[#0F172A] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>નવું પેપર</span>
              </button>
              <button
                type="button"
                data-testid="paper_home_tab_saved"
                onClick={() => setHomeTab('saved')}
                className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
                  homeTab === 'saved'
                    ? 'bg-[#6D28D9] text-white border-[#6D28D9] shadow-sm'
                    : 'bg-[#FAF9F5] dark:bg-[#0F172A] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                }`}
              >
                <FolderOpen className="h-4 w-4" />
                <span>બનાવેલા પેપર્સ ({savedPapers.length})</span>
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-3 sm:px-5 pt-5 space-y-5">
          {homeTab === 'saved' ? (
            <PaperSavedList
              papers={savedPapers}
              isLoading={isLoadingSaved}
              busyPaperId={busySavedPaperId}
              includeAnswers={includeAnswers}
              onToggleIncludeAnswers={setIncludeAnswers}
              onOpenPreview={(paper) => void handleOpenSavedPaper(paper, 'preview')}
              onEditPaper={(paper) => void handleOpenSavedPaper(paper, 'builder')}
              onQuickAction={(paper, act) => void handleQuickSavedAction(paper, act)}
              onDeletePaper={(paper) => void handleDeleteSavedPaper(paper)}
              onStartNew={() => setHomeTab('create')}
            />
          ) : (
            <>
              {isLoadingBank ? (
                <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-10 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-[#6D28D9]" />
                  <p className="text-sm font-bold">પ્રશ્નબેંક લોડ થઈ રહી છે…</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* ================= FOLDER 1: ધોરણ 10 પેપર ================= */}
                  <section
                    data-testid="paper_folder_std10"
                    className="rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.10)] overflow-hidden"
                  >
                    <button
                      type="button"
                      data-testid="paper_folder_std10_toggle"
                      onClick={() => setStd10FolderOpen((v) => !v)}
                      className="w-full px-4 py-3.5 bg-gradient-to-r from-[#F8FAFC] to-white dark:from-[#0F172A]/60 dark:to-[#1E293B] flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <ProFolderGraphic
                          size="sm"
                          tabColor="#1E3A8A"
                          frontStart="#3B82F6"
                          frontEnd="#1D4ED8"
                          icon={<BookOpen className="h-3.5 w-3.5" />}
                        />
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                            ધોરણ 10 પેપર
                          </h3>
                          {std10UnlockedCount === STD10_PAPER_SUBJECTS.length ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                              <Unlock className="h-3 w-3" />
                              <span>અનલૉક</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                              <Lock className="h-3 w-3" />
                              <span>₹{PRICE_PAPER_SINGLE} • બધા ₹{PRICE_PAPER_STD10_ALL}</span>
                            </span>
                          )}
                        </div>
                      </div>
                      {std10FolderOpen ? (
                        <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {std10UnlockedCount < STD10_PAPER_SUBJECTS.length && (
                      <div
                        data-testid="paper_std10_all_offer_strip"
                        className="px-4 py-3 border-t border-amber-200/80 dark:border-amber-800/50 bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7]/75 to-[#EFF6FF]/60 dark:from-[#451A03]/55 dark:via-[#1E293B] dark:to-[#1E1B4B]/40 flex flex-wrap items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D97706] text-white px-2 py-0.5 text-[10px] font-extrabold">
                              <Sparkles className="h-2.5 w-2.5" />
                              <span>બંડલ ઓફર</span>
                            </span>
                            <span className="text-xs sm:text-sm font-extrabold text-[#92400E] dark:text-[#FDE68A]">
                              ધોરણ 10 ના બધા પેપર માત્ર ₹{PRICE_PAPER_STD10_ALL} માં
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-[#78350F]/90 dark:text-[#FDE68A]/85 leading-snug">
                            ગણિત, વિજ્ઞાન, સા.વિ., ગુજરાતી, English, હિન્દી અને સંસ્કૃત (7 વિષય)
                          </p>
                        </div>

                        <button
                          type="button"
                          data-testid="paper_std10_all_unlock_btn"
                          onClick={() => openUnlockModal('std10_all')}
                          className="min-h-[44px] px-3.5 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#B45309] hover:to-[#92400E] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          <span>અનલૉક • ₹{PRICE_PAPER_STD10_ALL}</span>
                        </button>
                      </div>
                    )}

                    {std10FolderOpen && (
                      <div className="p-3.5 sm:p-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {STD10_PAPER_SUBJECTS.map((bp) => renderPaperSubjectCard(bp))}
                      </div>
                    )}
                  </section>

                  {/* ================= FOLDER 2: ધોરણ 9 પેપર -> SUBFOLDER: TST પેપર ================= */}
                  <section
                    data-testid="paper_folder_std9"
                    className="rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/90 dark:border-slate-700/80 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.10)] overflow-hidden"
                  >
                    <button
                      type="button"
                      data-testid="paper_folder_std9_toggle"
                      onClick={() => setStd9FolderOpen((v) => !v)}
                      className="w-full px-4 py-3.5 bg-gradient-to-r from-[#F5F3FF]/80 to-white dark:from-[#1E1B4B]/40 dark:to-[#1E293B] flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <ProFolderGraphic
                          size="sm"
                          tabColor="#4C1D95"
                          frontStart="#8B5CF6"
                          frontEnd="#6D28D9"
                          icon={<FileText className="h-3.5 w-3.5" />}
                        />
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                            ધોરણ 9 પેપર
                          </h3>
                          {tstUnlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                              <Unlock className="h-3 w-3" />
                              <span>અનલૉક</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 px-2.5 py-0.5 text-[10px] font-extrabold">
                              <Lock className="h-3 w-3" />
                              <span>₹{PRICE_PAPER_TST_BUNDLE}</span>
                            </span>
                          )}
                        </div>
                      </div>
                      {std9FolderOpen ? (
                        <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {std9FolderOpen && (
                      <div className="p-3.5 sm:p-4 border-t border-slate-100 dark:border-slate-800">
                        {/* Inner Subfolder: TST પેપર */}
                        <div
                          data-testid="paper_subfolder_tst"
                          className="rounded-2xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-violet-200/80 dark:border-violet-900/60 overflow-hidden"
                        >
                          <div className="px-3.5 py-3 bg-violet-50/60 dark:bg-violet-950/30 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              data-testid="paper_subfolder_tst_toggle"
                              onClick={() => setTstSubfolderOpen((v) => !v)}
                              className="flex items-center gap-3 text-left cursor-pointer min-w-0 flex-1"
                            >
                              <ProFolderGraphic
                                size="sm"
                                tabColor="#115E59"
                                frontStart="#14B8A6"
                                frontEnd="#0F766E"
                                icon={<Folder className="h-3.5 w-3.5" />}
                              />
                              <span className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                                TST પેપર
                              </span>
                            </button>

                            <div className="flex items-center gap-2 shrink-0">
                              {!tstUnlocked && (
                                <button
                                  type="button"
                                  data-testid="paper_tst_bundle_unlock_btn"
                                  onClick={() => openUnlockModal('tst_paper_1')}
                                  className="min-h-[34px] px-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer shadow-xs"
                                >
                                  <KeyRound className="h-3.5 w-3.5" />
                                  <span>₹{PRICE_PAPER_TST_BUNDLE}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setTstSubfolderOpen((v) => !v)}
                                className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center hover:bg-violet-100 dark:hover:bg-violet-900/40 cursor-pointer"
                                aria-label="TST ફોલ્ડર ખોલો/બંધ કરો"
                              >
                                {tstSubfolderOpen ? (
                                  <ChevronDown className="h-4 w-4 text-[#6D28D9]" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 text-[#6D28D9]" />
                                )}
                              </button>
                            </div>
                          </div>

                          {tstSubfolderOpen && (
                            <div className="p-3 sm:p-3.5 border-t border-violet-200/70 dark:border-violet-900/50 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                              {STD9_TST_PAPER_SUBJECTS.map((bp) => renderPaperSubjectCard(bp))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* Compact Recent Generated Papers Strip */}
              {savedPapers.length > 0 && (
                <section className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold flex items-center gap-1.5">
                      <FolderOpen className="h-4 w-4 text-[#6D28D9]" />
                      <span>તાજેતરમાં બનાવેલા પેપર્સ</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setHomeTab('saved')}
                      className="text-xs font-extrabold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                    >
                      બધા જુઓ ({savedPapers.length}) →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {savedPapers.slice(0, 3).map((paper) => {
                      const bp = PAPER_BLUEPRINTS[paper.subjectId];
                      return (
                        <button
                          key={paper.id}
                          type="button"
                          onClick={() => void handleOpenSavedPaper(paper, 'preview')}
                          className="text-left rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#6D28D9] p-3 transition-colors cursor-pointer space-y-1"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-extrabold text-[#1E3A8A] dark:text-[#93C5FD] truncate">
                              {bp.subjectNameGu}
                            </span>
                            <span className="rounded bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] px-1.5 py-0.5 text-[10px] font-extrabold shrink-0">
                              {paper.totalMarks} ગુણ
                            </span>
                          </div>
                          <div className="text-xs font-bold truncate">
                            {paper.metadata.examName || 'પેપર'}
                          </div>
                          <div className="text-[10px] text-[#64748B] truncate">
                            {paper.metadata.schoolName || 'પ્રિવ્યુ / PDF માટે ખોલો'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </main>
        {renderUnlockModal()}
      </div>
    );
  }

  const subjectDisplayTitle = formatSubjectDisplayTitle(blueprint);
  const resolvedMarks = resolvedPlan?.totalMarks ?? blueprint.totalMarks;

  // ================= STAGE 3: COMPACT WYSIWYG A4 PREVIEW & OUTPUT =================
  if (stage === 'preview') {
    const canEditInBuilder = studentHasPaperAccess(student, blueprint.subjectId, isAdmin);
    return (
      <div className="min-h-[100dvh] bg-[#EFF4FA] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] pb-16">
        <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
          <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                data-testid="paper_preview_back_builder_btn"
                onClick={() => {
                  if (canEditInBuilder) {
                    setStage('builder');
                  } else {
                    activeDemoSessionSubjectRef.current = null;
                    setStage('subjects');
                  }
                }}
                className="min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-extrabold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{canEditInBuilder ? 'પ્રશ્નો બદલો' : 'ફોલ્ડર્સ પર જાઓ'}</span>
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold truncate">
                  પેપર પ્રિવ્યુ — {blueprint.subjectNameGu}
                </h1>
                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                  {paperMode === 'board_80' ? 'બોર્ડ બ્લુપ્રિન્ટ' : 'કસ્ટમ માર્ક્સ'} • કુલ ગુણ{' '}
                  {resolvedMarks} • 11pt Anek Gujarati
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="paper_preview_goto_saved_btn"
              onClick={() => {
                activeDemoSessionSubjectRef.current = null;
                setHomeTab('saved');
                setStage('subjects');
              }}
              className="min-h-[38px] px-2.5 rounded-xl bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">બનાવેલા પેપર્સ</span>
            </button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-3 sm:px-5 pt-4 space-y-4">
          {!studentHasPaperAccess(student, blueprint.subjectId, isAdmin) && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-amber-950 dark:text-amber-200">
                <Gift className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0" />
                <span>
                  1 ફ્રી ડેમો મોડ — અનલિમિટેડ પેપર માટે ₹{getPaperPriceInr(blueprint.subjectId)} માં
                  અનલૉક કરો.
                </span>
              </div>
              <button
                type="button"
                onClick={() => openUnlockModal(blueprint.subjectId)}
                className="min-h-[34px] px-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>અનલૉક (₹{getPaperPriceInr(blueprint.subjectId)})</span>
              </button>
            </div>
          )}

          {/* Paper Header Details Form + Save + 3 PDF Actions */}
          <section className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] p-4 shadow-sm space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#6D28D9]" />
                <span>પેપરની વિગતો ભરો</span>
              </h2>
              <button
                type="button"
                disabled={isSavingPaper}
                data-testid="paper_save_record_btn"
                onClick={() => void handleSaveMetadataNow()}
                className={`min-h-[34px] px-3 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                  hasUnsavedMetaChanges
                    ? 'bg-[#6D28D9] text-white'
                    : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                }`}
              >
                {isSavingPaper ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : hasUnsavedMetaChanges ? (
                  <Save className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                <span>
                  {isSavingPaper
                    ? 'સેવ થઈ રહ્યું છે…'
                    : hasUnsavedMetaChanges
                      ? 'ફેરફાર સેવ કરો'
                      : 'બનાવેલા પેપર્સમાં સેવ ✓'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="sm:col-span-2 lg:col-span-2">
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                  શાળાનું નામ (School Name)
                </label>
                <input
                  type="text"
                  data-testid="paper_meta_school_input"
                  value={metadata.schoolName}
                  onChange={(e) => updateMetaField('schoolName', e.target.value)}
                  placeholder="દા.ત. શ્રી સરસ્વતી વિદ્યાલય, અમદાવાદ"
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                  વિષય અને ગુણ (Auto)
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${subjectDisplayTitle} • ${resolvedMarks} ગુણ`}
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-slate-100 dark:bg-slate-800/80 px-3 text-xs sm:text-sm font-extrabold text-[#1E3A8A] dark:text-[#93C5FD]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                  પરીક્ષા (Exam)
                </label>
                <input
                  type="text"
                  data-testid="paper_meta_exam_input"
                  value={metadata.examName}
                  onChange={(e) => updateMetaField('examName', e.target.value)}
                  placeholder="દા.ત. પ્રથમ પરીક્ષા"
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {EXAM_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateMetaField('examName', preset)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold border cursor-pointer ${
                        metadata.examName === preset
                          ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                  તારીખ (Date)
                </label>
                <input
                  type="date"
                  data-testid="paper_meta_date_input"
                  value={metadata.examDate}
                  onChange={(e) => updateMetaField('examDate', e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                  સમય (Time)
                </label>
                <input
                  type="text"
                  data-testid="paper_meta_time_input"
                  value={metadata.examTime}
                  onChange={(e) => updateMetaField('examTime', e.target.value)}
                  placeholder="3 કલાક"
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#475569] dark:text-[#94A3B8] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={Boolean(metadata.showYearTags)}
                onChange={(e) => updateMetaField('showYearTags', e.target.checked)}
                className="h-4 w-4 accent-[#6D28D9] rounded"
              />
              <span>પ્રશ્નની સાથે બોર્ડ વર્ષ ટેગ બતાવો (દા.ત. March-2024)</span>
            </label>

            {/* Answer Key Option: Without Answers vs With Answers (from Quick Book) */}
            <div className="rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-2.5 space-y-2">
              <div className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                PDF વિકલ્પ પસંદ કરો (Answer Key) :
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="paper_pdf_mode_without_answers"
                  onClick={() => setIncludeAnswers(false)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer text-center ${
                    !includeAnswers
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm'
                      : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                  }`}
                >
                  <div>Answer Key વિના</div>
                  <div className="text-[10px] font-semibold opacity-85">ફક્ત પ્રશ્નપત્ર PDF</div>
                </button>
                <button
                  type="button"
                  data-testid="paper_pdf_mode_with_answers"
                  onClick={() => setIncludeAnswers(true)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer text-center ${
                    includeAnswers
                      ? 'bg-[#047857] text-white border-[#047857] shadow-sm'
                      : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                  }`}
                >
                  <div>Answers સાથે</div>
                  <div className="text-[10px] font-semibold opacity-85">પેપર + પુસ્તકના ઉત્તરો</div>
                </button>
              </div>
            </div>

            {/* A4 Page Column Layout Selector: 2 Columns (Default, Fewer Pages) vs 1 Column */}
            <div className="rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-2.5 space-y-2">
              <div className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                A4 પેજ લેઆઉટ (કોલમ) :
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="paper_layout_2col_btn"
                  onClick={() => updateMetaField('layoutColumns', 2)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer text-center ${
                    (metadata.layoutColumns ?? 2) === 2
                      ? 'bg-[#6D28D9] text-white border-[#6D28D9] shadow-sm'
                      : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                  }`}
                >
                  <div>2 કોલમ (ઓછા પેજ)</div>
                  <div className="text-[10px] font-semibold opacity-85">પ્રોફેશનલ કોમ્પેક્ટ A4</div>
                </button>
                <button
                  type="button"
                  data-testid="paper_layout_1col_btn"
                  onClick={() => updateMetaField('layoutColumns', 1)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer text-center ${
                    (metadata.layoutColumns ?? 2) === 1
                      ? 'bg-[#6D28D9] text-white border-[#6D28D9] shadow-sm'
                      : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                  }`}
                >
                  <div>1 કોલમ (ફુલ પહોળાઈ)</div>
                  <div className="text-[10px] font-semibold opacity-85">સિંગલ કોલમ A4</div>
                </button>
              </div>
            </div>

            {/* 3 Primary Output Buttons: Download PDF, WhatsApp Share, Print */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={busyAction !== null}
                data-testid="paper_download_pdf_btn"
                onClick={() => void handleOutputAction('download')}
                className="min-h-[48px] rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                {busyAction === 'download' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>{includeAnswers ? 'PDF ડાઉનલોડ (Answers સાથે)' : 'Paper Download (PDF)'}</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                data-testid="paper_whatsapp_share_btn"
                onClick={() => void handleOutputAction('whatsapp')}
                className="min-h-[48px] rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                {busyAction === 'whatsapp' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>WhatsApp Share</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                data-testid="paper_print_pdf_btn"
                onClick={() => void handleOutputAction('print')}
                className="min-h-[48px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-60"
              >
                {busyAction === 'print' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Printer className="h-4 w-4" />
                )}
                <span>Print (A4)</span>
              </button>
            </div>

            {statusMessage && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${
                  statusMessage.isError
                    ? 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-900'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-900'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMessage.text}</span>
              </div>
            )}
          </section>

          {/* Compact WYSIWYG A4 Page Thumbnail Preview (100% matching PDF!) */}
          <PaperCompactPreview
            blueprint={blueprint}
            bank={bank}
            buildInput={currentBuildInput}
            metadata={metadata}
            includeAnswers={includeAnswers}
          />
        </main>
        {renderUnlockModal()}
      </div>
    );
  }

  // ================= STAGE 2B: CUSTOM MARKS BUILDER =================
  if (paperMode === 'custom_marks') {
    return (
      <PaperCustomBuilder
        blueprint={blueprint}
        bank={bank}
        customItems={customItems}
        onChangeItems={setCustomItems}
        onBack={() => {
          activeDemoSessionSubjectRef.current = null;
          setStage('subjects');
        }}
        onGeneratePreview={handleOpenPreviewFromBuilder}
      />
    );
  }

  // ================= STAGE 2A: BOARD 80-MARK SLOT BUILDER =================
  const currentSection =
    blueprint.sections.find((s) => s.id === activeSection) ?? blueprint.sections[0];

  let lastBuilderHeading = '';

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] pb-28">
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                data-testid="paper_builder_back_subjects_btn"
                onClick={() => {
                  activeDemoSessionSubjectRef.current = null;
                  setStage('subjects');
                }}
                className="min-h-[42px] min-w-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label="વિષય બદલો"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold truncate">
                  {subjectDisplayTitle} —{' '}
                  {blueprint.subjectId === 'tst_paper_1' || blueprint.subjectId === 'tst_paper_2'
                    ? `SEB બ્લુપ્રિન્ટ (${blueprint.totalMarks} ગુણ)`
                    : `બોર્ડ ${blueprint.totalMarks} ગુણ`}
                </h1>
                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                  {selectedCount} / {totalSlotCount} પ્રશ્નો પસંદ • કુલ ગુણ {blueprint.totalMarks}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-testid="paper_auto_fill_btn"
                onClick={handleAutoFillMissing}
                title="બાકીના પ્રશ્નો ઓટો પસંદ કરો"
                className="min-h-[40px] px-2.5 rounded-xl bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ઓટો ભરો</span>
              </button>
              <button
                type="button"
                data-testid="paper_random_fill_btn"
                onClick={handleRandomPaper}
                title="રેન્ડમ નવું પેપર બનાવો"
                className="min-h-[40px] px-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" />
                <span className="hidden sm:inline">રેન્ડમ</span>
              </button>
              {selectedCount > 0 && (
                <button
                  type="button"
                  data-testid="paper_clear_all_btn"
                  onClick={handleClearSelections}
                  title="બધા ક્લિયર કરો"
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                  aria-label="ક્લિયર"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Vibhag / Section A..E Tabs */}
          <div
            className={`grid gap-1.5 ${
              blueprint.sections.length >= 5 ? 'grid-cols-5' : 'grid-cols-4'
            }`}
          >
            {blueprint.sections.map((sec) => {
              const secSelected = sec.slots.filter((sl) => Boolean(selections[sl.slotKey])).length;
              const secComplete = secSelected === sec.slots.length;
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-testid={`paper_section_tab_${sec.id}`}
                  onClick={() => setActiveSection(sec.id)}
                  className={`min-h-[44px] rounded-xl px-1.5 py-1.5 text-center border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm'
                      : secComplete
                        ? 'bg-[#D1FAE5]/70 dark:bg-[#064E3B]/50 border-[#047857]/40 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <div className="text-[11px] sm:text-xs font-extrabold leading-tight flex items-center justify-center gap-0.5">
                    <span>
                      {blueprint.subjectId === 'english' ? `Sec ${sec.id}` : `વિભાગ ${sec.id}`}
                    </span>
                    {secComplete && <Check className="h-3 w-3 shrink-0" />}
                  </div>
                  <div className="text-[10px] font-bold opacity-90 tabular-nums">
                    {secSelected}/{sec.slots.length} • {sec.marksBadge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-5 pt-4 space-y-3">
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] p-3.5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-[#1E3A8A] dark:text-[#93C5FD]">
              {currentSection.title}
            </span>
            <span className="rounded-full bg-[#EFF4FA] dark:bg-[#0F172A] px-2.5 py-0.5 text-xs font-extrabold">
              {currentSection.marksBadge} ગુણ
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#334155] dark:text-[#CBD5E1] mt-1">
            {currentSection.instruction}
          </p>
        </div>

        {/* Slot Cards with Verbatim Chapter Name Badge (Selector-Only!) */}
        <div className="space-y-2.5">
          {currentSection.slots.map((slot) => {
            const showGroupHeader =
              Boolean(slot.subGroupHeading) && slot.subGroupHeading !== lastBuilderHeading;
            if (slot.subGroupHeading) lastBuilderHeading = slot.subGroupHeading;

            const pool = bank.pools[slot.poolId] ?? [];
            const pickedId = selections[slot.slotKey];
            const pickedQuestion = pool.find((q) => q.id === pickedId) ?? null;
            const slotChapterName =
              pickedQuestion?.chapterName || getChapterNameForPool(slot.poolId) || '';

            return (
              <React.Fragment key={slot.slotKey}>
                {showGroupHeader && (
                  <div className="pt-2 px-1 text-xs sm:text-sm font-extrabold text-[#1E3A8A] dark:text-[#93C5FD]">
                    {slot.subGroupHeading}
                  </div>
                )}

                <div
                  data-testid={`paper_slot_${slot.slotKey}`}
                  className={`rounded-2xl bg-white dark:bg-[#1E293B] border p-3.5 shadow-sm space-y-2.5 transition-colors ${
                    pickedQuestion
                      ? 'border-[#047857]/50 dark:border-[#34D399]/40'
                      : 'border-[#E2E8F0] dark:border-[#334155]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                            pickedQuestion
                              ? 'bg-[#047857] text-white'
                              : 'bg-[#1E3A8A] text-white'
                          }`}
                        >
                          {slot.label}
                        </span>
                        {slot.choiceLabel && (
                          <span className="rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 px-2 py-0.5 text-[10px] font-extrabold">
                            {slot.choiceLabel}
                          </span>
                        )}
                        <span className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]">
                          {slot.marks} ગુણ
                          {slot.isOptionalAlternative ? ' (વિકલ્પ)' : ''} • Book માં {pool.length}{' '}
                          પ્રશ્નો
                        </span>
                      </div>

                      {slotChapterName && (
                        <div className="inline-flex items-center gap-1 rounded-md bg-[#EDE9FE] dark:bg-[#2E1065]/70 text-[#5B21B6] dark:text-[#DDD6FE] px-2 py-0.5 text-[11px] font-extrabold max-w-full">
                          <BookOpen className="h-3 w-3 shrink-0" />
                          <span className="truncate">{slotChapterName}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleShuffleSingleSlot(slot)}
                        title="અન્ય પ્રશ્ન લાવો"
                        className="min-h-[38px] min-w-[38px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        aria-label={`${slot.label} બદલો`}
                      >
                        <Shuffle className="h-3.5 w-3.5 text-[#475569] dark:text-[#94A3B8]" />
                      </button>
                      <button
                        type="button"
                        data-testid={`pick_slot_btn_${slot.slotKey}`}
                        onClick={() => {
                          setPickerSlot(slot);
                          setPickerSearch('');
                        }}
                        className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                          pickedQuestion
                            ? 'bg-[#EFF4FA] dark:bg-[#0F172A] text-[#1E3A8A] dark:text-[#93C5FD] border border-[#CBD5E1] dark:border-[#334155]'
                            : 'bg-[#6D28D9] hover:bg-[#5B21B6] text-white'
                        }`}
                      >
                        <span>{pickedQuestion ? 'બદલો' : 'પ્રશ્ન પસંદ કરો'}</span>
                      </button>
                    </div>
                  </div>

                  {pickedQuestion ? (
                    <div className="rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-2.5 text-xs sm:text-sm space-y-1.5">
                      <p className="font-semibold leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                        <MathFormattedText text={formatQuestionPrompt(slot, pickedQuestion, false)} />
                        {pickedQuestion.yearTag && (
                          <span className="ml-1.5 inline-block rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 text-[10px] font-bold">
                            {pickedQuestion.yearTag}
                          </span>
                        )}
                        {pickedQuestion.figureUrl && (
                          <span className="ml-1.5 inline-block rounded bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-200 px-1.5 py-0.5 text-[10px] font-extrabold">
                            આકૃતિ સહિત
                          </span>
                        )}
                      </p>
                      {pickedQuestion.figureUrl && (
                        <div className="rounded-xl bg-white p-1.5 inline-flex items-center justify-center max-w-full">
                          <img
                            src={pickedQuestion.figureUrl}
                            alt={pickedQuestion.figureAlt || 'પ્રશ્નની આકૃતિ'}
                            loading="lazy"
                            className="w-auto h-auto max-w-full object-contain"
                          />
                        </div>
                      )}
                      {slot.format === 'mcq' &&
                        pickedQuestion.options &&
                        pickedQuestion.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                            {pickedQuestion.options.map((opt, idx) => (
                              <span key={idx}>
                                ({['A', 'B', 'C', 'D'][idx] ?? idx + 1}){' '}
                                <MathFormattedText text={opt} />
                              </span>
                            ))}
                          </div>
                        )}
                      {pickedQuestion.matchingTable && (
                        <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                          જોડકાં કોષ્ટક ({pickedQuestion.matchingTable.leftItems.length} જોડી)
                        </div>
                      )}
                      {pickedQuestion.dataTable && pickedQuestion.dataTable.rows.length > 0 && (
                        <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                          આવૃત્તિ વિતરણ કોષ્ટક ({pickedQuestion.dataTable.rows[0].length} સ્તંભ)
                        </div>
                      )}
                      {pickedQuestion.subItems && pickedQuestion.subItems.length > 0 && (
                        <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-0.5 pl-2">
                          {pickedQuestion.subItems.map((sub, sIdx) => (
                            <div key={sIdx}>
                              <MathFormattedText text={sub} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPickerSlot(slot);
                        setPickerSearch('');
                      }}
                      className="w-full text-left rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] px-3 py-2.5 text-xs text-[#64748B] dark:text-[#94A3B8] hover:border-[#6D28D9] cursor-pointer"
                    >
                      Quick Book ના {slot.label} માંથી પસંદ કરવા અહીં ટચ કરો…
                    </button>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </main>

      {/* Sticky Bottom Generate Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-t border-[#CBD5E1] dark:border-[#334155] pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
              {allSelected
                ? 'બધા વિભાગ તૈયાર છે!'
                : `${selectedCount} / ${totalSlotCount} પ્રશ્નો પસંદ થયા`}
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
              {allSelected
                ? 'હવે Paper Generate દબાવી A4 પ્રિવ્યુ જુઓ'
                : 'બાકીના સ્લોટ આપોઆપ Book માંથી ભરાઈ જશે'}
            </div>
          </div>

          <button
            type="button"
            data-testid="paper_generate_preview_btn"
            onClick={handleOpenPreviewFromBuilder}
            className="min-h-[46px] px-4 sm:px-6 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer shrink-0"
          >
            <Eye className="h-4 w-4" />
            <span>Paper Generate</span>
          </button>
        </div>
      </div>

      {/* Book Question Picker Modal (Shows Chapter Name on Every Question!) */}
      {pickerSlot && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-2xl max-h-[88dvh] bg-white dark:bg-[#1E293B] rounded-t-3xl sm:rounded-2xl border border-[#CBD5E1] dark:border-[#334155] shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#E2E8F0] dark:border-[#334155] space-y-2.5 shrink-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold truncate">
                    {pickerSlot.label} — Quick Book પ્રશ્નો ({pickerPool.length})
                  </h2>
                  {getChapterNameForPool(pickerSlot.poolId) && (
                    <div className="inline-flex items-center gap-1 mt-1 rounded-md bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] px-2 py-0.5 text-[11px] font-extrabold">
                      <BookOpen className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        {getChapterNameForPool(pickerSlot.poolId)}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPickerSlot(null)}
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  aria-label="બંધ કરો"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="પ્રશ્ન, પાઠનું નામ કે વર્ષ શોધો..."
                  className="w-full h-10 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] pl-9 pr-3 text-xs sm:text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
              </div>
            </div>

            <div className="overflow-y-auto p-3 sm:p-4 space-y-2.5 flex-1">
              {filteredPickerPool.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-8">
                  આ શોધ મુજબ કોઈ પ્રશ્ન મળ્યો નથી.
                </p>
              ) : (
                filteredPickerPool.map((item, idx) => {
                  const isCurrent = selections[pickerSlot.slotKey] === item.id;
                  const usedElsewhere = siblingSelectedIds.has(item.id);
                  const itemChapter =
                    item.chapterName || getChapterNameForPool(pickerSlot.poolId) || '';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`picker_option_${idx}`}
                      onClick={() => {
                        setSelections((prev) => ({
                          ...prev,
                          [pickerSlot.slotKey]: item.id,
                        }));
                        setPickerSlot(null);
                      }}
                      className={`w-full text-left rounded-2xl border p-3 transition-all cursor-pointer space-y-1.5 ${
                        isCurrent
                          ? 'bg-[#EDE9FE] dark:bg-[#2E1065]/60 border-[#6D28D9]'
                          : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155] hover:border-[#6D28D9]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-extrabold text-[#1E3A8A] dark:text-[#93C5FD]">
                            #{idx + 1}
                          </span>
                          {itemChapter && (
                            <span className="rounded bg-violet-100 dark:bg-violet-950/70 text-violet-900 dark:text-violet-200 px-1.5 py-0.5 text-[10px] font-extrabold">
                              {itemChapter}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {item.figureUrl && (
                            <span className="rounded bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-200 px-1.5 py-0.5 text-[10px] font-extrabold">
                              આકૃતિ સહિત
                            </span>
                          )}
                          {item.yearTag && (
                            <span className="rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 text-[10px] font-bold">
                              {item.yearTag}
                            </span>
                          )}
                          {usedElsewhere && (
                            <span className="rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-1.5 py-0.5 text-[10px] font-bold">
                              અન્ય સ્લોટમાં પસંદ
                            </span>
                          )}
                          {isCurrent && (
                            <span className="rounded bg-[#047857] text-white px-2 py-0.5 text-[10px] font-extrabold">
                              પસંદ થયેલ ✓
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                        <MathFormattedText text={formatQuestionPrompt(pickerSlot, item, false)} />
                      </p>

                      {item.figureUrl && (
                        <div className="rounded-xl bg-white p-1.5 inline-flex items-center justify-center max-w-full">
                          <img
                            src={item.figureUrl}
                            alt={item.figureAlt || 'પ્રશ્નની આકૃતિ'}
                            loading="lazy"
                            className="w-auto h-auto max-w-full object-contain"
                          />
                        </div>
                      )}

                      {pickerSlot.format === 'mcq' && item.options && item.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                          {item.options.map((opt, oIdx) => (
                            <span key={oIdx}>
                              ({['A', 'B', 'C', 'D'][oIdx] ?? oIdx + 1}){' '}
                              <MathFormattedText text={opt} />
                            </span>
                          ))}
                        </div>
                      )}

                      {item.matchingTable && (
                        <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] space-y-0.5">
                          {item.matchingTable.leftItems.slice(0, 3).map((l, lIdx) => (
                            <div key={lIdx}>• {l}</div>
                          ))}
                        </div>
                      )}

                      {item.subItems && item.subItems.length > 0 && (
                        <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-0.5 pl-2">
                          {item.subItems.map((sub, sIdx) => (
                            <div key={sIdx}>
                              <MathFormattedText text={sub} />
                            </div>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
