import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Eye,
  Filter,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getChapterNameForPool,
  getChapterOrderKey,
  getChaptersForSubject,
} from '../data/paperBank';
import { MathFormattedText } from './MathFormattedText';
import type {
  CustomPaperSelectionItem,
  PaperBlueprint,
  PaperQuestionFormat,
  PaperQuestionItem,
  PaperSectionId,
  SubjectPaperBank,
} from '../data/paperBank/types';
import { formatSubjectDisplayTitle } from '../utils/paperPdfExporter';

interface PaperCustomBuilderProps {
  blueprint: PaperBlueprint;
  bank: SubjectPaperBank;
  customItems: CustomPaperSelectionItem[];
  onChangeItems: (next: CustomPaperSelectionItem[]) => void;
  onBack: () => void;
  onGeneratePreview: () => void;
}

interface CatalogQuestionEntry {
  key: string;
  poolId: string;
  section: PaperSectionId;
  format: PaperQuestionFormat;
  marks: number;
  chapterName: string;
  question: PaperQuestionItem;
}

const TARGET_PRESETS = [20, 25, 30, 40, 50, 80];

const FORMAT_LABELS: Record<PaperQuestionFormat, string> = {
  mcq: 'MCQ',
  fill_blank: 'ખાલી જગ્યા',
  true_false: 'ખરાં-ખોટાં',
  one_word: 'એક શબ્દ/વાક્ય',
  matching_table: 'જોડકાં કોષ્ટક',
  descriptive: 'વર્ણનાત્મક',
  map_question: 'નકશા પ્રશ્ન',
};

export const PaperCustomBuilder: React.FC<PaperCustomBuilderProps> = ({
  blueprint,
  bank,
  customItems,
  onChangeItems,
  onBack,
  onGeneratePreview,
}) => {
  const [activeSection, setActiveSection] = useState<PaperSectionId>('A');
  const [selectedChapter, setSelectedChapter] = useState<string>('ALL');
  const [searchText, setSearchText] = useState('');
  const [targetMarksInput, setTargetMarksInput] = useState('25');

  const subjectTitle = formatSubjectDisplayTitle(blueprint);

  // Deduplicated full catalog across all pools in canonical blueprint order
  const catalogBySection = useMemo(() => {
    const map: Record<PaperSectionId, CatalogQuestionEntry[]> = {
      A: [],
      B: [],
      C: [],
      D: [],
      E: [],
    };
    const seenPools = new Set<string>();

    for (const sec of blueprint.sections) {
      for (const slot of sec.slots) {
        if (seenPools.has(slot.poolId)) continue;
        seenPools.add(slot.poolId);

        const pool = bank.pools[slot.poolId] ?? [];
        const fallbackChapter = getChapterNameForPool(slot.poolId) ?? '';
        for (const q of pool) {
          const itemMarks =
            slot.format === 'matching_table' && q.matchingTable
              ? Math.max(slot.marks, q.matchingTable.leftItems.length)
              : slot.marks;
          map[sec.id].push({
            key: `${slot.poolId}__${q.id}`,
            poolId: slot.poolId,
            section: sec.id,
            format: slot.format,
            marks: itemMarks,
            chapterName: q.chapterName || fallbackChapter,
            question: q,
          });
        }
      }
    }
    return map;
  }, [blueprint, bank]);

  // Combine loaded catalog chapter names (e.g., per-chapter Gujarati prose/poetry) with blueprint fallback chapters
  const allChapters = useMemo(() => {
    const unique = new Set<string>();
    for (const secId of ['A', 'B', 'C', 'D', 'E'] as const) {
      for (const entry of catalogBySection[secId]) {
        if (entry.chapterName) unique.add(entry.chapterName);
      }
    }
    if (unique.size === 0) {
      for (const ch of getChaptersForSubject(blueprint.subjectId)) {
        unique.add(ch);
      }
    }
    return Array.from(unique).sort((a, b) => {
      const diff = getChapterOrderKey(a) - getChapterOrderKey(b);
      return diff !== 0 ? diff : a.localeCompare(b, 'gu');
    });
  }, [catalogBySection, blueprint.subjectId]);

  const selectedKeySet = useMemo(
    () => new Set(customItems.map((it) => `${it.poolId}__${it.questionId}`)),
    [customItems]
  );

  const sectionTotals = useMemo(() => {
    const totals: Record<PaperSectionId, { count: number; marks: number }> = {
      A: { count: 0, marks: 0 },
      B: { count: 0, marks: 0 },
      C: { count: 0, marks: 0 },
      D: { count: 0, marks: 0 },
      E: { count: 0, marks: 0 },
    };
    for (const item of customItems) {
      totals[item.section].count += 1;
      totals[item.section].marks += item.marks;
    }
    return totals;
  }, [customItems]);

  const totalSelectedMarks = useMemo(
    () => customItems.reduce((acc, it) => acc + it.marks, 0),
    [customItems]
  );

  const filteredEntries = useMemo(() => {
    const list = catalogBySection[activeSection] ?? [];
    const q = searchText.trim().toLowerCase();
    return list.filter((entry) => {
      if (selectedChapter !== 'ALL' && entry.chapterName !== selectedChapter) {
        return false;
      }
      if (!q) return true;
      const hay = [
        entry.question.text,
        entry.chapterName,
        entry.question.yearTag ?? '',
        ...(entry.question.options ?? []),
        ...(entry.question.subItems ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [catalogBySection, activeSection, selectedChapter, searchText]);

  // Group filtered entries by chapter name for crystal-clear selection UX
  const groupedByChapter = useMemo(() => {
    const groups: Array<{ chapter: string; items: CatalogQuestionEntry[] }> = [];
    const indexByChapter = new Map<string, number>();

    for (const entry of filteredEntries) {
      const chap = entry.chapterName || 'અન્ય પ્રશ્નો';
      const existingIdx = indexByChapter.get(chap);
      if (existingIdx !== undefined) {
        groups[existingIdx].items.push(entry);
      } else {
        indexByChapter.set(chap, groups.length);
        groups.push({ chapter: chap, items: [entry] });
      }
    }
    return groups;
  }, [filteredEntries]);

  const toggleItem = (entry: CatalogQuestionEntry) => {
    const exists = selectedKeySet.has(entry.key);
    if (exists) {
      onChangeItems(
        customItems.filter((it) => `${it.poolId}__${it.questionId}` !== entry.key)
      );
    } else {
      onChangeItems([
        ...customItems,
        {
          poolId: entry.poolId,
          questionId: entry.question.id,
          section: entry.section,
          format: entry.format,
          marks: entry.marks,
        },
      ]);
    }
  };

  // Auto-pick questions to hit target marks accurately (respecting chapter filter if selected!)
  const handleAutoPickToTarget = () => {
    const target = Math.min(200, Math.max(5, parseInt(targetMarksInput, 10) || 25));

    const filterByChapter = (entries: CatalogQuestionEntry[]) =>
      selectedChapter === 'ALL'
        ? entries
        : entries.filter((e) => e.chapterName === selectedChapter);

    const shuffle = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const storageKey = `std10_custom_paper_last_auto_${blueprint.subjectId}`;
    const lastAutoKeySet = new Set<string>(selectedKeySet);
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const k of parsed) {
            if (typeof k === 'string') lastAutoKeySet.add(k);
          }
        }
      }
    } catch {
      // Ignore storage errors
    }

    const shuffleFreshFirst = (entries: CatalogQuestionEntry[]): CatalogQuestionEntry[] => {
      const fresh: CatalogQuestionEntry[] = [];
      const previouslyPicked: CatalogQuestionEntry[] = [];
      for (const e of entries) {
        if (lastAutoKeySet.has(e.key)) {
          previouslyPicked.push(e);
        } else {
          fresh.push(e);
        }
      }
      return [...shuffle(fresh), ...shuffle(previouslyPicked)];
    };

    const picked: CustomPaperSelectionItem[] = [];
    const usedKeys = new Set<string>();
    let remaining = target;

    const addFrom = (source: CatalogQuestionEntry[], maxCount: number) => {
      let added = 0;
      for (const entry of source) {
        if (added >= maxCount) break;
        if (usedKeys.has(entry.key) || entry.marks > remaining) continue;
        usedKeys.add(entry.key);
        picked.push({
          poolId: entry.poolId,
          questionId: entry.question.id,
          section: entry.section,
          format: entry.format,
          marks: entry.marks,
        });
        remaining -= entry.marks;
        added += 1;
      }
    };

    if (blueprint.subjectId === 'gujarati') {
      // Gujarati blueprint: A (ગદ્ય 1-4M), B (પદ્ય 1-4M), C (વ્યાકરણ 1M), D (લેખન 4M/8M)
      const gA1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks === 1)
      );
      const gA23 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks === 2 || e.marks === 3)
      );
      const gA4 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks === 4)
      );
      const gB1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.B).filter((e) => e.marks === 1)
      );
      const gB23 = shuffleFreshFirst(
        filterByChapter(catalogBySection.B).filter((e) => e.marks === 2 || e.marks === 3)
      );
      const gB4 = shuffleFreshFirst(
        filterByChapter(catalogBySection.B).filter((e) => e.marks === 4)
      );
      const gC1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.C).filter((e) => e.marks === 1)
      );
      const gD4 = shuffleFreshFirst(
        filterByChapter(catalogBySection.D).filter((e) => e.marks === 4)
      );
      const gD8 = shuffleFreshFirst(
        filterByChapter(catalogBySection.D).filter((e) => e.marks === 8)
      );

      // Allocate ~25% each to A, B, C, D when full-syllabus; fall back gracefully if filtered
      if (target >= 40) addFrom(gD8, 1);
      addFrom(gD4, Math.max(1, Math.floor((target * 0.2) / 4)));
      addFrom(gA4, target >= 40 ? 1 : 0);
      addFrom(gB4, target >= 40 ? 1 : 0);
      addFrom(gA23, Math.max(1, Math.floor((target * 0.18) / 2.5)));
      addFrom(gB23, Math.max(1, Math.floor((target * 0.18) / 2.5)));
      addFrom(gC1, Math.max(2, Math.floor(target * 0.25)));
      addFrom(gA1, Math.max(1, Math.floor(remaining / 2)));
      addFrom(gB1, remaining);

      if (remaining > 0) {
        addFrom(gC1, remaining);
        addFrom(gA1, remaining);
        addFrom(gB1, remaining);
        addFrom(gA23, remaining);
        addFrom(gB23, remaining);
        addFrom(gD4, remaining);
      }
    } else if (blueprint.subjectId === 'english') {
      // English (SL - 16) blueprint: A (Prose), B (Poem/Data/Dialogue), C (Functions/Vocab), D (Grammar), E (Writing)
      const eA1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks === 1)
      );
      const eA23 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks >= 2)
      );
      const eB = shuffleFreshFirst(filterByChapter(catalogBySection.B));
      const eC1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.C).filter((e) => e.marks === 1)
      );
      const eC3 = shuffleFreshFirst(
        filterByChapter(catalogBySection.C).filter((e) => e.marks >= 2)
      );
      const eD1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.D).filter((e) => e.marks === 1)
      );
      const eD23 = shuffleFreshFirst(
        filterByChapter(catalogBySection.D).filter((e) => e.marks >= 2)
      );
      const eE = shuffleFreshFirst(filterByChapter(catalogBySection.E));

      if (target >= 30) addFrom(eE, Math.max(1, Math.floor((target * 0.2) / 5)));
      addFrom(eB, Math.max(1, Math.floor((target * 0.2) / 4)));
      addFrom(eA23, Math.max(1, Math.floor((target * 0.2) / 2.5)));
      addFrom(eD23, Math.max(1, Math.floor((target * 0.15) / 2.5)));
      addFrom(eC3, target >= 35 ? 1 : 0);
      addFrom(eC1, Math.max(2, Math.floor(target * 0.15)));
      addFrom(eD1, Math.max(2, Math.floor(remaining / 2)));
      addFrom(eA1, remaining);

      if (remaining > 0) {
        addFrom(eC1, remaining);
        addFrom(eD1, remaining);
        addFrom(eA1, remaining);
        addFrom(eA23, remaining);
        addFrom(eD23, remaining);
        addFrom(eC3, remaining);
        addFrom(eB, remaining);
        addFrom(eE, remaining);
      }
    } else if (blueprint.subjectId === 'sanskrit') {
      // Sanskrit (17) blueprint: A (ગદ્ય 16M), B (પદ્ય 16M), C (નાટ્ય 16M), D (વ્યાકરણ 16M), E (સંયુક્ત 16M)
      const kA1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks === 1)
      );
      const kA24 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks >= 2)
      );
      const kB1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.B).filter((e) => e.marks === 1)
      );
      const kB24 = shuffleFreshFirst(
        filterByChapter(catalogBySection.B).filter((e) => e.marks >= 2)
      );
      const kC = shuffleFreshFirst(filterByChapter(catalogBySection.C));
      const kD1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.D).filter((e) => e.marks === 1)
      );
      const kE = shuffleFreshFirst(filterByChapter(catalogBySection.E));

      if (target >= 30) addFrom(kE, Math.max(1, Math.floor((target * 0.2) / 3.5)));
      addFrom(kA24, Math.max(1, Math.floor((target * 0.2) / 3)));
      addFrom(kB24, Math.max(1, Math.floor((target * 0.18) / 3)));
      addFrom(kC, Math.max(1, Math.floor((target * 0.18) / 3)));
      addFrom(kD1, Math.max(2, Math.floor(target * 0.22)));
      addFrom(kA1, Math.max(1, Math.floor(remaining / 2)));
      addFrom(kB1, remaining);

      if (remaining > 0) {
        addFrom(kD1, remaining);
        addFrom(kA1, remaining);
        addFrom(kB1, remaining);
        addFrom(kA24, remaining);
        addFrom(kB24, remaining);
        addFrom(kC, remaining);
        addFrom(kE, remaining);
      }
    } else if (blueprint.subjectId === 'hindi') {
      // Hindi (SL - 14) blueprint: A (गद्य 18M), B (पद्य 18M), C (व्याकरण 18M), D (लेखन 26M)
      const hA1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks === 1)
      );
      const hA24 = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks >= 2)
      );
      const hB1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.B).filter((e) => e.marks === 1)
      );
      const hB24 = shuffleFreshFirst(
        filterByChapter(catalogBySection.B).filter((e) => e.marks >= 2)
      );
      const hC1 = shuffleFreshFirst(
        filterByChapter(catalogBySection.C).filter((e) => e.marks === 1)
      );
      const hC2 = shuffleFreshFirst(
        filterByChapter(catalogBySection.C).filter((e) => e.marks >= 2)
      );
      const hD = shuffleFreshFirst(filterByChapter(catalogBySection.D));

      if (target >= 30) addFrom(hD, Math.max(1, Math.floor((target * 0.25) / 5)));
      addFrom(hA24, Math.max(1, Math.floor((target * 0.2) / 2.5)));
      addFrom(hB24, Math.max(1, Math.floor((target * 0.18) / 2.5)));
      addFrom(hC2, Math.max(1, Math.floor((target * 0.08) / 2)));
      addFrom(hC1, Math.max(2, Math.floor(target * 0.2)));
      addFrom(hA1, Math.max(1, Math.floor(remaining / 2)));
      addFrom(hB1, remaining);

      if (remaining > 0) {
        addFrom(hC1, remaining);
        addFrom(hA1, remaining);
        addFrom(hB1, remaining);
        addFrom(hC2, remaining);
        addFrom(hA24, remaining);
        addFrom(hB24, remaining);
        addFrom(hD, remaining);
      }
    } else if (
      blueprint.subjectId === 'tst_paper_1' ||
      blueprint.subjectId === 'tst_paper_2'
    ) {
      // SEB TST Std 9: Balanced split across Sections A, B, C, D
      const sA = shuffleFreshFirst(filterByChapter(catalogBySection.A));
      const sB = shuffleFreshFirst(filterByChapter(catalogBySection.B));
      const sC = shuffleFreshFirst(filterByChapter(catalogBySection.C));
      const sD = shuffleFreshFirst(filterByChapter(catalogBySection.D));
      const share = Math.max(1, Math.floor(target / 4));
      addFrom(sA, share);
      addFrom(sB, share);
      addFrom(sC, share);
      addFrom(sD, remaining);
      if (remaining > 0) {
        addFrom(sA, remaining);
        addFrom(sB, remaining);
        addFrom(sC, remaining);
        addFrom(sD, remaining);
      }
    } else {
      const poolA = shuffleFreshFirst(
        filterByChapter(catalogBySection.A).filter((e) => e.marks === 1)
      );
      const poolB = shuffleFreshFirst(filterByChapter(catalogBySection.B));
      const poolC = shuffleFreshFirst(filterByChapter(catalogBySection.C));
      const poolD = shuffleFreshFirst(filterByChapter(catalogBySection.D));

      // Proportional GSEB-like weightage: ~30% A, ~25% B, ~25% C, ~20% D
      const wantD = Math.floor((target * 0.2) / 4);
      const wantC = Math.floor((target * 0.25) / 3);
      const wantB = Math.floor((target * 0.25) / 2);

      addFrom(poolD, wantD);
      addFrom(poolC, wantC);
      addFrom(poolB, wantB);
      addFrom(poolA, remaining);

      // If any marks still remain (e.g., narrow single-chapter filter), top up from remaining B/C/D/A
      if (remaining > 0) {
        addFrom(poolB, Math.floor(remaining / 2));
        addFrom(poolC, Math.floor(remaining / 3));
        addFrom(poolD, Math.floor(remaining / 4));
        addFrom(poolA, remaining);
      }
    }

    if (picked.length > 0) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(Array.from(usedKeys)));
      } catch {
        // Ignore storage errors
      }
      onChangeItems(picked);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] pb-32">
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                data-testid="custom_builder_back_btn"
                onClick={onBack}
                className="min-h-[42px] min-w-[42px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label="વિષય બદલો"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold truncate">
                  {subjectTitle} — કસ્ટમ માર્ક્સ પેપર
                </h1>
                <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                  પસંદ પ્રશ્નો : {customItems.length} • કુલ ગુણ :{' '}
                  <strong className="text-[#047857] dark:text-[#34D399]">
                    {totalSelectedMarks}
                  </strong>
                </p>
              </div>
            </div>

            {customItems.length > 0 && (
              <button
                type="button"
                data-testid="custom_clear_btn"
                onClick={() => onChangeItems([])}
                title="બધા પ્રશ્નો ક્લિયર કરો"
                className="min-h-[40px] px-2.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ક્લિયર</span>
              </button>
            )}
          </div>

          {/* Target Marks Quick Auto-Select Helper */}
          <div className="rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-[#475569] dark:text-[#94A3B8] px-1">
              ટાર્ગેટ ગુણ:
            </span>
            {(blueprint.totalMarks >= 100 ? [...TARGET_PRESETS, 100] : TARGET_PRESETS).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTargetMarksInput(String(m))}
                className={`min-h-[30px] px-2 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                  targetMarksInput === String(m)
                    ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                    : 'bg-white dark:bg-[#1E293B] text-[#334155] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                }`}
              >
                {m}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={200}
              aria-label="કસ્ટમ ગુણ"
              value={targetMarksInput}
              onChange={(e) => setTargetMarksInput(e.target.value)}
              className="w-16 h-[30px] rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] px-2 text-xs font-extrabold text-center outline-none focus:border-[#6D28D9]"
            />
            <button
              type="button"
              data-testid="custom_auto_pick_btn"
              onClick={handleAutoPickToTarget}
              className="min-h-[30px] px-2.5 rounded-lg bg-[#EDE9FE] dark:bg-[#2E1065] text-[#5B21B6] dark:text-[#DDD6FE] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer ml-auto"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{targetMarksInput || 25} ગુણ ઓટો પસંદ</span>
            </button>
          </div>

          {/* Vibhag / Section A..E Tabs */}
          <div
            className={`grid gap-1.5 ${
              blueprint.sections.length >= 5 ? 'grid-cols-5' : 'grid-cols-4'
            }`}
          >
            {blueprint.sections.map((sec) => {
              const active = activeSection === sec.id;
              const stats = sectionTotals[sec.id];
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-testid={`custom_section_tab_${sec.id}`}
                  onClick={() => setActiveSection(sec.id)}
                  className={`min-h-[44px] rounded-xl px-1.5 py-1.5 text-center border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm'
                      : stats.count > 0
                        ? 'bg-[#D1FAE5]/70 dark:bg-[#064E3B]/50 border-[#047857]/40 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-[#FAF9F5] dark:bg-[#0F172A] border-[#CBD5E1] dark:border-[#334155] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  <div className="text-[11px] sm:text-xs font-extrabold leading-tight">
                    {blueprint.subjectId === 'english' ? `Sec ${sec.id}` : `વિભાગ ${sec.id}`}
                  </div>
                  <div className="text-[10px] font-bold opacity-90 tabular-nums">
                    {stats.count > 0
                      ? `${stats.count} (${stats.marks}M)`
                      : (sec.customTabSubtitle ?? `${sec.marksPerQuestion} ગુણ / પ્રશ્ન`)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-5 pt-4 space-y-3.5">
        {/* Chapter Filter + Search Bar */}
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] p-3 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="relative">
            <label className="block text-[11px] font-extrabold text-[#475569] dark:text-[#94A3B8] mb-1 flex items-center gap-1">
              <Filter className="h-3.5 w-3.5 text-[#6D28D9]" />
              <span>પાઠ મુજબ ફિલ્ટર કરો (પેપરમાં પાઠનું નામ નહીં દેખાય)</span>
            </label>
            <select
              data-testid="custom_chapter_filter_select"
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full h-10 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3 text-xs font-bold outline-none focus:border-[#6D28D9]"
            >
              <option value="ALL">બધા પાઠ ({allChapters.length})</option>
              {allChapters.map((chap) => (
                <option key={chap} value={chap}>
                  {chap}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-[#475569] dark:text-[#94A3B8] mb-1">
              પ્રશ્ન શોધો (કીવર્ડ / પાઠ / વર્ષ)
            </label>
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="પ્રશ્ન શોધો..."
                className="w-full h-10 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] pl-9 pr-8 text-xs font-semibold outline-none focus:border-[#6D28D9]"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="શોધ ક્લિયર કરો"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Grouped Question Cards with Prominent Chapter Headers */}
        {groupedByChapter.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-dashed border-[#CBD5E1] dark:border-[#334155] p-8 text-center text-xs font-bold text-[#64748B]">
            આ વિભાગમાં પસંદ કરેલ પાઠ / શોધ મુજબ કોઈ પ્રશ્ન મળ્યો નથી. ઉપરથી બીજો પાઠ કે વિભાગ પસંદ કરો.
          </div>
        ) : (
          <div className="space-y-4">
            {groupedByChapter.map((group) => (
              <section key={group.chapter} className="space-y-2">
                <div className="sticky top-[190px] sm:top-[168px] z-10 flex items-center justify-between gap-2 rounded-xl bg-[#EDE9FE] dark:bg-[#2E1065]/90 border border-[#C4B5FD] dark:border-[#5B21B6] px-3 py-1.5 backdrop-blur">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <BookOpen className="h-3.5 w-3.5 text-[#5B21B6] dark:text-[#DDD6FE] shrink-0" />
                    <span className="text-xs font-extrabold text-[#4C1D95] dark:text-[#EDE9FE] truncate">
                      {group.chapter}
                    </span>
                  </div>
                  <span className="text-[10px] font-extrabold text-[#5B21B6] dark:text-[#DDD6FE] shrink-0">
                    {group.items.length} પ્રશ્નો
                  </span>
                </div>

                <div className="space-y-2">
                  {group.items.map((entry, idx) => {
                    const isPicked = selectedKeySet.has(entry.key);
                    return (
                      <button
                        key={entry.key}
                        type="button"
                        data-testid={`custom_q_card_${entry.poolId}_${idx}`}
                        onClick={() => toggleItem(entry)}
                        className={`w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer space-y-2 ${
                          isPicked
                            ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/35 border-[#047857] dark:border-[#34D399] shadow-sm'
                            : 'bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] hover:border-[#6D28D9]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-[#1E3A8A]/10 dark:bg-blue-950/80 text-[#1E3A8A] dark:text-blue-200 px-2 py-0.5 text-[10px] font-extrabold">
                              +{entry.marks} ગુણ
                            </span>
                            <span className="rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 text-[10px] font-bold">
                              {FORMAT_LABELS[entry.format]}
                            </span>
                            {entry.question.yearTag && (
                              <span className="rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[10px] font-bold">
                                {entry.question.yearTag}
                              </span>
                            )}
                            {entry.question.figureUrl && (
                              <span className="rounded-md bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-200 px-2 py-0.5 text-[10px] font-extrabold">
                                આકૃતિ સહિત
                              </span>
                            )}
                          </div>

                          <span
                            className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 ${
                              isPicked
                                ? 'bg-[#047857] text-white'
                                : 'bg-[#6D28D9] text-white'
                            }`}
                          >
                            {isPicked ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>પસંદ</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                <span>ઉમેરો</span>
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#0F172A] dark:text-[#F8FAFC]">
                          <MathFormattedText text={entry.question.text} />
                        </p>

                        {entry.question.figureUrl && (
                          <div className="rounded-xl bg-white border border-slate-200 dark:border-slate-700 p-2 inline-flex items-center justify-center max-w-full">
                            <img
                              src={entry.question.figureUrl}
                              alt={entry.question.figureAlt || 'પ્રશ્નની આકૃતિ'}
                              loading="lazy"
                              className="max-h-44 sm:max-h-52 w-auto max-w-full object-contain rounded"
                            />
                          </div>
                        )}

                        {entry.format === 'mcq' &&
                          entry.question.options &&
                          entry.question.options.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-[#334155] dark:text-[#CBD5E1]">
                              {entry.question.options.map((opt, oIdx) => (
                                <span key={oIdx}>
                                  ({['A', 'B', 'C', 'D'][oIdx] ?? oIdx + 1}){' '}
                                  <MathFormattedText text={opt} />
                                </span>
                              ))}
                            </div>
                          )}

                        {entry.format === 'fill_blank' &&
                          entry.question.options &&
                          entry.question.options.length > 0 && (
                            <div className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                              વિકલ્પો : (
                              <MathFormattedText text={entry.question.options.join(', ')} />)
                            </div>
                          )}

                        {entry.question.matchingTable && (
                          <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                            જોડકાં કોષ્ટક ({entry.question.matchingTable.leftItems.length} જોડી •{' '}
                            {entry.marks} ગુણ)
                          </div>
                        )}

                        {entry.question.dataTable && entry.question.dataTable.rows.length > 0 && (
                          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                            <table className="w-full text-[11px] border-collapse">
                              <tbody>
                                {entry.question.dataTable.rows.map((row, rIdx) => (
                                  <tr
                                    key={rIdx}
                                    className={
                                      rIdx === 0
                                        ? 'bg-slate-100 dark:bg-slate-800 font-bold'
                                        : 'bg-white dark:bg-[#0F172A]'
                                    }
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="border border-slate-200 dark:border-slate-700 px-2 py-1 text-center whitespace-nowrap"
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

                        {entry.question.subItems && entry.question.subItems.length > 0 && (
                          <div className="text-xs text-[#334155] dark:text-[#CBD5E1] space-y-0.5 pl-2">
                            {entry.question.subItems.map((sub, sIdx) => (
                              <div key={sIdx}>
                                <MathFormattedText text={sub} />
                              </div>
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Sticky Bottom Summary & Generate Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-t border-[#CBD5E1] dark:border-[#334155] pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
              કુલ ગુણ :{' '}
              <span className="text-[#047857] dark:text-[#34D399]">{totalSelectedMarks}</span> (
              {customItems.length} પ્રશ્નો)
            </div>
            <div className="text-[10px] sm:text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] truncate">
              A:{sectionTotals.A.marks} • B:{sectionTotals.B.marks} • C:{sectionTotals.C.marks} • D:
              {sectionTotals.D.marks}
              {blueprint.sections.some((s) => s.id === 'E') ? ` • E:${sectionTotals.E.marks}` : ''}
            </div>
          </div>

          <button
            type="button"
            disabled={customItems.length === 0}
            data-testid="custom_paper_generate_btn"
            onClick={onGeneratePreview}
            className="min-h-[46px] px-4 sm:px-6 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-45 shrink-0"
          >
            <Eye className="h-4 w-4" />
            <span>Paper Generate ({totalSelectedMarks} ગુણ)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
