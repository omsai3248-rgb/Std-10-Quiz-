import { parseMatchingPairQuestion } from '../components/MatchingTableCard';
import type {
  DualChoicePart,
  DualChoiceSpec,
  InteractiveMatchingSpec,
  MatchingColumnEntry,
  QuizChapter,
  QuizQuestion,
} from '../types/models';

const BLANK_MARKER_REGEX = /_{3,}|\.{4,}/;
const LEADING_NUM_REGEX = /^\s*\d+\)\s*/;

function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeMatchToken(token: string): string {
  return token
    .trim()
    .replace(/^[([{\s]+|[)\]}.,:\s]+$/g, '')
    .toLowerCase();
}

/**
 * Parses an existing "વિભાગ A / વિભાગ B" or "Column A / Column B" matching question
 * into a full InteractiveMatchingSpec with correctMapping resolved from options[correctIndex].
 */
export function buildInteractiveMatchingSpec(
  question: QuizQuestion,
  rng: () => number = Math.random,
  overrideLeftLabels?: string[]
): InteractiveMatchingSpec | null {
  if (question.matchingSpec) {
    const spec = question.matchingSpec;
    // Shuffle colB each run while preserving correctMapping
    const indexedB = spec.colB.map((item, origIdx) => ({ item, origIdx }));
    const shuffledB = shuffleArray(indexedB, rng);
    const oldToNew = new Map<number, number>();
    shuffledB.forEach((entry, newIdx) => oldToNew.set(entry.origIdx, newIdx));

    // Re-assign clean sequential right labels (a)/(b)/(c) or (p)/(q)/(r) or (અ)/(બ)/(ક)
    const isGujaratiRight = spec.colB.some((b) => /[અ-હ]/.test(b.label));
    const isPqrRight = spec.colB.some((b) => /\([p-z]\)/i.test(b.label));
    const gujLetters = ['અ', 'બ', 'ક', 'ડ', 'ઈ', 'ફ', 'ગ'];
    const colB: MatchingColumnEntry[] = shuffledB.map((entry, idx) => {
      const label = isGujaratiRight
        ? `(${gujLetters[idx] ?? idx + 1})`
        : isPqrRight
          ? `(${String.fromCharCode(112 + idx)})`
          : `(${String.fromCharCode(97 + idx)})`;
      return {
        id: `b_${idx}`,
        label,
        text: entry.item.text,
      };
    });

    const colA: MatchingColumnEntry[] = spec.colA.map((item, idx) => ({
      ...item,
      label: overrideLeftLabels?.[idx] ?? item.label,
    }));

    return {
      header: spec.header,
      colATitle: spec.colATitle,
      colBTitle: spec.colBTitle,
      colA,
      colB,
      correctMapping: spec.correctMapping.map((oldIdx) => oldToNew.get(oldIdx) ?? 0),
    };
  }

  const parsed = parseMatchingPairQuestion(question.questionText);
  if (!parsed || parsed.colA.length < 2 || parsed.colB.length < 2) return null;

  const correctCombo = question.options[question.correctIndex] ?? '';
  if (!correctCombo) return null;

  // Match pairs like "1-r, 2-q", "(1 – અ), (2 – ડ)", "(1 - c), (2 - d), (3 - a)"
  const pairRegex = /(\d+)\s*[-–—]\s*([^\s,)–—-]+)/g;
  const parsedPairs = new Map<string, string>();
  let m: RegExpExecArray | null;
  while ((m = pairRegex.exec(correctCombo)) !== null) {
    parsedPairs.set(normalizeMatchToken(m[1]), normalizeMatchToken(m[2]));
  }
  if (parsedPairs.size < parsed.colA.length) return null;

  const colBIndexByToken = new Map<string, number>();
  parsed.colB.forEach((item, idx) => {
    colBIndexByToken.set(normalizeMatchToken(item.label), idx);
  });

  const rawMapping: number[] = [];
  for (let i = 0; i < parsed.colA.length; i++) {
    const leftKey = normalizeMatchToken(parsed.colA[i].label) || String(i + 1);
    const expectedRightToken = parsedPairs.get(leftKey) ?? parsedPairs.get(String(i + 1));
    if (!expectedRightToken) return null;
    const rightIdx = colBIndexByToken.get(expectedRightToken);
    if (rightIdx === undefined) return null;
    rawMapping.push(rightIdx);
  }

  // Shuffle right column for fresh practice every time while keeping authentic labels
  const indexedB = parsed.colB.map((item, origIdx) => ({ item, origIdx }));
  const shuffledB = shuffleArray(indexedB, rng);
  const oldToNew = new Map<number, number>();
  shuffledB.forEach((entry, newIdx) => oldToNew.set(entry.origIdx, newIdx));

  const colA: MatchingColumnEntry[] = parsed.colA.map((item, idx) => ({
    id: `a_${idx}`,
    label: overrideLeftLabels?.[idx] ?? item.label,
    text: item.text,
  }));

  const colB: MatchingColumnEntry[] = shuffledB.map((entry, idx) => ({
    id: `b_${idx}`,
    label: parsed.colB[idx]?.label ?? `(${String.fromCharCode(97 + idx)})`,
    text: entry.item.text,
  }));

  return {
    header: parsed.header,
    colATitle: parsed.colATitle,
    colBTitle: parsed.colBTitle,
    colA,
    colB,
    correctMapping: rawMapping.map((oldIdx) => oldToNew.get(oldIdx) ?? 0),
  };
}

/**
 * Parses Gujarati dual-word questions like:
 *   "1) હાર | મસાણ — સમાનાર્થી શબ્દો શોધો."
 *   "1) ઉપહાર | ઉપાહાર — જોડણીભેદે થતો અર્થભેદ જણાવો."
 *   "1) કુતુહલ | ઊજાણી — સાચી જોડણીની જોડ શોધો."
 * into two independent rows, each with 3 clean selectable words (NO A/B/C).
 */
export function buildDualChoiceSpec(
  question: QuizQuestion,
  rng: () => number = Math.random
): DualChoiceSpec | null {
  if (question.dualChoiceSpec) {
    return {
      header: question.dualChoiceSpec.header,
      parts: question.dualChoiceSpec.parts.map((part) => {
        const indexed = part.options.map((text, idx) => ({
          text,
          isCorrect: idx === part.correctIndex,
        }));
        const shuffled = shuffleArray(indexed, rng);
        return {
          promptWord: part.promptWord,
          options: shuffled.map((s) => s.text),
          correctIndex: Math.max(
            0,
            shuffled.findIndex((s) => s.isCorrect)
          ),
        };
      }),
    };
  }

  // Skip matching pair questions that also contain '|'
  if (parseMatchingPairQuestion(question.questionText)) return null;

  const cleanText = question.questionText.replace(LEADING_NUM_REGEX, '').trim();
  const pipeMatch =
    cleanText.match(/^([^|\n—–]+)\|\s*([^|\n—–]+?)\s*[—–-]\s*(.+)$/) ||
    cleanText.match(/^([^|\n—–]+)\s+–\s+([^|\n—–]+?)\s+—\s+(.+)$/);
  if (!pipeMatch) return null;

  const word1 = pipeMatch[1].trim();
  const word2 = pipeMatch[2].trim();
  const instruction = pipeMatch[3].trim();
  if (!word1 || !word2 || question.options.length < 3) return null;

  // Split each combined option into [valueForWord1, valueForWord2]
  const extractedPairs: Array<[string, string]> = [];
  for (const rawOpt of question.options) {
    const cleanedOpt = rawOpt.replace(/^\([A-D]\)\s+/, '').trim();
    const rawParts = cleanedOpt.includes(' / ')
      ? cleanedOpt.split(' / ')
      : cleanedOpt.split(',');
    const pairParts = rawParts.map((s) => s.trim()).filter(Boolean);
    if (pairParts.length !== 2) return null;

    const stripWordPrefix = (part: string): string => {
      const sepMatch = part.match(/^.+?\s*[–—:-]\s*(.+)$/);
      return sepMatch ? sepMatch[1].trim() : part.trim();
    };

    const val1 = stripWordPrefix(pairParts[0]);
    const val2 = stripWordPrefix(pairParts[1]);
    if (!val1 || !val2) return null;
    extractedPairs.push([val1, val2]);
  }

  const correctPair = extractedPairs[question.correctIndex];
  if (!correctPair) return null;

  const buildPart = (promptWord: string, colIdx: 0 | 1): DualChoicePart | null => {
    const correctVal = correctPair[colIdx];
    const distractors: string[] = [];
    for (let i = 0; i < extractedPairs.length; i++) {
      const candidate = extractedPairs[i][colIdx];
      if (candidate !== correctVal && !distractors.includes(candidate)) {
        distractors.push(candidate);
      }
    }
    if (distractors.length < 2) return null;

    const pickedDistractors = shuffleArray(distractors, rng).slice(0, 2);
    const combined = shuffleArray(
      [
        { text: correctVal, isCorrect: true },
        ...pickedDistractors.map((text) => ({ text, isCorrect: false })),
      ],
      rng
    );

    return {
      promptWord,
      options: combined.map((c) => c.text),
      correctIndex: Math.max(
        0,
        combined.findIndex((c) => c.isCorrect)
      ),
    };
  };

  const part1 = buildPart(word1, 0);
  const part2 = buildPart(word2, 1);
  if (!part1 || !part2) return null;

  return {
    header: instruction,
    parts: [part1, part2],
  };
}

/**
 * Checks whether a question is a True/False (ખરા-ખોટા) question.
 */
export function isTrueFalseQuestion(question: QuizQuestion, chapter?: QuizChapter): boolean {
  if (question.questionMode === 'true_false') return true;
  if (question.options.length !== 2) return false;
  const a = question.options[0].trim().toLowerCase();
  const b = question.options[1].trim().toLowerCase();
  const isPair =
    (a === 'true' && b === 'false') ||
    (a === 'false' && b === 'true') ||
    (a.includes('ખર') && b.includes('ખોટ')) ||
    (a.includes('ખોટ') && b.includes('ખર')) ||
    (a.includes('સત્ય') && b.includes('અસત્ય')) ||
    (a.includes('सही') && b.includes('गलत'));
  if (isPair) return true;
  return Boolean(chapter?.questionTypeLabel.includes('ખરા-ખોટા'));
}

/**
 * Checks whether a question should use the interactive Fill-in-the-Blank card
 * (3 word chips only, NO A/B/C, tap + drag-and-drop into the sentence blank).
 */
export function isFillBlankQuestion(question: QuizQuestion, chapter?: QuizChapter): boolean {
  if (question.questionMode === 'fill_blank') return true;
  if (
    question.questionMode === 'tap_fill_bank' ||
    question.questionMode === 'tap_fill_per_blank' ||
    question.questionMode === 'matching' ||
    question.questionMode === 'dual_choice' ||
    question.questionMode === 'true_false'
  ) {
    return false;
  }
  if (!BLANK_MARKER_REGEX.test(question.questionText)) return false;

  const label = `${chapter?.questionTypeLabel ?? ''} ${chapter?.title ?? ''} ${question.sourceLabel ?? ''}`;
  const explicitlyBlank = /ખાલી\s*જગ્યા/i.test(label);
  const explicitlyMcq = /\bM\.?C\.?Q\.?\b|વિકલ્પો/i.test(chapter?.questionTypeLabel ?? '');

  if (explicitlyBlank) return question.options.length >= 2;
  if (explicitlyMcq) return false;

  // If 3 options and contains a blank line, treat as interactive 3-word fill-in-the-blank
  return question.options.length === 3;
}

/**
 * Checks whether a question is a One-Sentence / Short-Answer question (e.g., Q.17-20 Maths/Science, Q.21-24 SS).
 */
export function isShortAnswerQuestion(question: QuizQuestion, chapter?: QuizChapter): boolean {
  if (question.questionMode === 'short_answer') return true;
  const label = `${chapter?.questionTypeLabel ?? ''} ${question.sourceLabel ?? ''}`;
  return /એક\s*વાક્ય/i.test(label);
}

/**
 * Ensures fill-in-the-blank questions always show at most 3 clean word chips
 * (correct answer + 2 distractors if source had 4 options, e.g. Science Q.7-12).
 */
export function trimFillBlankToThreeOptions(
  question: QuizQuestion,
  rng: () => number = Math.random
): QuizQuestion {
  const cleanOptions = question.options.map((o) => o.replace(/^\([A-D]\)\s+/, '').trim());
  const correctText = cleanOptions[question.correctIndex] ?? cleanOptions[0] ?? '';
  if (cleanOptions.length <= 3) {
    const indexed = cleanOptions.map((text, idx) => ({
      text,
      isCorrect: idx === question.correctIndex,
    }));
    const shuffled = shuffleArray(indexed, rng);
    return {
      ...question,
      questionMode: 'fill_blank',
      options: shuffled.map((s) => s.text),
      correctIndex: Math.max(
        0,
        shuffled.findIndex((s) => s.isCorrect)
      ),
    };
  }

  const distractors = cleanOptions.filter((_, idx) => idx !== question.correctIndex);
  const pickedTwo = shuffleArray(distractors, rng).slice(0, 2);
  const combined = shuffleArray(
    [
      { text: correctText, isCorrect: true },
      ...pickedTwo.map((text) => ({ text, isCorrect: false })),
    ],
    rng
  );

  return {
    ...question,
    questionMode: 'fill_blank',
    options: combined.map((c) => c.text),
    correctIndex: Math.max(
      0,
      combined.findIndex((c) => c.isCorrect)
    ),
  };
}

/**
 * Extracts a clean prompt term & correct answer from single-formula Maths Q.21-24 items
 * or Social Science Q.1-5 "જોડકું N: Term — ________" items.
 */
function extractTermFromSingleJodkuItem(rawText: string): {
  jodkuGroup: string | null;
  term: string;
} {
  let clean = rawText.replace(LEADING_NUM_REGEX, '').trim();
  // Remove trailing board exam year tag like "(March-2024, 2025)" or "(નમૂનાનું પેપર 2024-25)"
  clean = clean.replace(/\s*\((?:March|June|July|May|Feb|નમૂના|ફેબ્રુ|માર્ચ|જૂન|મે)[^)]*\)\s*$/i, '').trim();

  let jodkuGroup: string | null = null;
  const jodkuMatch = clean.match(/^જોડકું\s*([૦-૯0-9]+)\s*:\s*(.+)$/);
  if (jodkuMatch) {
    jodkuGroup = jodkuMatch[1];
    clean = jodkuMatch[2].trim();
  }

  // Strip trailing "= ________" or "— ________"
  clean = clean
    .replace(/\s*[=—–-]\s*(?:_{3,}|\.{4,})\s*$/, '')
    .replace(/\s*(?:_{3,}|\.{4,})\s*$/, '')
    .trim();

  return { jodkuGroup, term: clean };
}

/**
 * Builds a genuine Interactive Matching Pairs QuizQuestion from a list of single pair items
 * (used for Maths Q.21/22, Maths Q.23/24, and Social Science Q.1-5 Jodka).
 */
export function buildGroupedJodkuQuestion(params: {
  id: string;
  header: string;
  colATitle: string;
  colBTitle: string;
  items: QuizQuestion[];
  distractorPool: string[];
  leftLabels?: string[];
  sourceLabel?: string;
  marksWeight?: number;
  rng?: () => number;
}): QuizQuestion {
  const rng = params.rng ?? Math.random;
  const colA: MatchingColumnEntry[] = [];
  const correctTexts: string[] = [];
  const explanations: string[] = [];

  params.items.forEach((item, idx) => {
    const { term } = extractTermFromSingleJodkuItem(item.questionText);
    const ans = (item.options[item.correctIndex] ?? '').replace(/^\([A-D]\)\s+/, '').trim();
    colA.push({
      id: `a_${idx}`,
      label: params.leftLabels?.[idx] ?? `${idx + 1}.`,
      text: term,
    });
    correctTexts.push(ans);
    explanations.push(`(${params.leftLabels?.[idx] ?? `${idx + 1}.`}) ${term} → ${ans}`);
  });

  // Collect 1 distinct distractor from the items' wrong options or chapter distractor pool
  const usedAnswerSet = new Set(correctTexts.map((t) => t.trim().toLowerCase()));
  const localWrongOptions: string[] = [];
  for (const item of params.items) {
    item.options.forEach((opt, idx) => {
      if (idx === item.correctIndex) return;
      const clean = opt.replace(/^\([A-D]\)\s+/, '').trim();
      if (clean && !usedAnswerSet.has(clean.toLowerCase()) && !localWrongOptions.includes(clean)) {
        localWrongOptions.push(clean);
      }
    });
  }
  const extraPool = params.distractorPool.filter(
    (d) => d && !usedAnswerSet.has(d.trim().toLowerCase())
  );
  const distractorCandidates = localWrongOptions.length > 0 ? localWrongOptions : extraPool;
  const distractor =
    distractorCandidates.length > 0
      ? distractorCandidates[Math.floor(rng() * distractorCandidates.length)]
      : null;

  const rawRightEntries = [
    ...correctTexts.map((text, origAIdx) => ({ text, origAIdx })),
    ...(distractor ? [{ text: distractor, origAIdx: -1 }] : []),
  ];
  const shuffledRight = shuffleArray(rawRightEntries, rng);

  const rightLabels = ['(a)', '(b)', '(c)', '(d)', '(e)', '(f)', '(g)'];
  const colB: MatchingColumnEntry[] = shuffledRight.map((entry, idx) => ({
    id: `b_${idx}`,
    label: rightLabels[idx] ?? `(${idx + 1})`,
    text: entry.text,
  }));

  const correctMapping = colA.map((_, aIdx) => {
    const foundIdx = shuffledRight.findIndex((r) => r.origAIdx === aIdx);
    return foundIdx >= 0 ? foundIdx : 0;
  });

  const spec: InteractiveMatchingSpec = {
    header: params.header,
    colATitle: params.colATitle,
    colBTitle: params.colBTitle,
    colA,
    colB,
    correctMapping,
  };

  return {
    id: params.id,
    questionText: params.header,
    options: ['matched'],
    correctIndex: 0,
    explanation: explanations.join('\n'),
    sourceLabel: params.sourceLabel,
    questionMode: 'matching',
    marksWeight: params.marksWeight ?? colA.length,
    matchingSpec: spec,
  };
}

/**
 * Groups Maths Q.21/22, Maths Q.23/24, and Social Science Q.1-5 individual items into
 * authentic multi-pair interactive Jodka chapters for practice mode!
 */
export function buildInteractiveChapterQuestions(
  chapter: QuizChapter,
  rng: () => number = Math.random
): QuizQuestion[] {
  // Mock test questions are already shaped in mockTestBuilder.ts
  if (chapter.isMockTest) {
    return chapter.questions.map((q) => normalizeQuestionForInteractivePlay(q, chapter, rng));
  }

  // 1. Maths Q.21/22 & Q.23/24: group every 2 formula items into a real 2-pair interactive Jodku!
  if (
    chapter.subjectId === 'maths' &&
    (chapter.id === 'maths_q21_22' || chapter.id === 'maths_q23_24')
  ) {
    const raw = chapter.questions;
    const allCorrectAnswers = raw
      .map((q) => (q.options[q.correctIndex] ?? '').trim())
      .filter(Boolean);
    const jodkaList: QuizQuestion[] = [];
    const slotPrefix = chapter.id === 'maths_q21_22' ? ['21.', '22.'] : ['23.', '24.'];

    for (let i = 0; i < raw.length; i += 2) {
      const first = raw[i];
      const second = raw[i + 1] ?? raw[0];
      if (!first || !second || first.id === second.id) continue;

      // Ensure the two formulas have distinct correct answers so matching is unambiguous
      let pairSecond = second;
      const firstAns = (first.options[first.correctIndex] ?? '').trim().toLowerCase();
      if ((pairSecond.options[pairSecond.correctIndex] ?? '').trim().toLowerCase() === firstAns) {
        const alt = raw.find(
          (cand) =>
            cand.id !== first.id &&
            (cand.options[cand.correctIndex] ?? '').trim().toLowerCase() !== firstAns
        );
        if (alt) pairSecond = alt;
      }

      const jodkuNum = jodkaList.length + 1;
      jodkaList.push(
        buildGroupedJodkuQuestion({
          id: `${chapter.id}_jodku_${jodkuNum}`,
          header: `જોડકું ${jodkuNum}) નીચેના વિભાગ A ને વિભાગ B સાથે યોગ્ય રીતે જોડો:`,
          colATitle: 'વિભાગ A',
          colBTitle: 'વિભાગ B (સૂત્ર)',
          items: [first, pairSecond],
          distractorPool: allCorrectAnswers,
          leftLabels: slotPrefix,
          sourceLabel: `${chapter.chapterNumber} • જોડકું ${jodkuNum} (2 ગુણ)`,
          marksWeight: 2,
          rng,
        })
      );
    }
    return jodkaList;
  }

  // 2. Social Science Q.1..Q.5: group items by "જોડકું ૧:", "જોડકું ૨:", ... into real board Jodka!
  if (
    chapter.subjectId === 'social_science' &&
    /^social_q0[1-5]$/.test(chapter.id)
  ) {
    const groupOrder: string[] = [];
    const groupMap = new Map<string, QuizQuestion[]>();
    const allCorrectAnswers: string[] = [];

    for (const q of chapter.questions) {
      const ans = (q.options[q.correctIndex] ?? '').trim();
      if (ans) allCorrectAnswers.push(ans);
      const { jodkuGroup } = extractTermFromSingleJodkuItem(q.questionText);
      const key = jodkuGroup ?? q.id;
      let bucket = groupMap.get(key);
      if (!bucket) {
        bucket = [];
        groupMap.set(key, bucket);
        groupOrder.push(key);
      }
      bucket.push(q);
    }

    const jodkaList: QuizQuestion[] = [];
    for (const key of groupOrder) {
      const items = groupMap.get(key) ?? [];
      if (items.length < 2) {
        items.forEach((item) =>
          jodkaList.push(normalizeQuestionForInteractivePlay(item, chapter, rng))
        );
        continue;
      }

      // Deduplicate answers within a single jodku so every pair is uniquely matchable
      const seenAns = new Set<string>();
      const uniqueItems = items.filter((item) => {
        const a = (item.options[item.correctIndex] ?? '').trim().toLowerCase();
        if (seenAns.has(a)) return false;
        seenAns.add(a);
        return true;
      });
      if (uniqueItems.length < 2) continue;

      jodkaList.push(
        buildGroupedJodkuQuestion({
          id: `${chapter.id}_jodku_${key}`,
          header: `જોડકું ${key}) વિભાગ A ને વિભાગ B સાથે યોગ્ય રીતે જોડો:`,
          colATitle: 'વિભાગ A',
          colBTitle: 'વિભાગ B',
          items: uniqueItems,
          distractorPool: allCorrectAnswers,
          leftLabels: uniqueItems.map((_, idx) => `${idx + 1}.`),
          sourceLabel: `જોડકું ${key} • ${uniqueItems.length} જોડ (${uniqueItems.length} ગુણ)`,
          marksWeight: uniqueItems.length,
          rng,
        })
      );
    }

    if (jodkaList.length > 0) return jodkaList;
  }

  return chapter.questions.map((q) => normalizeQuestionForInteractivePlay(q, chapter, rng));
}

/**
 * Normalizes a single question into its authentic interactive mode:
 * - tap_fill_bank / tap_fill_per_blank (English multi-blank)
 * - matching (Science Q.21-24, Gujarati Q.1-4/17-20/45, English Q.33-35, Maths/SS grouped)
 * - dual_choice (Gujarati dual-word Q.33/36/39 like "હાર | મસાણ")
 * - fill_blank (3 word chips only, NO A/B/C, tap + drag)
 * - true_false (ખરું/ખોટું or True/False interactive cards)
 * - short_answer (One-sentence answers)
 * - mcq (Standard 4-option A/B/C/D or 3-option clean choice)
 */
export function normalizeQuestionForInteractivePlay(
  question: QuizQuestion,
  chapter?: QuizChapter,
  rng: () => number = Math.random
): QuizQuestion {
  // 1. Preserve English multi-blank Tap-to-Fill
  if (
    question.questionMode === 'tap_fill_bank' ||
    question.questionMode === 'tap_fill_per_blank'
  ) {
    return question;
  }

  // 2. Interactive Matching Pairs (explicit or parsed from વિભાગ A/B / Column A/B)
  const matchingSpec = buildInteractiveMatchingSpec(question, rng);
  if (matchingSpec) {
    return {
      ...question,
      questionMode: 'matching',
      matchingSpec,
      marksWeight: question.marksWeight ?? matchingSpec.colA.length,
    };
  }

  // 3. Gujarati Dual-Word Choice (e.g. "હાર | મસાણ — સમાનાર્થી શબ્દો શોધો.")
  const dualSpec = buildDualChoiceSpec(question, rng);
  if (dualSpec) {
    return {
      ...question,
      questionMode: 'dual_choice',
      dualChoiceSpec: dualSpec,
      marksWeight: question.marksWeight ?? 1,
    };
  }

  // 4. True / False
  if (isTrueFalseQuestion(question, chapter)) {
    return {
      ...question,
      questionMode: 'true_false',
    };
  }

  // 5. Fill-in-the-Blank (3 words only, NO A/B/C, tap + drag)
  if (isFillBlankQuestion(question, chapter)) {
    return trimFillBlankToThreeOptions(question, rng);
  }

  // 6. Short Answer / One-Sentence (clean answer cards without A/B/C/D bubbles)
  if (isShortAnswerQuestion(question, chapter)) {
    return {
      ...question,
      questionMode: 'short_answer',
    };
  }

  return question;
}
