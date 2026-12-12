import { loadSubjectWithChapters } from '../curriculum/std10Curriculum';
import type { QuizChapter, QuizQuestion } from '../../types/models';
import { getChapterNameForPool } from './chapterMap';
import { PAPER_BLUEPRINTS } from './paperBlueprints';
import type { PaperQuestionItem, PaperSubjectId, SubjectPaperBank } from './types';

export * from './types';
export * from './paperBlueprints';
export * from './chapterMap';

const bankCache: Partial<Record<PaperSubjectId, SubjectPaperBank>> = {};

const YEAR_TAG_RE =
  /\s*[—–-]?\s*\((?:(?:March|June|July|May|Aug|Sample|Model|Board|માર્ચ|જૂન|જુલાઈ|નમૂના)[^)]*)\)\s*$/i;

function normalizeVibhagAText(raw: string): { text: string; yearTag?: string } {
  let cleaned = raw.trim();
  // Remove leading numbering like "1) ", "12. ", "(3) "
  cleaned = cleaned.replace(/^\(?\d{1,3}\)?[.)]\s+/, '').trim();
  // Preserve \frac{a}{b}, \sqrt{x}, ^{...}, _{...} for native Canvas & UI equation rendering
  cleaned = cleaned
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\pm/g, '±')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\s+/g, ' ')
    .trim();

  let yearTag: string | undefined;
  const match = cleaned.match(YEAR_TAG_RE);
  if (match) {
    const inner = match[0].match(/\(([^)]+)\)/);
    if (inner?.[1]) {
      yearTag = inner[1].trim();
    }
    cleaned = cleaned.slice(0, match.index).replace(/[—–-]\s*$/, '').trim();
  }
  return { text: cleaned, yearTag };
}

function cleanOptionText(raw: string): string {
  return raw
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\pm/g, '±')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .trim();
}

function buildFillBlankThreeOptions(q: QuizQuestion): string[] {
  const cleaned = q.options.map(cleanOptionText).filter(Boolean);
  if (cleaned.length <= 3) return cleaned;
  const correctOpt = cleaned[q.correctIndex] ?? cleaned[0];
  const others = cleaned.filter((_, idx) => idx !== q.correctIndex).slice(0, 2);
  // Deterministic ordering based on question ID so the correct answer isn't always first
  const hash = q.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const combined = [correctOpt, ...others];
  const shift = hash % combined.length;
  return [...combined.slice(shift), ...combined.slice(0, shift)];
}

const VIBHAG_A_FIGURE_MAP: Record<
  string,
  { figureUrl: string; figureAlt: string; figureMaxHeightPt: number }
> = {
  m_q14_01: { figureUrl: '/paper-figures/m_q14_01.png', figureAlt: 'બહુપદી x = p(y) નો આલેખ (1)', figureMaxHeightPt: 68 },
  m_q14_02: { figureUrl: '/paper-figures/m_q14_02.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (2)', figureMaxHeightPt: 68 },
  m_q14_03: { figureUrl: '/paper-figures/m_q14_03.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (3)', figureMaxHeightPt: 68 },
  m_q14_04: { figureUrl: '/paper-figures/m_q14_04.png', figureAlt: 'બહુપદી x = p(y) નો આલેખ (4)', figureMaxHeightPt: 68 },
  m_q14_05: { figureUrl: '/paper-figures/m_q14_05.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (5)', figureMaxHeightPt: 68 },
  m_q14_06: { figureUrl: '/paper-figures/m_q14_06.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (6)', figureMaxHeightPt: 68 },
  m_q14_07: { figureUrl: '/paper-figures/m_q14_07.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (7)', figureMaxHeightPt: 68 },
  m_q14_08: { figureUrl: '/paper-figures/m_q14_08.png', figureAlt: 'બહુપદી x = p(y) નો આલેખ (8)', figureMaxHeightPt: 68 },
  m_q14_09: { figureUrl: '/paper-figures/m_q14_09.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (9)', figureMaxHeightPt: 68 },
  m_q14_10: { figureUrl: '/paper-figures/m_q14_10.png', figureAlt: 'બહુપદી x = p(y) નો આલેખ (10)', figureMaxHeightPt: 68 },
  m_q14_11: { figureUrl: '/paper-figures/m_q14_11.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (11)', figureMaxHeightPt: 68 },
  m_q14_12: { figureUrl: '/paper-figures/m_q14_12.png', figureAlt: 'બહુપદી y = p(x) નો આલેખ (12)', figureMaxHeightPt: 68 },
  sci_q01_04: { figureUrl: '/paper-figures/sci_q01_04.png', figureAlt: 'pH માપક્રમ પર દ્રાવણો P, Q, R અને S', figureMaxHeightPt: 66 },
  sci_q03_46: { figureUrl: '/paper-figures/sci_q03_46.png', figureAlt: 'અમીબાની આકૃતિમાં નિર્દેશિત ભાગ P', figureMaxHeightPt: 68 },
  sci_q05_52: { figureUrl: '/paper-figures/sci_q05_52.png', figureAlt: 'બહિર્ગોળ લેન્સ સામે 2F1 અને F1 વચ્ચે વસ્તુ', figureMaxHeightPt: 64 },
};

function mapQuizChapterToPaperItems(
  chapter: QuizChapter,
  format: 'mcq' | 'fill_blank' | 'true_false' | 'one_word'
): PaperQuestionItem[] {
  return chapter.questions.map((q) => {
    const { text, yearTag } = normalizeVibhagAText(q.questionText);
    const fig = VIBHAG_A_FIGURE_MAP[q.id];
    const item: PaperQuestionItem = {
      id: q.id,
      text,
      yearTag,
      ...(fig ?? {}),
    };
    const correctRaw = q.options[q.correctIndex] ?? q.options[0] ?? '';
    const correctClean = cleanOptionText(correctRaw);
    if (format === 'mcq') {
      item.options = q.options.slice(0, 4).map(cleanOptionText);
      const letter = ['A', 'B', 'C', 'D'][q.correctIndex] ?? String(q.correctIndex + 1);
      item.answer = correctClean ? `(${letter}) ${correctClean}` : '';
    } else if (format === 'fill_blank') {
      item.options = buildFillBlankThreeOptions(q);
      item.answer = correctClean;
    } else {
      item.answer = correctClean;
    }
    return item;
  });
}

function findChapterByNum(chapters: QuizChapter[], prefix: string, qNum: number): QuizChapter | undefined {
  const padded = String(qNum).padStart(2, '0');
  const exact = chapters.find((ch) => ch.id === `${prefix}_q${padded}`);
  if (exact) return exact;
  if (prefix === 'social' && (qNum === 23 || qNum === 24)) {
    return chapters.find((ch) => ch.id === 'social_q23_24');
  }
  return undefined;
}

export async function loadSubjectPaperBank(subjectId: PaperSubjectId): Promise<SubjectPaperBank> {
  const cached = bankCache[subjectId];
  if (cached) return cached;

  const isStandaloneBank =
    subjectId === 'gujarati' ||
    subjectId === 'english' ||
    subjectId === 'sanskrit' ||
    subjectId === 'hindi' ||
    subjectId === 'tst_paper_1' ||
    subjectId === 'tst_paper_2';

  const [subjectData, bcdPools] = await Promise.all([
    isStandaloneBank ? Promise.resolve(null) : loadSubjectWithChapters(subjectId),
    subjectId === 'maths'
      ? import('./mathsPaperBank').then((m) => m.MATHS_BOOK_POOLS)
      : subjectId === 'science'
        ? import('./sciencePaperBank').then((m) => m.SCIENCE_BOOK_POOLS)
        : subjectId === 'gujarati'
          ? import('./gujaratiPaperBank').then((m) => m.GUJARATI_BOOK_POOLS)
          : subjectId === 'english'
            ? import('./englishPaperBank').then((m) => m.ENGLISH_BOOK_POOLS)
            : subjectId === 'sanskrit'
              ? import('./sanskritPaperBank').then((m) => m.SANSKRIT_BOOK_POOLS)
              : subjectId === 'hindi'
                ? import('./hindiPaperBank').then((m) => m.HINDI_BOOK_POOLS)
                : subjectId === 'tst_paper_1'
                  ? import('./tstPaper1Bank').then((m) => m.TST1_BOOK_POOLS)
                  : subjectId === 'tst_paper_2'
                    ? import('./tstPaper2Bank').then((m) => m.TST2_BOOK_POOLS)
                    : import('./socialPaperBank').then((m) => m.SOCIAL_BOOK_POOLS),
  ]);

  const pools: Record<string, PaperQuestionItem[]> = { ...bcdPools };
  const blueprint = PAPER_BLUEPRINTS[subjectId];
  const chapterPrefix = subjectId === 'social_science' ? 'social' : subjectId;

  // Populate Vibhag A single-question pools directly from the Quick Book curriculum chapters
  const vibhagA = blueprint.sections.find((s) => s.id === 'A');
  if (vibhagA && subjectData) {
    for (const slot of vibhagA.slots) {
      if (slot.format === 'matching_table') continue;
      if (pools[slot.poolId] && pools[slot.poolId].length > 0) continue;
      const qNum = slot.questionNumbers[0];
      const chapter = findChapterByNum(subjectData.chapters, chapterPrefix, qNum);
      if (chapter) {
        const items = mapQuizChapterToPaperItems(
          chapter,
          slot.format as 'mcq' | 'fill_blank' | 'true_false' | 'one_word'
        );
        // For Social Q.23 & Q.24 which share social_q23_24, split cleanly into two distinct halves if large enough
        if (subjectId === 'social_science' && chapter.id === 'social_q23_24' && items.length >= 6) {
          const mid = Math.ceil(items.length / 2);
          pools[slot.poolId] = qNum === 23 ? items.slice(0, mid) : items.slice(mid);
        } else {
          pools[slot.poolId] = items;
        }
      }
    }
  }

  // Attach exact book chapter name to every pool item (displayed ONLY in selector, NEVER in generated paper)
  const enrichedPools: Record<string, PaperQuestionItem[]> = {};
  for (const [poolId, items] of Object.entries(pools)) {
    const chName = getChapterNameForPool(poolId);
    enrichedPools[poolId] = items.map((item) => ({
      ...item,
      chapterName: item.chapterName || chName || undefined,
    }));
  }

  const bank: SubjectPaperBank = {
    subjectId,
    pools: enrichedPools,
  };
  bankCache[subjectId] = bank;
  return bank;
}
