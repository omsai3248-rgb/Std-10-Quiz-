import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  Printer,
  RotateCcw,
  Search,
  Send,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PAPER_BLUEPRINTS,
  PAPER_SUBJECT_LIST,
} from '../data/paperBank/paperBlueprints';
import { loadSubjectPaperBank } from '../data/paperBank';
import type {
  PaperBlueprint,
  PaperMetadata,
  PaperQuestionItem,
  PaperSectionId,
  PaperSlotSpec,
  PaperSubjectId,
  SubjectPaperBank,
} from '../data/paperBank/types';
import {
  downloadGeneratedPaperPdf,
  formatQuestionPrompt,
  formatSlotNumberLabel,
  formatSubjectDisplayTitle,
  printGeneratedPaperPdf,
  shareGeneratedPaperPdfOnWhatsApp,
} from '../utils/paperPdfExporter';

interface PaperGeneratorScreenProps {
  onBack: () => void;
  onNotify?: (message: string, isError?: boolean) => void;
}

type GeneratorStage = 'subjects' | 'builder' | 'preview';

const STORAGE_SCHOOL_NAME_KEY = 'std10_paper_gen_school_name_v1';
const STORAGE_EXAM_NAME_KEY = 'std10_paper_gen_exam_name_v1';

const EXAM_PRESETS = [
  'પ્રથમ પરીક્ષા',
  'દ્વિતીય પરીક્ષા',
  'પ્રિલિમ પરીક્ષા',
  'બોર્ડ પ્રેક્ટિસ પેપર',
];

const SUBJECT_ACCENT: Record<
  PaperSubjectId,
  { badgeBg: string; border: string; iconBg: string; desc: string }
> = {
  maths: {
    badgeBg: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    border: 'border-blue-200 dark:border-blue-900/70 hover:border-blue-500',
    iconBg: 'bg-[#1E3A8A] text-white',
    desc: 'Quick Maths 2027 Book • પ્રશ્ન 1 થી 54 • વિભાગ A, B, C, D',
  },
  science: {
    badgeBg: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    border: 'border-emerald-200 dark:border-emerald-900/70 hover:border-emerald-500',
    iconBg: 'bg-[#047857] text-white',
    desc: 'Quick Science 2027 Book • પ્રશ્ન 1 થી 54 • વિભાગ A, B, C, D',
  },
  social_science: {
    badgeBg: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    border: 'border-amber-200 dark:border-amber-900/70 hover:border-amber-500',
    iconBg: 'bg-[#B45309] text-white',
    desc: 'Quick Social Science 2027 Book • પ્રશ્ન 1 થી 54 • નકશા સહિત',
  },
};

function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateGu(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return iso.trim() || '____/____/20____';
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

function formatLeftMatchDisplay(raw: string, qNum?: number): string {
  const clean = raw.trim();
  if (!clean) return '';
  if (qNum === undefined || /^\d+\s*[.)]/.test(clean)) return clean;
  return `${qNum}. ${clean}`;
}

function buildAutoSelections(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  existing: Record<string, string>,
  mode: 'fill_missing' | 'random_all'
): Record<string, string> {
  const next: Record<string, string> = mode === 'fill_missing' ? { ...existing } : {};
  const usedInPool = new Map<string, Set<string>>();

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
      const available = pool.filter((q) => !usedSet.has(q.id));
      const candidates = available.length > 0 ? available : pool;

      const chosen =
        mode === 'random_all'
          ? candidates[Math.floor(Math.random() * candidates.length)]
          : candidates[0];
      next[slot.slotKey] = chosen.id;
      usedSet.add(chosen.id);
    }
  }
  return next;
}

export const PaperGeneratorScreen: React.FC<PaperGeneratorScreenProps> = ({
  onBack,
  onNotify,
}) => {
  const [stage, setStage] = useState<GeneratorStage>('subjects');
  const [selectedSubject, setSelectedSubject] = useState<PaperSubjectId | null>(null);
  const [bank, setBank] = useState<SubjectPaperBank | null>(null);
  const [isLoadingBank, setIsLoadingBank] = useState(false);
  const [activeSection, setActiveSection] = useState<PaperSectionId>('A');
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [pickerSlot, setPickerSlot] = useState<PaperSlotSpec | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  const [metadata, setMetadata] = useState<PaperMetadata>(() => ({
    schoolName: loadSavedText(STORAGE_SCHOOL_NAME_KEY, ''),
    examName: loadSavedText(STORAGE_EXAM_NAME_KEY, 'પ્રથમ પરીક્ષા'),
    examDate: todayIsoDate(),
    examTime: '3 કલાક',
    standardLabel: 'ધોરણ - 10',
    totalMarks: '80',
    showYearTags: false,
  }));

  const [busyAction, setBusyAction] = useState<'download' | 'whatsapp' | 'print' | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  const blueprint: PaperBlueprint | null = selectedSubject
    ? PAPER_BLUEPRINTS[selectedSubject]
    : null;

  useEffect(() => {
    saveText(STORAGE_SCHOOL_NAME_KEY, metadata.schoolName);
  }, [metadata.schoolName]);

  useEffect(() => {
    saveText(STORAGE_EXAM_NAME_KEY, metadata.examName);
  }, [metadata.examName]);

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

  const handleChooseSubject = async (subjectId: PaperSubjectId) => {
    setSelectedSubject(subjectId);
    setIsLoadingBank(true);
    setSelections({});
    setActiveSection('A');
    setStatusMessage(null);
    const bp = PAPER_BLUEPRINTS[subjectId];
    setMetadata((prev) => ({
      ...prev,
      examTime: bp.defaultTime,
      standardLabel: bp.standardLabel,
      totalMarks: String(bp.totalMarks),
    }));
    try {
      const loaded = await loadSubjectPaperBank(subjectId);
      setBank(loaded);
      setStage('builder');
    } catch {
      onNotify?.('પુસ્તકના પ્રશ્નો લોડ કરવામાં મુશ્કેલી આવી. ફરી પ્રયાસ કરો.', true);
    } finally {
      setIsLoadingBank(false);
    }
  };

  const handleAutoFillMissing = () => {
    if (!blueprint || !bank) return;
    setSelections((prev) => buildAutoSelections(blueprint, bank, prev, 'fill_missing'));
  };

  const handleRandomPaper = () => {
    if (!blueprint || !bank) return;
    setSelections(buildAutoSelections(blueprint, bank, {}, 'random_all'));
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

  const handleOpenPreview = () => {
    if (!blueprint || !bank) return;
    if (!allSelected) {
      setSelections((prev) => buildAutoSelections(blueprint, bank, prev, 'fill_missing'));
    }
    setStatusMessage(null);
    setStage('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOutputAction = async (kind: 'download' | 'whatsapp' | 'print') => {
    if (!blueprint || !bank || busyAction) return;
    setBusyAction(kind);
    setStatusMessage(null);
    try {
      if (kind === 'download') {
        const res = await downloadGeneratedPaperPdf(blueprint, bank, selections, metadata);
        const msg = `પેપર PDF ડાઉનલોડ થયું (${res.pageCount} A4 પેજ • ${res.fileName})`;
        setStatusMessage({ text: msg });
        onNotify?.(msg, false);
      } else if (kind === 'whatsapp') {
        const res = await shareGeneratedPaperPdfOnWhatsApp(blueprint, bank, selections, metadata);
        const msg = `WhatsApp શેર માટે પેપર PDF તૈયાર છે (${res.pageCount} A4 પેજ)`;
        setStatusMessage({ text: msg });
        onNotify?.(msg, false);
      } else {
        const res = await printGeneratedPaperPdf(blueprint, bank, selections, metadata);
        const msg = `પ્રિન્ટ પ્રિવ્યુ ખૂલી રહ્યું છે (${res.pageCount} A4 પેજ)`;
        setStatusMessage({ text: msg });
        onNotify?.(msg, false);
      }
    } catch {
      const errMsg = 'PDF બનાવવામાં ખામી આવી. કૃપા કરીને ફરી પ્રયાસ કરો.';
      setStatusMessage({ text: errMsg, isError: true });
      onNotify?.(errMsg, true);
    } finally {
      setBusyAction(null);
    }
  };

  // ================= STAGE 1: SUBJECT PICKER =================
  if (stage === 'subjects' || !blueprint || !bank) {
    return (
      <div className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] pb-12">
        <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
          <div className="max-w-4xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                data-testid="paper_gen_back_home_btn"
                onClick={onBack}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label="પાછા જાઓ"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold truncate">
                  પેપર જનરેટર (ધોરણ 10)
                </h1>
                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                  Quick Book પ્રશ્નબેંક • A4 • 11pt Anek Gujarati PDF
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] px-2.5 py-1 text-[11px] font-extrabold">
              GSEB 80 ગુણ
            </span>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-3 sm:px-5 pt-5 space-y-5">
          <div className="rounded-2xl bg-gradient-to-br from-[#1E3A8A] via-[#312E81] to-[#5B21B6] text-white p-5 shadow-md space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Admin Authorized Paper Studio</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold leading-snug">
              વિષય પસંદ કરો અને બોર્ડ પેપર તૈયાર કરો
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
              દરેક પ્રશ્ન ક્રમાંક (Q.1 થી Q.54) માટે Quick Book માંથી જ પ્રશ્નો પસંદ કરો, Preview માં શાળાની વિગતો ભરો અને સીધું A4 PDF ડાઉનલોડ, WhatsApp શેર અથવા Print કરો.
            </p>
          </div>

          {isLoadingBank ? (
            <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-10 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-[#6D28D9]" />
              <p className="text-sm font-bold">Quick Book પ્રશ્નબેંક લોડ થઈ રહી છે…</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {PAPER_SUBJECT_LIST.map((bp) => {
                const style = SUBJECT_ACCENT[bp.subjectId];
                const slotCount = bp.sections.reduce((acc, s) => acc + s.slots.length, 0);
                return (
                  <button
                    key={bp.subjectId}
                    type="button"
                    data-testid={`paper_subject_${bp.subjectId}`}
                    onClick={() => void handleChooseSubject(bp.subjectId)}
                    className={`text-left rounded-2xl bg-white dark:bg-[#1E293B] border-2 ${style.border} p-4 sm:p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 cursor-pointer`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`h-11 w-11 rounded-xl ${style.iconBg} flex items-center justify-center shadow-sm`}
                        >
                          <BookOpen className="h-5 w-5" />
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${style.badgeBg}`}
                        >
                          કોડ ({bp.subjectCode})
                        </span>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                          {bp.subjectNameGu}
                        </h3>
                        <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
                          {style.desc}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]">
                        <span>કુલ ગુણ : {bp.totalMarks}</span>
                        <span>{slotCount} પ્રશ્ન સ્લોટ</span>
                      </div>
                      <div className="w-full min-h-[42px] rounded-xl bg-[#6D28D9] text-white text-xs font-extrabold flex items-center justify-center gap-1.5">
                        <FileText className="h-4 w-4" />
                        <span>પેપર બનાવો</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  const subjectDisplayTitle = formatSubjectDisplayTitle(blueprint);

  // ================= STAGE 3: PAPER PREVIEW & PDF OUTPUT =================
  if (stage === 'preview') {
    return (
      <div className="min-h-[100dvh] bg-[#EFF4FA] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] pb-16">
        <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
          <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                data-testid="paper_preview_back_builder_btn"
                onClick={() => setStage('builder')}
                className="min-h-[42px] px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-extrabold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>પ્રશ્નો બદલો</span>
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold truncate">
                  પેપર પ્રિવ્યુ — {blueprint.subjectNameGu}
                </h1>
                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                  A4 સાઇઝ • 11pt Anek Gujarati • કુલ ગુણ {blueprint.totalMarks}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-3 sm:px-5 pt-4 space-y-4">
          {/* Paper Header Details Form */}
          <section className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] p-4 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#6D28D9]" />
                <span>પેપરની વિગતો ભરો</span>
              </h2>
              <span className="text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7]">
                વિષય ઓટો સેટ છે
              </span>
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
                  onChange={(e) =>
                    setMetadata((prev) => ({ ...prev, schoolName: e.target.value }))
                  }
                  placeholder="દા.ત. શ્રી સરસ્વતી વિદ્યાલય, અમદાવાદ"
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] mb-1">
                  વિષય (Subject — Auto)
                </label>
                <input
                  type="text"
                  readOnly
                  value={subjectDisplayTitle}
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-slate-100 dark:bg-slate-800/80 px-3 text-sm font-extrabold text-[#1E3A8A] dark:text-[#93C5FD]"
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
                  onChange={(e) =>
                    setMetadata((prev) => ({ ...prev, examName: e.target.value }))
                  }
                  placeholder="દા.ત. પ્રથમ પરીક્ષા"
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {EXAM_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMetadata((prev) => ({ ...prev, examName: preset }))}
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
                  onChange={(e) => setMetadata((prev) => ({ ...prev, examDate: e.target.value }))}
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
                  onChange={(e) => setMetadata((prev) => ({ ...prev, examTime: e.target.value }))}
                  placeholder="3 કલાક"
                  className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-sm font-semibold outline-none focus:border-[#6D28D9]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#475569] dark:text-[#94A3B8] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={Boolean(metadata.showYearTags)}
                onChange={(e) =>
                  setMetadata((prev) => ({ ...prev, showYearTags: e.target.checked }))
                }
                className="h-4 w-4 accent-[#6D28D9] rounded"
              />
              <span>પ્રશ્નની સાથે બોર્ડ વર્ષ ટેગ બતાવો (દા.ત. March-2024)</span>
            </label>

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
                <span>Paper Download (PDF)</span>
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

          {/* Live A4 Paper Sheet Preview (11pt Anek Gujarati) */}
          <section className="overflow-x-auto pb-4">
            <div
              data-testid="paper_a4_live_preview"
              style={{
                fontFamily: '"Anek Gujarati", "Noto Sans Gujarati", sans-serif',
                fontSize: '11pt',
                lineHeight: 1.38,
              }}
              className="mx-auto w-full max-w-[794px] bg-white text-[#0F172A] border border-slate-300 shadow-lg rounded-md p-5 sm:p-8 space-y-3"
            >
              {/* Exam Paper Header Box */}
              <div className="border-[1.5px] border-[#0F172A] px-3.5 py-2.5 space-y-1.5">
                <div className="text-center font-bold text-[13pt] leading-tight">
                  {metadata.schoolName.trim() ||
                    'ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ, ગાંધીનગર'}
                </div>
                <div className="text-center font-bold text-[11.5pt] text-[#1E293B]">
                  {metadata.examName.trim() || `વાર્ષિક / પ્રિલિમ પરીક્ષા — ${blueprint.standardLabel}`}
                </div>
                <hr className="border-slate-400" />
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                  <span>વિષય : {subjectDisplayTitle}</span>
                  <span>કુલ ગુણ : {metadata.totalMarks.trim() || blueprint.totalMarks}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                  <span>તારીખ : {formatDateGu(metadata.examDate)}</span>
                  <span>સમય : {metadata.examTime.trim() || blueprint.defaultTime}</span>
                </div>
              </div>

              {/* General Instructions */}
              <div className="border border-slate-400 bg-slate-50 px-3 py-2 space-y-0.5">
                <div className="font-bold">સૂચનાઓ :</div>
                {blueprint.generalInstructions.map((inst, idx) => (
                  <div key={idx} className="text-[#1E293B]">
                    {inst}
                  </div>
                ))}
              </div>

              {/* Sections A, B, C, D */}
              {blueprint.sections.map((section) => {
                let lastHeading = '';
                return (
                  <div key={section.id} className="space-y-1.5 pt-1">
                    <div className="border-y border-slate-700 bg-slate-100 px-2.5 py-1 flex items-center justify-between font-bold">
                      <span className="flex-1 text-center text-[11.5pt]">{section.title}</span>
                      <span className="shrink-0">{section.marksBadge}</span>
                    </div>
                    <p className="font-semibold">{section.instruction}</p>

                    <div className="space-y-1.5">
                      {section.slots.map((slot) => {
                        const showHeading =
                          Boolean(slot.subGroupHeading) && slot.subGroupHeading !== lastHeading;
                        if (slot.subGroupHeading) lastHeading = slot.subGroupHeading;

                        const pool = bank.pools[slot.poolId] ?? [];
                        const q =
                          pool.find((item) => item.id === selections[slot.slotKey]) ?? pool[0];
                        if (!q) return null;

                        return (
                          <React.Fragment key={slot.slotKey}>
                            {showHeading && (
                              <div className="font-bold pt-1.5">{slot.subGroupHeading}</div>
                            )}
                            <PreviewQuestionBlock
                              slot={slot}
                              question={q}
                              showYearTags={Boolean(metadata.showYearTags)}
                            />
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    );
  }

  // ================= STAGE 2: SLOT-BY-SLOT QUESTION BUILDER =================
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
                onClick={() => setStage('subjects')}
                className="min-h-[42px] min-w-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label="વિષય બદલો"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold truncate">
                  {subjectDisplayTitle}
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

          {/* Vibhag A, B, C, D Tabs */}
          <div className="grid grid-cols-4 gap-1.5">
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
                  className={`min-h-[44px] rounded-xl px-2 py-1.5 text-center border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm'
                      : secComplete
                        ? 'bg-[#D1FAE5]/70 dark:bg-[#064E3B]/50 border-[#047857]/40 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <div className="text-xs font-extrabold leading-tight flex items-center justify-center gap-1">
                    <span>વિભાગ {sec.id}</span>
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
        {/* Active Section Instruction Banner */}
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

        {/* Slot Cards */}
        <div className="space-y-2.5">
          {currentSection.slots.map((slot) => {
            const showGroupHeader =
              Boolean(slot.subGroupHeading) && slot.subGroupHeading !== lastBuilderHeading;
            if (slot.subGroupHeading) lastBuilderHeading = slot.subGroupHeading;

            const pool = bank.pools[slot.poolId] ?? [];
            const pickedId = selections[slot.slotKey];
            const pickedQuestion = pool.find((q) => q.id === pickedId) ?? null;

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
                  <div className="flex items-center justify-between gap-2 flex-wrap">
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
                      <span className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]">
                        {slot.marks} ગુણ • Book માં {pool.length} પ્રશ્નો
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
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
                        {formatQuestionPrompt(slot, pickedQuestion, false)}
                        {pickedQuestion.yearTag && (
                          <span className="ml-1.5 inline-block rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 text-[10px] font-bold">
                            {pickedQuestion.yearTag}
                          </span>
                        )}
                      </p>
                      {slot.format === 'mcq' &&
                        pickedQuestion.options &&
                        pickedQuestion.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                            {pickedQuestion.options.map((opt, idx) => (
                              <span key={idx}>
                                ({['A', 'B', 'C', 'D'][idx] ?? idx + 1}) {opt}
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
                            <div key={sIdx}>{sub}</div>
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
      <div className="fixed bottom-0 inset-x-0 z-30 pb-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-t border-[#CBD5E1] dark:border-[#334155] shadow-lg">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold">
              {selectedCount} / {totalSlotCount} પ્રશ્નો પસંદ
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
              {allSelected
                ? 'બધા વિભાગ તૈયાર છે — Preview ખોલો'
                : 'બાકીના પ્રશ્નો ઓટો પસંદ કરી Preview જોઈ શકાશે'}
            </div>
          </div>

          <button
            type="button"
            data-testid="paper_generate_preview_btn"
            onClick={handleOpenPreview}
            className="min-h-[48px] px-4 sm:px-6 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer shrink-0"
          >
            <Eye className="h-4 w-4" />
            <span>{allSelected ? 'Paper Generate' : 'Auto Fill & Generate'}</span>
          </button>
        </div>
      </div>

      {/* Book Question Pool Picker Modal */}
      {pickerSlot && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-2xl max-h-[88dvh] rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold truncate">
                  {pickerSlot.label} — Quick Book પ્રશ્નો ({pickerPool.length})
                </h3>
                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                  {pickerSlot.marks} ગુણ • કોઈપણ 1 પ્રશ્ન પસંદ કરો
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerSlot(null)}
                aria-label="બંધ કરો"
                className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 h-10">
                <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="પ્રશ્ન અથવા બોર્ડ વર્ષ શોધો (દા.ત. March-2024)..."
                  className="w-full bg-transparent text-xs sm:text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
              {filteredPickerPool.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#64748B]">
                  કોઈ પ્રશ્ન મળ્યો નથી.
                </div>
              ) : (
                filteredPickerPool.map((item, idx) => {
                  const isSelected = selections[pickerSlot.slotKey] === item.id;
                  const isUsedElsewhere = siblingSelectedIds.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelections((prev) => ({ ...prev, [pickerSlot.slotKey]: item.id }));
                        setPickerSlot(null);
                      }}
                      className={`w-full text-left rounded-2xl border p-3.5 space-y-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#D1FAE5]/50 dark:bg-[#064E3B]/40 border-[#047857] ring-2 ring-[#047857]/25'
                          : isUsedElsewhere
                            ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800'
                            : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155] hover:border-[#6D28D9]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="rounded-md bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums">
                            #{idx + 1}
                          </span>
                          {item.yearTag && (
                            <span className="rounded-md bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 px-1.5 py-0.5 text-[10px] font-bold">
                              {item.yearTag}
                            </span>
                          )}
                          {isUsedElsewhere && (
                            <span className="rounded-md bg-orange-100 dark:bg-orange-950 text-orange-800 dark:text-orange-300 px-1.5 py-0.5 text-[10px] font-bold">
                              અન્ય પ્રશ્નમાં પસંદ છે
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#047857] text-white px-2 py-0.5 text-[10px] font-extrabold shrink-0">
                            <Check className="h-3 w-3" />
                            <span>પસંદ</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                        {formatQuestionPrompt(pickerSlot, item, false)}
                      </p>

                      {pickerSlot.format === 'mcq' && item.options && item.options.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                          {item.options.map((opt, oIdx) => (
                            <span key={oIdx}>
                              ({['A', 'B', 'C', 'D'][oIdx] ?? oIdx + 1}) {opt}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.matchingTable && (
                        <div className="overflow-x-auto pt-1">
                          <table className="w-full text-[11px] border-collapse border border-slate-300 dark:border-slate-700">
                            <thead>
                              <tr className="bg-slate-100 dark:bg-slate-800">
                                <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 text-left">
                                  {item.matchingTable.leftHeader}
                                </th>
                                <th className="border border-slate-300 dark:border-slate-700 px-2 py-1 text-left">
                                  {item.matchingTable.rightHeader}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {Array.from({
                                length: Math.max(
                                  item.matchingTable.leftItems.length,
                                  item.matchingTable.rightItems.length
                                ),
                              }).map((_, rIdx) => {
                                const rObj = item.matchingTable?.rightItems[rIdx];
                                return (
                                  <tr key={rIdx}>
                                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1">
                                      {formatLeftMatchDisplay(
                                        item.matchingTable?.leftItems[rIdx] ?? '',
                                        pickerSlot.questionNumbers[rIdx]
                                      )}
                                    </td>
                                    <td className="border border-slate-300 dark:border-slate-700 px-2 py-1">
                                      {rObj ? `${rObj.label} ${rObj.text}` : ''}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {item.dataTable && item.dataTable.rows.length > 0 && (
                        <div className="overflow-x-auto pt-1">
                          <table className="w-full text-[11px] border-collapse border border-slate-300 dark:border-slate-700">
                            <tbody>
                              {item.dataTable.rows.map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className={rIdx === 0 ? 'bg-slate-100 dark:bg-slate-800 font-bold' : ''}
                                >
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="border border-slate-300 dark:border-slate-700 px-1.5 py-1 text-center"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {item.subItems && item.subItems.length > 0 && (
                        <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-0.5 pl-2">
                          {item.subItems.map((sub, sIdx) => (
                            <div key={sIdx}>{sub}</div>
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

const PreviewQuestionBlock: React.FC<{
  slot: PaperSlotSpec;
  question: PaperQuestionItem;
  showYearTags: boolean;
}> = ({ slot, question, showYearTags }) => {
  return (
    <div className="flex items-start gap-2">
      <span className="font-bold shrink-0 min-w-[26px]">{formatSlotNumberLabel(slot)}</span>
      <div className="flex-1 min-w-0 space-y-1">
        <div>{formatQuestionPrompt(slot, question, showYearTags)}</div>

        {slot.format === 'mcq' && question.options && question.options.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-0.5">
            {question.options.slice(0, 4).map((opt, idx) => (
              <div key={idx}>
                ({['A', 'B', 'C', 'D'][idx] ?? idx + 1}) {opt}
              </div>
            ))}
          </div>
        )}

        {question.matchingTable && (
          <table className="w-full border-collapse border border-slate-600 mt-1">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-600 px-2 py-1 text-center font-bold w-[46%]">
                  {question.matchingTable.leftHeader}
                </th>
                <th className="border border-slate-600 px-2 py-1 text-center font-bold w-[54%]">
                  {question.matchingTable.rightHeader}
                </th>
              </tr>
            </thead>
            <tbody>
              {Array.from({
                length: Math.max(
                  question.matchingTable.leftItems.length,
                  question.matchingTable.rightItems.length
                ),
              }).map((_, rIdx) => {
                const rObj = question.matchingTable?.rightItems[rIdx];
                return (
                  <tr key={rIdx}>
                    <td className="border border-slate-600 px-2 py-0.5 align-top">
                      {formatLeftMatchDisplay(
                        question.matchingTable?.leftItems[rIdx] ?? '',
                        slot.questionNumbers[rIdx]
                      )}
                    </td>
                    <td className="border border-slate-600 px-2 py-0.5 align-top">
                      {rObj ? `${rObj.label} ${rObj.text}` : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {question.dataTable && question.dataTable.rows.length > 0 && (
          <div className="overflow-x-auto mt-1">
            <table className="w-full border-collapse border border-slate-600">
              <tbody>
                {question.dataTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100 font-bold' : ''}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`border border-slate-600 px-1.5 py-0.5 ${
                          cIdx === 0 ? 'text-left font-bold bg-slate-50' : 'text-center'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {question.subItems && question.subItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 pl-1">
            {question.subItems.map((sub, idx) => (
              <div key={idx}>{sub}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
