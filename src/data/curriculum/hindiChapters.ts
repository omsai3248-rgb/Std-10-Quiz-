import type { QuizChapter, QuizQuestion } from '../../types/models';
import type { PaperQuestionItem } from '../paperBank/types';
import { HINDI_VIBHAG_A_POOLS } from '../paperBank/hindiPaperBankA';
import { HINDI_VIBHAG_B_POOLS } from '../paperBank/hindiPaperBankB';
import { hindiQuizVyakaranPart1 } from './hindiQuizVyakaran1';
import { hindiQuizVyakaranPart2 } from './hindiQuizVyakaran2';

// कक्षा-10 हिन्दी (द्वितीय भाषा - 14) — संपूर्ण Most IMP क्विज़ संग्रह
// विभाग A (गद्य : 65 प्रश्न) + विभाग B (पद्य : 61 प्रश्न) + विभाग C (व्याकरण : 269 प्रश्न) = 17 अध्याय • 395 प्रश्न
// Strict Lock Policy: ALL 17 chapters are locked (isFreeUnlocked: false).

const FOLDER_GADYA = {
  folderGroupId: 'hin_folder_gadya',
  folderGroupTitle: 'વિભાગ A : ગદ્ય વિભાગ (પ્રશ્ન 1 થી 9)',
  folderGroupSubtitle: 'ગદ્ય MCQ • રિક્ત સ્થાન પૂર્તિ • વાક્ય પૂર્ણ કરો (65 પ્રશ્નો)',
};

const FOLDER_PADYA = {
  folderGroupId: 'hin_folder_padya',
  folderGroupTitle: 'વિભાગ B : પદ્ય વિભાગ (પ્રશ્ન 15 થી 23)',
  folderGroupSubtitle: 'પદ્ય MCQ • રિક્ત સ્થાન પૂર્તિ • વાક્ય પૂર્ણ કરો (61 પ્રશ્નો)',
};

function resolveCorrectIndex(options: string[], rawAnswer: string): number {
  const cleaned = rawAnswer.replace(/^\([A-Da-d]\)\s*/, '').trim();
  const exactIdx = options.findIndex((o) => o.trim() === cleaned);
  if (exactIdx >= 0) return exactIdx;

  const letterMatch = rawAnswer.match(/^\(([A-Da-d])\)/);
  if (letterMatch) {
    const idx = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
    if (idx >= 0 && idx < options.length) return idx;
  }

  const containsIdx = options.findIndex(
    (o) => cleaned.includes(o.trim()) || o.trim().includes(cleaned)
  );
  return containsIdx >= 0 ? containsIdx : 0;
}

function buildSourceTag(item: PaperQuestionItem): string {
  if (item.yearTag && item.chapterName) {
    return `${item.yearTag} • ${item.chapterName}`;
  }
  return item.yearTag || item.chapterName || 'बोर्ड + पाठ्यपुस्तक (Most IMP)';
}

function convertPoolToQuizQuestions(
  items: PaperQuestionItem[],
  prefix: string,
  questionMode?: 'mcq' | 'fill_blank'
): QuizQuestion[] {
  return items.map((item, idx) => {
    const opts = item.options && item.options.length >= 2 ? [...item.options] : ['—', '—'];
    const answerText = item.answer ?? '';
    const correctIndex = resolveCorrectIndex(opts, answerText);
    const correctOption = opts[correctIndex] ?? answerText;
    const contextNote = item.chapterName ? ` (${item.chapterName})` : '';

    return {
      id: `${prefix}_${String(idx + 1).padStart(2, '0')}`,
      questionText: `${idx + 1}) ${item.text}`,
      options: opts,
      correctIndex,
      explanation: `सही उत्तर : ${correctOption}${contextNote}`,
      sourceLabel: buildSourceTag(item),
      ...(questionMode ? { questionMode } : {}),
    };
  });
}

export const hindiChapters: QuizChapter[] = [
  // =========================================================================
  // વિભાગ A : ગદ્ય વિભાગ (પ્રશ્ન 1 થી 9 — 65 પ્રશ્નો)
  // =========================================================================
  {
    id: 'hin_ch_01_03',
    subjectId: 'hindi',
    chapterNumber: 'प्रश्न 1, 2, 3',
    title: 'गद्य : सही विकल्प चुनिए (MCQ)',
    subtitle: 'विभाग A • गद्य पाठ आधारित बहुविकल्पीय प्रश्न',
    questionTypeLabel: 'सही विकल्प चुनिए (1 अंक)',
    isFreeUnlocked: false,
    ...FOLDER_GADYA,
    questions: convertPoolToQuizQuestions(HINDI_VIBHAG_A_POOLS.hin_1_3, 'hin_q01', 'mcq'),
  },
  {
    id: 'hin_ch_04_06',
    subjectId: 'hindi',
    chapterNumber: 'प्रश्न 4, 5, 6',
    title: 'गद्य : रिक्त स्थानों की पूर्ति',
    subtitle: 'विभाग A • सही विकल्प चुनकर रिक्त स्थान भरिए',
    questionTypeLabel: 'रिक्त स्थान पूर्ति (1 अंक)',
    isFreeUnlocked: false,
    ...FOLDER_GADYA,
    questions: convertPoolToQuizQuestions(HINDI_VIBHAG_A_POOLS.hin_4_6, 'hin_q04', 'fill_blank'),
  },
  {
    id: 'hin_ch_07_09',
    subjectId: 'hindi',
    chapterNumber: 'प्रश्न 7, 8, 9',
    title: 'गद्य : वाक्य पूर्ण कीजिए',
    subtitle: 'विभाग A • सही विकल्प चुनकर गद्य वाक्य पूर्ण कीजिए',
    questionTypeLabel: 'वाक्य पूर्ति MCQ (1 अंक)',
    isFreeUnlocked: false,
    ...FOLDER_GADYA,
    questions: convertPoolToQuizQuestions(HINDI_VIBHAG_A_POOLS.hin_7_9, 'hin_q07', 'mcq'),
  },

  // =========================================================================
  // વિભાગ B : પદ્ય વિભાગ (પ્રશ્ન 15 થી 23 — 61 પ્રશ્નો)
  // =========================================================================
  {
    id: 'hin_ch_15_17',
    subjectId: 'hindi',
    chapterNumber: 'प्रश्न 15, 16, 17',
    title: 'पद्य : सही विकल्प चुनिए (MCQ)',
    subtitle: 'विभाग B • काव्य पाठ आधारित बहुविकल्पीय प्रश्न',
    questionTypeLabel: 'सही विकल्प चुनिए (1 अंक)',
    isFreeUnlocked: false,
    ...FOLDER_PADYA,
    questions: convertPoolToQuizQuestions(HINDI_VIBHAG_B_POOLS.hin_15_17, 'hin_q15', 'mcq'),
  },
  {
    id: 'hin_ch_18_20',
    subjectId: 'hindi',
    chapterNumber: 'प्रश्न 18, 19, 20',
    title: 'पद्य : रिक्त स्थानों की पूर्ति',
    subtitle: 'विभाग B • सही विकल्प चुनकर पद्य रिक्त स्थान भरिए',
    questionTypeLabel: 'रिक्त स्थान पूर्ति (1 अंक)',
    isFreeUnlocked: false,
    ...FOLDER_PADYA,
    questions: convertPoolToQuizQuestions(HINDI_VIBHAG_B_POOLS.hin_18_20, 'hin_q18', 'fill_blank'),
  },
  {
    id: 'hin_ch_21_23',
    subjectId: 'hindi',
    chapterNumber: 'प्रश्न 21, 22, 23',
    title: 'पद्य : वाक्य पूर्ण कीजिए',
    subtitle: 'विभाग B • सही विकल्प चुनकर पद्य वाक्य पूर्ण कीजिए',
    questionTypeLabel: 'वाक्य पूर्ति MCQ (1 अंक)',
    isFreeUnlocked: false,
    ...FOLDER_PADYA,
    questions: convertPoolToQuizQuestions(HINDI_VIBHAG_B_POOLS.hin_21_23, 'hin_q21', 'mcq'),
  },

  // =========================================================================
  // વિભાગ C : સંપૂર્ણ વ્યાકરણ (પ્રશ્ન 29 થી 45 — 269 પ્રશ્નો)
  // =========================================================================
  ...hindiQuizVyakaranPart1,
  ...hindiQuizVyakaranPart2,
];
