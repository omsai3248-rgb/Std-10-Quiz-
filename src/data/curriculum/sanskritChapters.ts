import type { InteractiveMatchingSpec, QuizChapter, QuizQuestion } from '../../types/models';
import type { PaperQuestionItem } from '../paperBank/types';
import { SANSKRIT_VIBHAG_A_POOLS } from '../paperBank/sanskritPaperBankA';
import { SANSKRIT_VIBHAG_B_POOLS } from '../paperBank/sanskritPaperBankB';
import { SANSKRIT_VIBHAG_C_POOLS } from '../paperBank/sanskritPaperBankC';
import { SANSKRIT_VIBHAG_D1_POOLS } from '../paperBank/sanskritPaperBankD1';
import { SANSKRIT_VIBHAG_D2_POOLS } from '../paperBank/sanskritPaperBankD2';
import { SANSKRIT_VIBHAG_E_POOLS } from '../paperBank/sanskritPaperBankE';

const FOLDER_TEXTBOOK = {
  folderGroupId: 'skt_folder_textbook',
  folderGroupTitle: 'વિભાગ A, B, C : પાઠ્યપુસ્તક પ્રશ્નો',
  folderGroupSubtitle: 'ગદ્ય MCQ • પદ્ય MCQ • નાટ્ય વાક્ય-વક્તા જોડકાં',
};

const FOLDER_VYAKARAN = {
  folderGroupId: 'skt_folder_vyakaran',
  folderGroupTitle: 'વિભાગ D : સંપૂર્ણ સંસ્કૃત વ્યાકરણ',
  folderGroupSubtitle: 'પ્રશ્ન 38 થી 53 • સમાનાર્થી, વિરુદ્ધાર્થી, કાળ, વિભક્તિ, કૃદંત, સંધિ, સમાસ',
};

const FOLDER_SANYUKT = {
  folderGroupId: 'skt_folder_sanyukt',
  folderGroupTitle: 'વિભાગ E : સંયુક્ત વિભાગ',
  folderGroupSubtitle: 'પ્રશ્ન 54, 56–58, 59 • કથાનકક્રમ, કર્તા-કૃતિ જોડકાં અને ગદ્યશુદ્ધિ',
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

function buildSourceTag(item: PaperQuestionItem, fallbackLabel: string): string {
  if (item.yearTag && item.chapterName) {
    return `${item.yearTag} • ${item.chapterName}`;
  }
  return item.yearTag || item.chapterName || fallbackLabel;
}

function convertMcqPool(
  items: PaperQuestionItem[],
  prefix: string,
  options?: {
    promptPrefix?: string;
    questionMode?: 'mcq' | 'fill_blank';
    explanationPrefix?: string;
  }
): QuizQuestion[] {
  return items.map((item, idx) => {
    const opts = item.options && item.options.length >= 2 ? [...item.options] : ['—', '—'];
    const answerText = item.answer ?? '';
    const correctIndex = resolveCorrectIndex(opts, answerText);
    const correctOption = opts[correctIndex] ?? answerText;
    const rawText = options?.promptPrefix ? `${options.promptPrefix}\n${item.text}` : item.text;
    const expLead = options?.explanationPrefix ?? 'સાચો ઉત્તર';
    const contextNote = item.chapterName ? ` (${item.chapterName})` : '';

    return {
      id: `${prefix}_${String(idx + 1).padStart(2, '0')}`,
      questionText: `${idx + 1}) ${rawText}`,
      options: opts,
      correctIndex,
      explanation: `${expLead} : ${correctOption}${contextNote}`,
      sourceLabel: buildSourceTag(item, 'બોર્ડ + પાઠ્યપુસ્તક'),
      ...(options?.questionMode ? { questionMode: options.questionMode } : {}),
    };
  });
}

function convertMatchingPool(
  items: PaperQuestionItem[],
  prefix: string,
  headerPrefix: string,
  labels: string[],
  explanationHeader: string
): QuizQuestion[] {
  return items.map((item, idx) => {
    const table = item.matchingTable;
    const answerText = item.answer ?? '';
    if (!table) {
      return {
        id: `${prefix}_${String(idx + 1).padStart(2, '0')}`,
        questionText: item.text,
        options: ['A', 'B', 'C', 'D'],
        correctIndex: 0,
        explanation: answerText,
      };
    }

    // Special 1-to-1 disambiguation for March 2023 drama set (skt_26_28_05) where two rows shared चन्दनदासः
    const leftItems = [...table.leftItems];
    const rightItems = table.rightItems.map((r) => ({ ...r }));
    let answerLines = answerText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (item.id === 'skt_26_28_05') {
      leftItems[2] = 'अहो स्वजनवात्सल्यम्!';
      answerLines = [
        '(26) भोः भोः प्रकृतिं गतः। — दुर्योधनः',
        '(27) केनापि अनभिज्ञेन आर्यस्य एतत् निवेदितम्। — चन्दनदासः',
        '(28) अहो स्वजनवात्सल्यम्! — घटोत्कचः',
      ];
    }

    const colA = leftItems.map((text, i) => ({
      id: `a_${i}`,
      label: labels[i] ?? `${i + 1}.`,
      text,
    }));
    const colB = rightItems.map((r, i) => ({
      id: `b_${i}`,
      label: r.label,
      text: r.text,
    }));

    const correctMapping = leftItems.map((_, rowIdx) => {
      const ansLine = answerLines[rowIdx] ?? '';
      const targetText = ansLine.split('—').pop()?.trim() ?? '';
      const foundIdx = colB.findIndex((b) => b.text.trim() === targetText);
      if (foundIdx >= 0) return foundIdx;
      const partialIdx = colB.findIndex(
        (b) => targetText.includes(b.text.trim()) || b.text.trim().includes(targetText)
      );
      return partialIdx >= 0 ? partialIdx : rowIdx % colB.length;
    });

    const spec: InteractiveMatchingSpec = {
      header: `${headerPrefix} (સેટ ${idx + 1})`,
      colATitle: table.leftHeader,
      colBTitle: table.rightHeader,
      colA,
      colB,
      correctMapping,
    };

    const summaryAnswer = colA
      .map((a, i) => `${a.label} ${a.text} → ${colB[correctMapping[i]]?.text ?? ''}`)
      .join(' | ');

    return {
      id: `${prefix}_${String(idx + 1).padStart(2, '0')}`,
      questionText: `${headerPrefix} (સેટ ${idx + 1})`,
      options: [
        summaryAnswer,
        'વિભાગ અ અને બ નાં યોગ્ય જોડકાં જોડો.',
        'યોગ્ય જોડ પસંદ કરો.',
        'ઉપર પૈકી કોઈ નહીં',
      ],
      correctIndex: 0,
      explanation: `${explanationHeader} :\n${answerLines.join('\n')}`,
      sourceLabel: buildSourceTag(item, 'નાટ્ય / સાહિત્ય જોડકાં'),
      questionMode: 'matching',
      matchingSpec: spec,
      marksWeight: colA.length,
    };
  });
}

// કથાનકક્રમ (પ્રશ્ન 54) — 7 બોર્ડ પ્રશ્નોને 4-વિકલ્પ MCQ સ્વરૂપે રૂપાંતરિત કરો
const KATHANAK_ORDER_OPTIONS: Record<string, { options: string[]; correctIndex: number }> = {
  skt_54_01: {
    options: [
      '(D) → (C) → (A) → (B)',
      '(C) → (D) → (A) → (B)',
      '(A) → (B) → (C) → (D)',
      '(D) → (A) → (C) → (B)',
    ],
    correctIndex: 0,
  },
  skt_54_02: {
    options: [
      '(A) → (B) → (C) → (D)',
      '(B) → (C) → (A) → (D)',
      '(B) → (A) → (C) → (D)',
      '(C) → (B) → (A) → (D)',
    ],
    correctIndex: 1,
  },
  skt_54_03: {
    options: [
      '(A) → (C) → (D) → (B)',
      '(D) → (A) → (C) → (B)',
      '(A) → (D) → (C) → (B)',
      '(A) → (B) → (C) → (D)',
    ],
    correctIndex: 2,
  },
  skt_54_04: {
    options: [
      '(C) → (A) → (D) → (B)',
      '(A) → (C) → (D) → (B)',
      '(C) → (D) → (A) → (B)',
      '(D) → (C) → (A) → (B)',
    ],
    correctIndex: 0,
  },
  skt_54_05: {
    options: [
      '(A) → (C) → (D) → (B)',
      '(C) → (D) → (A) → (B)',
      '(C) → (A) → (D) → (B)',
      '(C) → (A) → (B) → (D)',
    ],
    correctIndex: 2,
  },
  skt_54_06: {
    options: [
      '(B) → (D) → (C) → (A)',
      '(B) → (C) → (D) → (A)',
      '(C) → (B) → (D) → (A)',
      '(A) → (B) → (C) → (D)',
    ],
    correctIndex: 1,
  },
  skt_54_07: {
    options: [
      '(A) → (C) → (B) → (D)',
      '(C) → (B) → (A) → (D)',
      '(C) → (A) → (D) → (B)',
      '(C) → (A) → (B) → (D)',
    ],
    correctIndex: 3,
  },
};

function buildKathanakQuestions(): QuizQuestion[] {
  return SANSKRIT_VIBHAG_E_POOLS.skt_54.map((item, idx) => {
    const cfg = KATHANAK_ORDER_OPTIONS[item.id] ?? {
      options: [
        '(A) → (B) → (C) → (D)',
        '(B) → (A) → (C) → (D)',
        '(C) → (A) → (B) → (D)',
        '(D) → (C) → (B) → (A)',
      ],
      correctIndex: 0,
    };
    const sentencesBlock = (item.subItems ?? []).join('\n');
    return {
      id: `skt_q54_${String(idx + 1).padStart(2, '0')}`,
      questionText: `${idx + 1}) કથાનકક્રમાનુસાર સાચો ક્રમ પસંદ કરો :\n${sentencesBlock}`,
      options: cfg.options,
      correctIndex: cfg.correctIndex,
      explanation: item.answer ?? '',
      sourceLabel: buildSourceTag(item, 'કથાનકક્રમ'),
    };
  });
}

// ગદ્યશુદ્ધિ (પ્રશ્ન 59) — 5 બોર્ડ ગદ્યખંડના તમામ 19 રેખાંકિત અશુદ્ધ પદોની શુદ્ધિ પ્રેક્ટિસ
interface ShuddhiItem {
  sentence: string;
  options: [string, string, string];
  correctIndex: number;
  rule: string;
  source: string;
}

const GADYA_SHUDDHI_ITEMS: ShuddhiItem[] = [
  // Passage 1 — Sample Paper
  {
    sentence: 'एकदा सिद्धराजः [[u]]विचारपथं[[/u]] आरूढः।',
    options: ['विचारपथम्', 'विचारपथं', 'विचारपथन्'],
    correctIndex: 0,
    rule: 'પાછળ સ્વર (आ) આવતો હોવાથી અનુસ્વારને બદલે હલન્ત ‘म्’ લખાય : विचारपथम्.',
    source: 'નમૂનાનું પ્રશ્નપત્ર',
  },
  {
    sentence: 'सः अचिन्तयत्, ‘मालवविजयेन अहं धनस्य [[u]]स्वामित्वम्[[/u]] प्राप्तवान्।’',
    options: ['स्वामित्वं', 'स्वामित्वम्', 'स्वामित्वन्'],
    correctIndex: 0,
    rule: 'પાછળ વ્યંજન (प्) આવતો હોવાથી હલન્ત ‘म्’ ને બદલે અનુસ્વાર (ं) લખાય : स्वामित्वं.',
    source: 'નમૂનાનું પ્રશ્નપત્ર',
  },
  {
    sentence: 'तस्य [[u]]ग्रंथागारः[[/u]] अपि मया प्राप्तः।',
    options: ['ग्रन्थागारः', 'ग्रंथागारः', 'ग्रण्थागारः'],
    correctIndex: 0,
    rule: '‘थ’ (ત-વર્ગ) પહેલાં પંચમાક્ષર ‘न्’ લખાય : ग्रन्थागारः.',
    source: 'નમૂનાનું પ્રશ્નપત્ર',
  },
  {
    sentence: 'ग्रन्थागारः अपि मया प्राप्तः [[u]]परंतु[[/u]] भोजस्य यादृशी कीर्तिर्वर्तते...',
    options: ['परन्तु', 'परंतु', 'परण्तु'],
    correctIndex: 0,
    rule: '‘त’ (ત-વર્ગ) પહેલાં પંચમાક્ષર ‘न्’ લખાય : परन्तु.',
    source: 'નમૂનાનું પ્રશ્નપત્ર',
  },
  // Passage 2 — March 2025, 2026
  {
    sentence: 'अस्य [[u]]सिद्धांतस्य[[/u]] उपदेशः आचार्येण पतञ्जलिना कृतः।',
    options: ['सिद्धान्तस्य', 'सिद्धांतस्य', 'सिद्धाण्तस्य'],
    correctIndex: 0,
    rule: '‘त’ (ત-વર્ગ) પહેલાં અનુનાસિક ‘न्’ લખાય : सिद्धान्तस्य.',
    source: 'માર્ચ 2025, 2026',
  },
  {
    sentence: 'अस्य सिद्धान्तस्य उपदेशः द्वाविंशतिशतवर्षेभ्यः [[u]]पूर्वं[[/u]] आचार्येण कृतः।',
    options: ['पूर्वम्', 'पूर्वं', 'पूर्वन्'],
    correctIndex: 0,
    rule: 'પાછળ સ્વર (आ) આવતો હોવાથી ‘म्’ હલન્ત લખાય : पूर्वम्.',
    source: 'માર્ચ 2025, 2026',
  },
  {
    sentence: 'आचार्येण [[u]]पतंजलिना[[/u]] स्वकीये व्याकरणमहाभाष्ये कृतः।',
    options: ['पतञ्जलिना', 'पतंजलिना', 'पतन्जलिना'],
    correctIndex: 0,
    rule: '‘ज’ (ચ-વર્ગ) પહેલાં ચ-વર્ગનો પંચમાક્ષર ‘ञ्’ લખાય : पतञ्जलिना.',
    source: 'માર્ચ 2025, 2026',
  },
  {
    sentence: 'तत्र ते [[u]]कथयंति[[/u]]।',
    options: ['कथयन्ति', 'कथयंति', 'कथयन्तिः'],
    correctIndex: 0,
    rule: '‘त’ પહેલાં પંચમાક્ષર ‘न्’ લખાય : कथयन्ति.',
    source: 'માર્ચ 2025, 2026',
  },
  // Passage 3 — March 2024
  {
    sentence: 'एते पदार्थाः [[u]]परस्परम्[[/u]] भिन्नाः सन्तीति प्रतीयन्ते।',
    options: ['परस्परं', 'परस्परम्', 'परस्परन्'],
    correctIndex: 0,
    rule: 'પાછળ વ્યંજન (भ्) આવતો હોવાથી અનુસ્વાર લખાય : परस्परं.',
    source: 'માર્ચ 2024',
  },
  {
    sentence: '[[u]]परंतु[[/u]] प्रत्यक्षतः परस्परं भिन्नेषु पदार्थेषु अपि आन्तर्यं भवति।',
    options: ['परन्तु', 'परंतु', 'परण्तु'],
    correctIndex: 0,
    rule: '‘त’ પહેલાં પંચમાક્ષર ‘न्’ લખાય : परन्तु.',
    source: 'માર્ચ 2024',
  },
  {
    sentence: 'भिन्नेषु पदार्थेषु अपि [[u]]किंचिदेकं[[/u]] स्वाभाविकम् आन्तर्यमपि भवति।',
    options: ['किञ्चिदेकं', 'किंचिदेकं', 'किन्चिदेकं'],
    correctIndex: 0,
    rule: '‘च’ (ચ-વર્ગ) પહેલાં પંચમાક્ષર ‘ञ्’ લખાય : किञ्चिदेकं.',
    source: 'માર્ચ 2024',
  },
  {
    sentence: 'भिन्नेषु पदार्थेषु अपि किञ्चिदेकं [[u]]स्वाभाविकं[[/u]] आन्तर्यमपि भवति।',
    options: ['स्वाभाविकम्', 'स्वाभाविकं', 'स्वाभाविकन्'],
    correctIndex: 0,
    rule: 'પાછળ સ્વર (आ) આવતો હોવાથી હલન્ત ‘म्’ લખાય : स्वाभाविकम्.',
    source: 'માર્ચ 2024',
  },
  // Passage 4 — March 2023
  {
    sentence: 'सर्वं वस्तुजातं प्रदूषितं विषमयं च [[u]]संजातम्[[/u]]।',
    options: ['सञ्जातम्', 'संजातम्', 'सन्जातम्'],
    correctIndex: 0,
    rule: '‘ज’ (ચ-વર્ગ) પહેલાં પંચમાક્ષર ‘ञ्’ લખાય : सञ्जातम्.',
    source: 'માર્ચ 2023',
  },
  {
    sentence: 'अस्य सरोवरस्य [[u]]जलं[[/u]] अपि एतस्मादेव कारणात् सगरमस्ति।',
    options: ['जलम्', 'जलं', 'जलन्'],
    correctIndex: 0,
    rule: 'પાછળ સ્વર (अ) આવતો હોવાથી હલન્ત ‘म्’ લખાય : जलम्.',
    source: 'માર્ચ 2023',
  },
  {
    sentence: '[[u]]अत्रत्यम्[[/u]] जलं पीत्वा पीत्वा मदीया एषा स्थितिः सञ्जाता।',
    options: ['अत्रत्यं', 'अत्रत्यम्', 'अत्रत्यन्'],
    correctIndex: 0,
    rule: 'પાછળ વ્યંજન (ज्) આવતો હોવાથી અનુસ્વાર લખાય : अत्रत्यं.',
    source: 'માર્ચ 2023',
  },
  // Passage 5 — March 2022
  {
    sentence: '[[u]]एवं[[/u]] अत्र महाभाष्यकाराः मानवीयं व्यावहारिकं सिद्धान्तम् उपदिशन्ति।',
    options: ['एवम्', 'एवं', 'एवन्'],
    correctIndex: 0,
    rule: 'પાછળ સ્વર (अ) આવતો હોવાથી હલન્ત ‘म्’ લખાય : एवम्.',
    source: 'માર્ચ 2022',
  },
  {
    sentence: 'एवम् अत्र महाभाष्यकाराः [[u]]मानवीयम्[[/u]] व्यावहारिकं सिद्धान्तम् उपदिशन्ति।',
    options: ['मानवीयं', 'मानवीयम्', 'मानवीयन्'],
    correctIndex: 0,
    rule: 'પાછળ વ્યંજન (व्) આવતો હોવાથી અનુસ્વાર લખાય : मानवीयं.',
    source: 'માર્ચ 2022',
  },
  {
    sentence: 'एवम् अत्र महाभाष्यकाराः मानवीयं व्यावहारिकं [[u]]सिद्धांतम्[[/u]] उपदिशन्ति।',
    options: ['सिद्धान्तम्', 'सिद्धांतम्', 'सिद्धाण्तम्'],
    correctIndex: 0,
    rule: '‘त’ પહેલાં પંચમાક્ષર ‘न्’ અને પાછળ સ્વર (उ) હોવાથી હલન્ત ‘म्’ : सिद्धान्तम्.',
    source: 'માર્ચ 2022',
  },
  {
    sentence: 'एवम् अत्र महाभाष्यकाराः मानवीयं व्यावहारिकं सिद्धान्तम् [[u]]उपदिशंति[[/u]]।',
    options: ['उपदिशन्ति', 'उपदिशंति', 'उपदिशन्तिः'],
    correctIndex: 0,
    rule: '‘त’ (ત-વર્ગ) પહેલાં પંચમાક્ષર ‘न्’ લખાય : उपदिशन्ति.',
    source: 'માર્ચ 2022',
  },
];

function buildGadyaShuddhiQuestions(): QuizQuestion[] {
  return GADYA_SHUDDHI_ITEMS.map((item, idx) => {
    // Rotate correct option index deterministically so answer isn't always option A
    const shift = idx % 3;
    const rotated = [
      item.options[(3 - shift) % 3],
      item.options[(4 - shift) % 3],
      item.options[(5 - shift) % 3],
    ];
    const correctIndex = (item.correctIndex + shift) % 3;

    return {
      id: `skt_q59_${String(idx + 1).padStart(2, '0')}`,
      questionText: `${idx + 1}) રેખાંકિત અશુદ્ધ પદનું શુદ્ધ રૂપ પસંદ કરો :\n${item.sentence}`,
      options: rotated,
      correctIndex,
      explanation: item.rule,
      sourceLabel: `${item.source} • ગદ્યશુદ્ધિ`,
    };
  });
}

export const sanskritChapters: QuizChapter[] = [
  // ── Folder 1: વિભાગ A, B, C : પાઠ્યપુસ્તક પ્રશ્નો ────────────────────────────
  {
    id: 'skt_ch_03_05',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 3–5',
    title: 'ગદ્ય વિભાગ : સંસ્કૃત પ્રશ્નોના ઉત્તર',
    subtitle: 'વિભાગ A • પાઠ્યપુસ્તકના ગદ્ય પાઠો આધારિત બોર્ડ + IMP MCQ',
    questionTypeLabel: 'સંસ્કૃત MCQ',
    isFreeUnlocked: false,
    ...FOLDER_TEXTBOOK,
    questions: convertMcqPool(SANSKRIT_VIBHAG_A_POOLS.skt_3_5, 'skt_q03_05', {
      explanationPrefix: 'ગદ્ય પાઠ આધારિત સાચો ઉત્તર',
    }),
  },
  {
    id: 'skt_ch_14_16',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 14–16',
    title: 'પદ્ય વિભાગ : સંસ્કૃત પ્રશ્નોના ઉત્તર',
    subtitle: 'વિભાગ B • પાઠ્યપુસ્તકના પદ્ય પાઠો આધારિત બોર્ડ + IMP MCQ',
    questionTypeLabel: 'સંસ્કૃત MCQ',
    isFreeUnlocked: false,
    ...FOLDER_TEXTBOOK,
    questions: convertMcqPool(SANSKRIT_VIBHAG_B_POOLS.skt_14_16, 'skt_q14_16', {
      explanationPrefix: 'પદ્ય પાઠ આધારિત સાચો ઉત્તર',
    }),
  },
  {
    id: 'skt_ch_26_28',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 26–28',
    title: 'નાટ્ય વિભાગ : વાક્ય-વક્તા જોડકાં',
    subtitle: 'વિભાગ C • ‘અધોદત્તં વાક્યં કઃ વદતિ?’ (ઇન્ટરેક્ટિવ જોડકાં)',
    questionTypeLabel: 'જોડકાં જોડો',
    isFreeUnlocked: false,
    ...FOLDER_TEXTBOOK,
    questions: convertMatchingPool(
      SANSKRIT_VIBHAG_C_POOLS.skt_26_28,
      'skt_q26_28',
      'અધોદત્તં વાક્યં કઃ વદતિ? (વાક્ય અને વક્તાનાં યોગ્ય જોડકાં જોડો)',
      ['(26)', '(27)', '(28)'],
      'સાચાં વાક્ય-વક્તા જોડકાં'
    ),
  },

  // ── Folder 2: વિભાગ D : સંપૂર્ણ સંસ્કૃત વ્યાકરણ ─────────────────────────────
  {
    id: 'skt_ch_38',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 38',
    title: 'સમાનાર્થી શબ્દો (समानार्थकं शब्दम्)',
    subtitle: 'વિભાગ D • બોર્ડ + પાઠ્યપુસ્તક Most IMP સમાનાર્થી શબ્દો',
    questionTypeLabel: 'વ્યાકરણ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D1_POOLS.skt_38, 'skt_q38', {
      explanationPrefix: 'સાચો સમાનાર્થી શબ્દ',
    }),
  },
  {
    id: 'skt_ch_39',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 39',
    title: 'વિરુદ્ધાર્થી શબ્દો (विरुद्धार्थकं शब्दम्)',
    subtitle: 'વિભાગ D • બોર્ડ + પાઠ્યપુસ્તક Most IMP વિરુદ્ધાર્થી શબ્દો',
    questionTypeLabel: 'વ્યાકરણ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D1_POOLS.skt_39, 'skt_q39', {
      explanationPrefix: 'સાચો વિરુદ્ધાર્થી શબ્દ',
    }),
  },
  {
    id: 'skt_ch_40',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 40',
    title: 'વર્તમાનકાળ ક્રિયાપદ રૂપો (लट् लकारः)',
    subtitle: 'વિભાગ D • પરસ્મૈપદ અને આત્મનેપદ વર્તમાનકાળ રૂપો',
    questionTypeLabel: 'ક્રિયાપદ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D1_POOLS.skt_40, 'skt_q40', {
      explanationPrefix: 'વર્તમાનકાળનું સાચું ક્રિયાપદ રૂપ',
    }),
  },
  {
    id: 'skt_ch_41',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 41',
    title: 'સામાન્ય ભવિષ્યકાળ ક્રિયાપદ રૂપો (लृट् लकारः)',
    subtitle: 'વિભાગ D • સામાન્ય ભવિષ્યકાળ પરસ્મૈપદ / આત્મનેપદ રૂપો',
    questionTypeLabel: 'ક્રિયાપદ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D1_POOLS.skt_41, 'skt_q41', {
      explanationPrefix: 'સામાન્ય ભવિષ્યકાળનું સાચું રૂપ',
    }),
  },
  {
    id: 'skt_ch_42',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 42',
    title: 'આજ્ઞાર્થ અન્યપુરુષ ક્રિયાપદ રૂપો (लोट् लकारः)',
    subtitle: 'વિભાગ D • આજ્ઞાર્થ અન્યપુરુષ એકવચન, દ્વિવચન, બહુવચન',
    questionTypeLabel: 'ક્રિયાપદ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D1_POOLS.skt_42, 'skt_q42', {
      explanationPrefix: 'આજ્ઞાર્થનું સાચું ક્રિયાપદ રૂપ',
    }),
  },
  {
    id: 'skt_ch_43',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 43',
    title: 'વિધ્યર્થ અન્યપુરુષ ક્રિયાપદ રૂપો (विधिलिङ् लकारः)',
    subtitle: 'વિભાગ D • વિધ્યર્થ અન્યપુરુષ પરસ્મૈપદ / આત્મનેપદ રૂપો',
    questionTypeLabel: 'ક્રિયાપદ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D1_POOLS.skt_43, 'skt_q43', {
      explanationPrefix: 'વિધ્યર્થનું સાચું ક્રિયાપદ રૂપ',
    }),
  },
  {
    id: 'skt_ch_44',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 44',
    title: '‘સ્મ’ પ્રયોગયુક્ત શુદ્ધ વાક્ય',
    subtitle: 'વિભાગ D • ભૂતકાળના વાક્યમાં વર્તમાનકાળ + ‘સ્મ’ નો પ્રયોગ',
    questionTypeLabel: 'વાક્ય પ્રયોગ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D1_POOLS.skt_44, 'skt_q44', {
      explanationPrefix: '‘સ્મ’ પ્રયોગયુક્ત સાચું વાક્ય',
    }),
  },
  {
    id: 'skt_ch_45_46',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 45–46',
    title: 'નામરૂપ પરિચય (વિભક્તિ અને વચન)',
    subtitle: 'વિભાગ D • પુંલ્લિંગ, નપુંસકલિંગ અને સ્ત્રીલિંગ નામરૂપો',
    questionTypeLabel: 'નામરૂપ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(
      [...SANSKRIT_VIBHAG_D2_POOLS.skt_45, ...SANSKRIT_VIBHAG_D2_POOLS.skt_46],
      'skt_q45_46',
      { explanationPrefix: 'સાચું વિભક્તિ-વચન નામરૂપ' }
    ),
  },
  {
    id: 'skt_ch_47',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 47',
    title: 'ઉપપદવિભક્તિ ખાલી જગ્યા',
    subtitle: 'વિભાગ D • नमः, सह, विना, परितः, स्वस्ति વગેરે ઉપપદવિભક્તિ',
    questionTypeLabel: 'ખાલી જગ્યા',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D2_POOLS.skt_47, 'skt_q47', {
      questionMode: 'fill_blank',
      explanationPrefix: 'ઉપપદવિભક્તિ મુજબ સાચું પદ',
    }),
  },
  {
    id: 'skt_ch_48',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 48',
    title: 'સંખ્યાપદ ખાલી જગ્યા',
    subtitle: 'વિભાગ D • વિશેષ્યના લિંગ-વચન મુજબ યોગ્ય સંખ્યાપદ',
    questionTypeLabel: 'ખાલી જગ્યા',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D2_POOLS.skt_48, 'skt_q48', {
      questionMode: 'fill_blank',
      explanationPrefix: 'લિંગ-વચન મુજબ સાચું સંખ્યાપદ',
    }),
  },
  {
    id: 'skt_ch_49',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 49',
    title: 'રેખાંકિત પદનો કૃદંત પ્રકાર',
    subtitle: 'વિભાગ D • હેત્વર્થ, સંબંધક, વિધ્યર્થ, કર્તરિ અને કર્મણિ ભૂતકૃદંત',
    questionTypeLabel: 'કૃદંત ઓળખો',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D2_POOLS.skt_49, 'skt_q49', {
      promptPrefix: 'રેખાંકિત પદનો સાચો કૃદંત પ્રકાર પસંદ કરો :',
      explanationPrefix: 'સાચો કૃદંત પ્રકાર',
    }),
  },
  {
    id: 'skt_ch_50',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 50',
    title: 'સંધિવિચ્છેદ કરો (सन्धिविच्छेदः)',
    subtitle: 'વિભાગ D • સ્વર, વ્યંજન અને વિસર્ગ સંધિવિચ્છેદ',
    questionTypeLabel: 'સંધિવિચ્છેદ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D2_POOLS.skt_50, 'skt_q50', {
      promptPrefix: 'નીચેના પદનો સાચો સંધિવિચ્છેદ પસંદ કરો :',
      explanationPrefix: 'સાચો સંધિવિચ્છેદ',
    }),
  },
  {
    id: 'skt_ch_51',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 51',
    title: 'સંધિયુક્ત પદ બનાવો (सन्धियुक्तं पदम्)',
    subtitle: 'વિભાગ D • સંધિ જોડીને સાચું સંધિયુક્ત પદ પસંદ કરો',
    questionTypeLabel: 'સંધિયુક્ત પદ',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D2_POOLS.skt_51, 'skt_q51', {
      promptPrefix: 'નીચેના પદોનું સાચું સંધિયુક્ત પદ પસંદ કરો :',
      explanationPrefix: 'સાચું સંધિયુક્ત પદ',
    }),
  },
  {
    id: 'skt_ch_52_53',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 52–53',
    title: 'સમાસ પ્રકાર ઓળખો (समासप्रकारः)',
    subtitle: 'વિભાગ D • તત્પુરુષ, દ્વન્દ્વ, બહુવ્રીહિ, કર્મધારય, અવ્યયીભાવ',
    questionTypeLabel: 'સમાસ ઓળખો',
    isFreeUnlocked: false,
    ...FOLDER_VYAKARAN,
    questions: convertMcqPool(SANSKRIT_VIBHAG_D2_POOLS.skt_52_53, 'skt_q52_53', {
      promptPrefix: 'નીચેના સામાસિક પદનો સાચો સમાસ પ્રકાર પસંદ કરો :',
      explanationPrefix: 'સાચો સમાસ પ્રકાર',
    }),
  },

  // ── Folder 3: વિભાગ E : સંયુક્ત વિભાગ ────────────────────────────────────────
  {
    id: 'skt_ch_54',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 54',
    title: 'કથાનકક્રમ (વાક્યો યોગ્ય ક્રમમાં ગોઠવો)',
    subtitle: 'વિભાગ E • પાઠ્યપુસ્તકની કથા મુજબ ચાર વાક્યોનો સાચો ક્રમ',
    questionTypeLabel: 'કથાનકક્રમ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_SANYUKT,
    questions: buildKathanakQuestions(),
  },
  {
    id: 'skt_ch_56_58',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 56–58',
    title: 'કર્તા-કૃતિ જોડકાં (कर्ता-कृति मेलनम्)',
    subtitle: 'વિભાગ E • સંસ્કૃત સાહિત્યના પ્રસિદ્ધ કવિઓ અને તેમની કૃતિઓ',
    questionTypeLabel: 'જોડકાં જોડો',
    isFreeUnlocked: false,
    ...FOLDER_SANYUKT,
    questions: convertMatchingPool(
      SANSKRIT_VIBHAG_E_POOLS.skt_56_58,
      'skt_q56_58',
      'કર્તા અને કૃતિનાં યોગ્ય જોડકાં જોડો (कर्ता-कृतीनां योग्यं मेलनम्)',
      ['(56)', '(57)', '(58)'],
      'સાચાં કર્તા-કૃતિ જોડકાં'
    ),
  },
  {
    id: 'skt_ch_59',
    subjectId: 'sanskrit',
    chapterNumber: 'પ્રશ્ન 59',
    title: 'ગદ્યશુદ્ધિ (રેખાંકિત પદ શુદ્ધ કરો)',
    subtitle: 'વિભાગ E • અનુસ્વાર, હલન્ત ‘म्’ અને પંચમાક્ષરની શુદ્ધ જોડણી',
    questionTypeLabel: 'ગદ્યશુદ્ધિ MCQ',
    isFreeUnlocked: false,
    ...FOLDER_SANYUKT,
    questions: buildGadyaShuddhiQuestions(),
  },
];
