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
  // Convert basic LaTeX \frac{a}{b} to crisp readable Unicode fraction string for both preview & PDF
  cleaned = cleaned.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1/$2)');
  cleaned = cleaned.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
  cleaned = cleaned.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\pi/g, 'π');
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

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
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1/$2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pi/g, 'π')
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

function mapQuizChapterToPaperItems(
  chapter: QuizChapter,
  format: 'mcq' | 'fill_blank' | 'true_false' | 'one_word'
): PaperQuestionItem[] {
  return chapter.questions
    .filter((q) => !q.graphPattern) // keep text-printable book questions cleanly formatted
    .map((q) => {
      const { text, yearTag } = normalizeVibhagAText(q.questionText);
      const item: PaperQuestionItem = {
        id: q.id,
        text,
        yearTag,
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

  const [subjectData, bcdPools] = await Promise.all([
    loadSubjectWithChapters(subjectId),
    subjectId === 'maths'
      ? import('./mathsPaperBank').then((m) => m.MATHS_BOOK_POOLS)
      : subjectId === 'science'
        ? import('./sciencePaperBank').then((m) => m.SCIENCE_BOOK_POOLS)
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
