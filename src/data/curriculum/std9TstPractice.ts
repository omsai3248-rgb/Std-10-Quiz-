import type {
  QuizChapter,
  QuizQuestion,
  QuizSubject,
  TstPracticeSubjectId,
} from '../../types/models';
import type { PaperQuestionItem } from '../paperBank/types';

export interface TstPracticeMeta {
  id: TstPracticeSubjectId;
  title: string;
  shortTitle: string;
  englishSubtitle: string;
  description: string;
  imageUrl: string;
  accentHex: string;
}

export const std9TstPracticeMetas: TstPracticeMeta[] = [
  {
    id: 'tst_paper_1',
    title: 'TST PAPER 1',
    shortTitle: 'TST PAPER 1',
    englishSubtitle: 'ગુજરાતી • English • સામાજિક વિજ્ઞાન • GK',
    description: 'પ્રખરતા શોધ કસોટી (ધોરણ 9) • પ્રશ્નપત્ર-1 સંપૂર્ણ MCQ પ્રેક્ટિસ',
    imageUrl: '/images/img_subject_gujarati.jpg',
    accentHex: '#0F766E',
  },
  {
    id: 'tst_paper_2',
    title: 'TST PAPER 2',
    shortTitle: 'TST PAPER 2',
    englishSubtitle: 'ગણિત • વિજ્ઞાન • માનસિક ક્ષમતા (MAT)',
    description: 'પ્રખરતા શોધ કસોટી (ધોરણ 9) • પ્રશ્નપત્ર-2 સંપૂર્ણ MCQ પ્રેક્ટિસ',
    imageUrl: '/images/img_subject_maths.jpg',
    accentHex: '#1D4ED8',
  },
];

function letterToIndex(letter: string | undefined): number {
  switch ((letter ?? '').trim().toUpperCase()) {
    case 'A':
      return 0;
    case 'B':
      return 1;
    case 'C':
      return 2;
    case 'D':
      return 3;
    default:
      return 0;
  }
}

function extractAnswerLetter(answerLine: string): number {
  const match = answerLine.match(/\(([A-D])\)/i);
  if (match) return letterToIndex(match[1]);
  const fallback = answerLine.match(/^\s*(?:\d+[.)]\s*)?([A-D])[.)\s]/i);
  if (fallback) return letterToIndex(fallback[1]);
  return 0;
}

function parseSubItemOptions(optionLine: string): string[] {
  const markerRegex = /\(([A-D])\)\s*/gi;
  const matches = Array.from(optionLine.matchAll(markerRegex));
  if (matches.length < 2) return [];
  const options: string[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = (matches[i].index ?? 0) + matches[i][0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? optionLine.length) : optionLine.length;
    options.push(optionLine.slice(start, end).trim());
  }
  return options;
}

interface ExplanationContext {
  explanationsMap: Record<string, string>;
  buildPassageEvidence?: (
    passageText: string,
    subQuestionText: string,
    correctOptionText: string,
    isEnglish: boolean
  ) => string;
  buildFactual?: (
    questionText: string,
    correctOptionText: string,
    chapterName?: string
  ) => string;
}

function getPoolGroupLabel(poolKey: string): string {
  if (poolKey.includes('gadyansh')) return 'ગદ્યાંશ';
  if (poolKey.includes('kavyansh')) return 'કાવ્યાંશ';
  if (poolKey.includes('eng_passage')) return 'Passage';
  if (poolKey.includes('eng_poem')) return 'Poem';
  if (poolKey.includes('data')) return 'ડેટા સેટ';
  return 'સેટ';
}

function convertPoolToQuizQuestions(
  items: PaperQuestionItem[],
  poolKey: string,
  explCtx: ExplanationContext
): QuizQuestion[] {
  const result: QuizQuestion[] = [];
  const isEnglishPool = poolKey.includes('tst1_eng_');
  const groupLabel = getPoolGroupLabel(poolKey);
  let groupSeq = 0;

  for (const item of items) {
    // 1) Standard 4-option MCQ
    if (Array.isArray(item.options) && item.options.length >= 2) {
      const answerStr = item.answer ?? '';
      const correctIndex = Math.min(
        item.options.length - 1,
        Math.max(0, extractAnswerLetter(answerStr))
      );
      const correctOptionText = (item.options[correctIndex] ?? '').trim();
      const customExpl = explCtx.explanationsMap[item.id];
      const explanation =
        customExpl ||
        (explCtx.buildFactual
          ? explCtx.buildFactual(item.text, correctOptionText, item.chapterName)
          : `પ્રશ્નના નિયમ/સૂત્ર મુજબ સાચો જવાબ ‘${correctOptionText}’ છે.`);

      result.push({
        id: `q_${item.id}`,
        questionText: item.text.trim(),
        options: item.options.map((opt) => opt.trim()),
        correctIndex,
        explanation,
        sourceLabel: item.yearTag || item.chapterName || undefined,
        questionMode: 'mcq',
      });
      continue;
    }

    // 2) Grouped subItems (Passages, Poems, Non-verbal Data, MAT Data Sets)
    if (Array.isArray(item.subItems) && item.subItems.length > 0) {
      groupSeq++;
      const answerLines = (item.answer ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const parsedSubs: Array<{
        subQuestionLines: string;
        parsedOptions: string[];
        correctIndex: number;
        subIdx: number;
      }> = [];

      item.subItems.forEach((rawSub, subIdx) => {
        const lines = rawSub
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length === 0) return;

        // Locate the line containing (A) ... (B) ...
        const optLineIdx = lines.findIndex((l) => /\(A\)/i.test(l) && /\(B\)/i.test(l));
        if (optLineIdx < 0) return;

        const subQuestionLines = lines
          .slice(0, optLineIdx)
          .join('\n')
          .replace(/^\d+[.)]\s*/, '')
          .trim();
        const optionsLine = lines.slice(optLineIdx).join(' ');
        const parsedOptions = parseSubItemOptions(optionsLine);
        if (parsedOptions.length < 2) return;

        const matchingAnsLine =
          answerLines.find(
            (line) => line.startsWith(`${subIdx + 1}.`) || line.startsWith(`${subIdx + 1})`)
          ) ??
          answerLines[subIdx] ??
          '';
        const correctIndex = Math.min(
          parsedOptions.length - 1,
          Math.max(0, extractAnswerLetter(matchingAnsLine))
        );

        parsedSubs.push({ subQuestionLines, parsedOptions, correctIndex, subIdx });
      });

      const totalSubs = parsedSubs.length;
      for (let i = 0; i < parsedSubs.length; i++) {
        const sub = parsedSubs[i];
        const correctOptionText = (sub.parsedOptions[sub.correctIndex] ?? '').trim();
        const subKey = `${item.id}_sub_${sub.subIdx + 1}`;
        const customExpl = explCtx.explanationsMap[subKey];
        const explanation =
          customExpl ||
          (explCtx.buildPassageEvidence
            ? explCtx.buildPassageEvidence(
                item.text,
                sub.subQuestionLines,
                correctOptionText,
                isEnglishPool
              )
            : `આપેલ માહિતી મુજબ સાચો જવાબ ‘${correctOptionText}’ છે.`);

        const yearSuffix = item.yearTag ? ` • ${item.yearTag}` : '';
        const combinedQuestion = `${item.text.trim()}\n\nપ્રશ્ન ${i + 1}/${totalSubs} : ${sub.subQuestionLines}`;
        result.push({
          id: `q_${subKey}`,
          groupId: item.id,
          questionText: combinedQuestion,
          options: sub.parsedOptions,
          correctIndex: sub.correctIndex,
          explanation,
          sourceLabel: `${groupLabel} ${groupSeq} • પ્રશ્ન ${i + 1}/${totalSubs}${yearSuffix}`,
          questionMode: 'mcq',
        });
      }
    }
  }

  return result;
}

interface PoolChapterSpec {
  poolKey: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  folderGroupId: string;
  folderGroupTitle: string;
  folderGroupSubtitle: string;
}

const TST1_CHAPTER_SPECS: PoolChapterSpec[] = [
  {
    poolKey: 'tst1_guj_gadyansh',
    chapterNumber: 'વિભાગ 1 • અ-1',
    title: 'અપઠિત ગદ્યાંશ',
    subtitle: 'ગદ્યખંડ આધારિત MCQ',
    folderGroupId: 'tst1_sec1_guj',
    folderGroupTitle: 'વિભાગ 1 : ગુજરાતી',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_guj_kavyansh',
    chapterNumber: 'વિભાગ 1 • અ-2',
    title: 'અપઠિત કાવ્યાંશ',
    subtitle: 'કાવ્યપંક્તિ આધારિત MCQ',
    folderGroupId: 'tst1_sec1_guj',
    folderGroupTitle: 'વિભાગ 1 : ગુજરાતી',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_guj_vyakaran',
    chapterNumber: 'વિભાગ 1 • બ',
    title: 'ગુજરાતી વ્યાકરણ',
    subtitle: 'સમાનાર્થી, વિરુદ્ધાર્થી, રૂઢિપ્રયોગ, અલંકાર, સમાસ, જોડણી',
    folderGroupId: 'tst1_sec1_guj',
    folderGroupTitle: 'વિભાગ 1 : ગુજરાતી',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_guj_sahitya',
    chapterNumber: 'વિભાગ 1 • ક',
    title: 'ધો. 9 સાહિત્ય અને સર્જકો',
    subtitle: 'પાઠ્યપુસ્તક આધારિત લેખક, કવિ અને કૃતિ',
    folderGroupId: 'tst1_sec1_guj',
    folderGroupTitle: 'વિભાગ 1 : ગુજરાતી',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_eng_passage',
    chapterNumber: 'Section 2 • A-1',
    title: 'Unseen Passage',
    subtitle: 'Reading Comprehension MCQs',
    folderGroupId: 'tst1_sec2_eng',
    folderGroupTitle: 'વિભાગ 2 : English',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_eng_poem',
    chapterNumber: 'Section 2 • A-2',
    title: 'Unseen Poem',
    subtitle: 'Poetry Comprehension MCQs',
    folderGroupId: 'tst1_sec2_eng',
    folderGroupTitle: 'વિભાગ 2 : English',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_eng_data',
    chapterNumber: 'Section 2 • A-3',
    title: 'Non-Verbal Data',
    subtitle: 'Chart / Table / Bill Comprehension',
    folderGroupId: 'tst1_sec2_eng',
    folderGroupTitle: 'વિભાગ 2 : English',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_eng_grammar',
    chapterNumber: 'Section 2 • B',
    title: 'Vocabulary & Grammar',
    subtitle: 'Tenses, Prepositions, Conjunctions, Voice & Vocabulary',
    folderGroupId: 'tst1_sec2_eng',
    folderGroupTitle: 'વિભાગ 2 : English',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_ss_history',
    chapterNumber: 'વિભાગ 3 • અ',
    title: 'ઇતિહાસ (ધો. 9)',
    subtitle: 'પ્રકરણ 1 થી 7 MCQ',
    folderGroupId: 'tst1_sec3_ss',
    folderGroupTitle: 'વિભાગ 3 : સામાજિક વિજ્ઞાન',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_ss_civics',
    chapterNumber: 'વિભાગ 3 • બ',
    title: 'નાગરિકશાસ્ત્ર (ધો. 9)',
    subtitle: 'પ્રકરણ 8 થી 12 MCQ',
    folderGroupId: 'tst1_sec3_ss',
    folderGroupTitle: 'વિભાગ 3 : સામાજિક વિજ્ઞાન',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_ss_geography',
    chapterNumber: 'વિભાગ 3 • ક',
    title: 'ભૂગોળ (ધો. 9)',
    subtitle: 'પ્રકરણ 13 થી 20 MCQ',
    folderGroupId: 'tst1_sec3_ss',
    folderGroupTitle: 'વિભાગ 3 : સામાજિક વિજ્ઞાન',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst1_gk',
    chapterNumber: 'વિભાગ 4',
    title: 'સામાન્ય જ્ઞાન (GK)',
    subtitle: 'ગુજરાત, ભારત, વિજ્ઞાન, રમતગમત અને કરંટ અફેર્સ',
    folderGroupId: 'tst1_sec4_gk',
    folderGroupTitle: 'વિભાગ 4 : સામાન્ય જ્ઞાન (GK)',
    folderGroupSubtitle: '',
  },
];

const TST2_CHAPTER_SPECS: PoolChapterSpec[] = [
  {
    poolKey: 'tst2_math_num_poly',
    chapterNumber: 'વિભાગ 1 • અ',
    title: 'સંખ્યા પદ્ધતિ અને બહુપદીઓ',
    subtitle: 'પ્રકરણ 1 અને 2',
    folderGroupId: 'tst2_sec1_math',
    folderGroupTitle: 'વિભાગ 1 : ગણિત',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_math_coord_eq_euclid',
    chapterNumber: 'વિભાગ 1 • બ',
    title: 'યામ ભૂમિતિ, દ્વિચલ સમીકરણ અને યુક્લિડ',
    subtitle: 'પ્રકરણ 3, 4 અને 5',
    folderGroupId: 'tst2_sec1_math',
    folderGroupTitle: 'વિભાગ 1 : ગણિત',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_math_lines_tri_quad',
    chapterNumber: 'વિભાગ 1 • ક',
    title: 'રેખાઓ-ખૂણાઓ, ત્રિકોણ અને ચતુષ્કોણ',
    subtitle: 'પ્રકરણ 6, 7 અને 8',
    folderGroupId: 'tst2_sec1_math',
    folderGroupTitle: 'વિભાગ 1 : ગણિત',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_math_circle_heron_prob',
    chapterNumber: 'વિભાગ 1 • ડ',
    title: 'વર્તુળ, હેરોન, પૃષ્ઠફળ, આંકડાશાસ્ત્ર અને સંભાવના',
    subtitle: 'પ્રકરણ 9 થી 12',
    folderGroupId: 'tst2_sec1_math',
    folderGroupTitle: 'વિભાગ 1 : ગણિત',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_sci_chemistry',
    chapterNumber: 'વિભાગ 2 • અ',
    title: 'રસાયણવિજ્ઞાન',
    subtitle: 'પ્રકરણ 1 થી 4',
    folderGroupId: 'tst2_sec2_sci',
    folderGroupTitle: 'વિભાગ 2 : વિજ્ઞાન',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_sci_biology',
    chapterNumber: 'વિભાગ 2 • બ',
    title: 'જીવવિજ્ઞાન અને અન્નસ્રોતો',
    subtitle: 'પ્રકરણ 5, 6 અને 12',
    folderGroupId: 'tst2_sec2_sci',
    folderGroupTitle: 'વિભાગ 2 : વિજ્ઞાન',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_sci_physics',
    chapterNumber: 'વિભાગ 2 • ક',
    title: 'ભૌતિકવિજ્ઞાન',
    subtitle: 'પ્રકરણ 7 થી 11',
    folderGroupId: 'tst2_sec2_sci',
    folderGroupTitle: 'વિભાગ 2 : વિજ્ઞાન',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_mat_series',
    chapterNumber: 'વિભાગ 3 • અ',
    title: 'સંખ્યાશ્રેણી',
    subtitle: 'ખાલી જગ્યા અને પેટર્ન',
    folderGroupId: 'tst2_sec3_mat',
    folderGroupTitle: 'વિભાગ 3 : માનસિક ક્ષમતા (MAT)',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_mat_data',
    chapterNumber: 'વિભાગ 3 • બ',
    title: 'માહિતી અર્થઘટન (કોષ્ટક / પાઈ-ચાર્ટ)',
    subtitle: 'ડેટા સેટ 1 થી 6',
    folderGroupId: 'tst2_sec3_mat',
    folderGroupTitle: 'વિભાગ 3 : માનસિક ક્ષમતા (MAT)',
    folderGroupSubtitle: '',
  },
  {
    poolKey: 'tst2_mat_logic',
    chapterNumber: 'વિભાગ 3 • ક',
    title: 'તાર્કિક કસોટી, કોડિંગ અને દિશા',
    subtitle: 'સંબંધ, કેલેન્ડર, ઘડિયાળ અને વિસંગત પદ',
    folderGroupId: 'tst2_sec3_mat',
    folderGroupTitle: 'વિભાગ 3 : માનસિક ક્ષમતા (MAT)',
    folderGroupSubtitle: '',
  },
];

export async function loadTstPracticeSubject(id: TstPracticeSubjectId): Promise<QuizSubject> {
  const meta = std9TstPracticeMetas.find((m) => m.id === id);
  if (!meta) {
    throw new Error(`Unknown TST practice subject: ${id}`);
  }

  let pools: Record<string, PaperQuestionItem[]>;
  let specs: PoolChapterSpec[];
  let explCtx: ExplanationContext;

  if (id === 'tst_paper_1') {
    const [mod, explMod] = await Promise.all([
      import('../paperBank/tstPaper1Bank'),
      import('./tstPaper1Explanations'),
    ]);
    pools = mod.TST1_BOOK_POOLS;
    specs = TST1_CHAPTER_SPECS;
    explCtx = {
      explanationsMap: explMod.TST1_EXPLANATIONS,
      buildPassageEvidence: explMod.buildPassageEvidenceExplanation,
      buildFactual: explMod.buildFactualExplanation,
    };
  } else {
    const [mod, explMod] = await Promise.all([
      import('../paperBank/tstPaper2Bank'),
      import('./tstPaper2Explanations'),
    ]);
    pools = mod.TST2_BOOK_POOLS;
    specs = TST2_CHAPTER_SPECS;
    explCtx = {
      explanationsMap: explMod.TST2_EXPLANATIONS,
    };
  }

  const chapters: QuizChapter[] = specs
    .map((spec) => {
      const questions = convertPoolToQuizQuestions(pools[spec.poolKey] ?? [], spec.poolKey, explCtx);
      return {
        id: `tst_ch_${spec.poolKey}`,
        subjectId: id,
        chapterNumber: spec.chapterNumber,
        title: spec.title,
        subtitle: spec.subtitle,
        questions,
        questionTypeLabel: 'MCQ',
        isFreeUnlocked: false,
        folderGroupId: spec.folderGroupId,
        folderGroupTitle: spec.folderGroupTitle,
        folderGroupSubtitle: spec.folderGroupSubtitle,
      };
    })
    .filter((ch) => ch.questions.length > 0);

  return {
    id: meta.id,
    title: meta.title,
    englishSubtitle: meta.englishSubtitle,
    description: meta.description,
    imageUrl: meta.imageUrl,
    accentHex: meta.accentHex,
    chapters,
  };
}
