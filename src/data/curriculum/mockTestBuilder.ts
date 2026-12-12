import {
  buildGroupedJodkuQuestion,
  buildInteractiveChapterQuestions,
  buildInteractiveMatchingSpec,
  normalizeQuestionForInteractivePlay,
} from '../../utils/interactiveQuestionParser';
import type { QuizChapter, QuizQuestion, QuizSubject } from '../../types/models';

export const BOARD_MOCK_QUESTION_COUNT = 24;

/**
 * Extracts all 1..24 board question slot numbers represented by a chapter's `chapterNumber`.
 * Handles single labels like "પ્રશ્ન 1" and merged ranges like "પ્રશ્ન 21/22" or "પ્રશ્ન 23-24".
 */
export function parseChapterSlotNumbers(chapterNumber: string): number[] {
  const matches = chapterNumber.match(/\d+/g);
  if (!matches || matches.length === 0) return [];
  const nums = matches.map((m) => Number(m)).filter((n) => Number.isInteger(n) && n >= 1 && n <= 24);
  if (nums.length === 2 && /[/-]/.test(chapterNumber)) {
    const start = Math.min(nums[0], nums[1]);
    const end = Math.max(nums[0], nums[1]);
    const range: number[] = [];
    for (let s = start; s <= end; s++) {
      range.push(s);
    }
    return range;
  }
  return Array.from(new Set(nums));
}

const LEADING_QUESTION_NUMBER_REGEX = /^\s*\d+\)\s*/;

export function normalizeMockQuestionText(rawText: string, slotNumber: number): string {
  const trimmed = rawText.trim();
  if (LEADING_QUESTION_NUMBER_REGEX.test(trimmed)) {
    return trimmed.replace(LEADING_QUESTION_NUMBER_REGEX, `${slotNumber}) `);
  }
  return `${slotNumber}) ${trimmed}`;
}

/**
 * Builds an ordered 1..24 Board Exam Mock Test for a subject folder.
 * Every slot i in 1..24 picks 1 random question from that slot's chapter,
 * keeps questions strictly in 1 -> 24 sequential order, and avoids duplicates
 * in merged multi-slot chapters (e.g. પ્રશ્ન 21/22, પ્રશ્ન 23/24).
 */
export function buildBoardExamMockTestChapter(
  subject: QuizSubject,
  rng: () => number = Math.random
): QuizChapter {
  if (subject.id === 'tst_paper_1' || subject.id === 'tst_paper_2') {
    const blueprintSlots: Array<{ chapterId: string; count: number }> =
      subject.id === 'tst_paper_1'
        ? [
            { chapterId: 'tst_ch_tst1_guj_gadyansh', count: 6 },
            { chapterId: 'tst_ch_tst1_guj_kavyansh', count: 4 },
            { chapterId: 'tst_ch_tst1_guj_vyakaran', count: 14 },
            { chapterId: 'tst_ch_tst1_guj_sahitya', count: 6 },
            { chapterId: 'tst_ch_tst1_eng_passage', count: 4 },
            { chapterId: 'tst_ch_tst1_eng_poem', count: 4 },
            { chapterId: 'tst_ch_tst1_eng_data', count: 2 },
            { chapterId: 'tst_ch_tst1_eng_grammar', count: 20 },
            { chapterId: 'tst_ch_tst1_ss_history', count: 10 },
            { chapterId: 'tst_ch_tst1_ss_civics', count: 8 },
            { chapterId: 'tst_ch_tst1_ss_geography', count: 12 },
            { chapterId: 'tst_ch_tst1_gk', count: 10 },
          ]
        : [
            { chapterId: 'tst_ch_tst2_math_num_poly', count: 7 },
            { chapterId: 'tst_ch_tst2_math_coord_eq_euclid', count: 9 },
            { chapterId: 'tst_ch_tst2_math_lines_tri_quad', count: 14 },
            { chapterId: 'tst_ch_tst2_math_circle_heron_prob', count: 10 },
            { chapterId: 'tst_ch_tst2_sci_chemistry', count: 16 },
            { chapterId: 'tst_ch_tst2_sci_biology', count: 12 },
            { chapterId: 'tst_ch_tst2_sci_physics', count: 12 },
            { chapterId: 'tst_ch_tst2_mat_series', count: 5 },
            { chapterId: 'tst_ch_tst2_mat_data', count: 5 },
            { chapterId: 'tst_ch_tst2_mat_logic', count: 10 },
          ];

    const chapterById = new Map(subject.chapters.map((c) => [c.id, c]));
    const mockQuestions: QuizQuestion[] = [];
    let qCounter = 1;

    const getGroupLabel = (chapterId: string): string => {
      if (chapterId.includes('gadyansh')) return 'ગદ્યાંશ';
      if (chapterId.includes('kavyansh')) return 'કાવ્યાંશ';
      if (chapterId.includes('eng_passage')) return 'Passage';
      if (chapterId.includes('eng_poem')) return 'Poem';
      if (chapterId.includes('data')) return 'ડેટા સેટ';
      return 'સેટ';
    };

    for (const slot of blueprintSlots) {
      const ch = chapterById.get(slot.chapterId);
      if (!ch || ch.questions.length === 0) continue;

      const hasGroupedQuestions = ch.questions.some((q) => Boolean(q.groupId));
      if (hasGroupedQuestions) {
        // Group consecutive sub-questions by groupId (e.g., 3 ગદ્યાંશ × 2 Qs = 6, 1 MAT Data Set × 5 Qs = 5)
        const groupOrder: string[] = [];
        const groupMap = new Map<string, QuizQuestion[]>();
        for (const q of ch.questions) {
          const gid = q.groupId ?? q.id;
          let bucket = groupMap.get(gid);
          if (!bucket) {
            bucket = [];
            groupMap.set(gid, bucket);
            groupOrder.push(gid);
          }
          bucket.push(q);
        }

        // Fisher-Yates shuffle groups
        const shuffledIds = [...groupOrder];
        for (let i = shuffledIds.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          const tmp = shuffledIds[i];
          shuffledIds[i] = shuffledIds[j];
          shuffledIds[j] = tmp;
        }

        const usedStoryKeys = new Set<string>();
        const groupLabel = getGroupLabel(slot.chapterId);
        let pickedForSlot = 0;
        let groupSeq = 0;

        // First pass: prefer distinct stories (avoid picking both 01a and 01b variants of the same passage)
        const orderedCandidates: string[] = [];
        const fallbackCandidates: string[] = [];
        for (const gid of shuffledIds) {
          const storyKey = gid.replace(/[a-z]$/i, '');
          if (!usedStoryKeys.has(storyKey)) {
            usedStoryKeys.add(storyKey);
            orderedCandidates.push(gid);
          } else {
            fallbackCandidates.push(gid);
          }
        }
        const finalGroupOrder = [...orderedCandidates, ...fallbackCandidates];

        for (const gid of finalGroupOrder) {
          if (pickedForSlot >= slot.count) break;
          const grpQuestions = groupMap.get(gid) ?? [];
          if (grpQuestions.length === 0) continue;
          groupSeq++;
          const takeCount = Math.min(grpQuestions.length, slot.count - pickedForSlot);
          for (let subIdx = 0; subIdx < takeCount; subIdx++) {
            const picked = grpQuestions[subIdx];
            mockQuestions.push({
              ...picked,
              id: `mock_${subject.id}_${qCounter}_${picked.id}`,
              options: [...picked.options],
              sourceLabel: `પ્રશ્ન ${qCounter} • ${ch.title} (${groupLabel} ${groupSeq} — પ્રશ્ન ${subIdx + 1}/${takeCount})`,
            });
            qCounter++;
            pickedForSlot++;
          }
        }
        continue;
      }

      const usedLocal = new Set<string>();
      for (let i = 0; i < slot.count; i++) {
        const unused = ch.questions.filter((q) => !usedLocal.has(q.id));
        const pool = unused.length > 0 ? unused : ch.questions;
        const pickedIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
        const picked = pool[pickedIdx];
        usedLocal.add(picked.id);
        mockQuestions.push({
          ...picked,
          id: `mock_${subject.id}_${qCounter}_${picked.id}`,
          options: [...picked.options],
          sourceLabel: `પ્રશ્ન ${qCounter} • ${ch.title}`,
        });
        qCounter++;
      }
    }

    return {
      id: `mock_test_${subject.id}`,
      subjectId: subject.id,
      chapterNumber: '100 MCQ • 100 ગુણ',
      title: `${subject.title} મોક ટેસ્ટ`,
      subtitle: `${subject.title} • SEB બ્લુપ્રિન્ટ મુજબ 100 નવા રેન્ડમ MCQ`,
      questions: mockQuestions,
      questionTypeLabel: `મોક ટેસ્ટ (${mockQuestions.length} MCQ)`,
      isFreeUnlocked: false,
      isMockTest: true,
    };
  }

  if (subject.id === 'gujarati') {
    const eligibleChapters = subject.chapters.filter((c) => !c.isMockTest && c.questions.length > 0);
    const totalCount = eligibleChapters.length;
    const mockQuestions: QuizQuestion[] = eligibleChapters.map((chapter, idx) => {
      const pickedIdx = Math.min(
        chapter.questions.length - 1,
        Math.floor(rng() * chapter.questions.length)
      );
      const picked = chapter.questions[pickedIdx];
      const normalized = normalizeQuestionForInteractivePlay(
        {
          ...picked,
          id: `mock_gujarati_ch_${idx + 1}_${picked.id}`,
          options: [...picked.options],
          questionText:
            chapter.questionTypeLabel.includes('જોડકા')
              ? picked.questionText
              : normalizeMockQuestionText(picked.questionText, idx + 1),
          sourceLabel: `${chapter.chapterNumber} • ${chapter.title}`,
        },
        chapter,
        rng
      );
      return normalized;
    });

    const totalMarks = mockQuestions.reduce((acc, q) => acc + (q.marksWeight ?? 1), 0);

    return {
      id: `mock_test_${subject.id}`,
      subjectId: subject.id,
      chapterNumber: 'વિભાગ A, B અને C (વ્યાકરણ)',
      title: 'બોર્ડ પરીક્ષા મોક ટેસ્ટ',
      subtitle: `${subject.title} • દરેક વખતે વિભાગ A, B અને વ્યાકરણના ${totalCount} પ્રશ્ન વિભાગમાંથી નવા રેન્ડમ પ્રશ્નો`,
      questions: mockQuestions,
      questionTypeLabel: `બોર્ડ મોક ટેસ્ટ (${totalMarks} ગુણ)`,
      isFreeUnlocked: false,
      isMockTest: true,
    };
  }

  if (subject.id === 'hindi') {
    const hindiBlueprint: Array<{
      chapterId: string;
      slotNumbers: number[];
      marksWeight?: number;
    }> = [
      { chapterId: 'hin_ch_01_03', slotNumbers: [1, 2, 3] },
      { chapterId: 'hin_ch_04_06', slotNumbers: [4, 5, 6] },
      { chapterId: 'hin_ch_07_09', slotNumbers: [7, 8, 9] },
      { chapterId: 'hin_ch_15_17', slotNumbers: [15, 16, 17] },
      { chapterId: 'hin_ch_18_20', slotNumbers: [18, 19, 20] },
      { chapterId: 'hin_ch_21_23', slotNumbers: [21, 22, 23] },
      { chapterId: 'hin_ch_29', slotNumbers: [29] },
      { chapterId: 'hin_ch_30', slotNumbers: [30] },
      { chapterId: 'hin_ch_31', slotNumbers: [31] },
      { chapterId: 'hin_ch_32', slotNumbers: [32] },
      { chapterId: 'hin_ch_33', slotNumbers: [33], marksWeight: 2 },
      { chapterId: 'hin_ch_34_35', slotNumbers: [34, 35] },
      { chapterId: 'hin_ch_36_37', slotNumbers: [36, 37] },
      { chapterId: 'hin_ch_38_39', slotNumbers: [38, 39] },
      { chapterId: 'hin_ch_40_41', slotNumbers: [40, 41] },
      { chapterId: 'hin_ch_42_43', slotNumbers: [42, 43] },
      { chapterId: 'hin_ch_44_45', slotNumbers: [44, 45] },
    ];

    const chapterById = new Map(subject.chapters.map((c) => [c.id, c]));
    const mockQuestions: QuizQuestion[] = [];

    for (const slot of hindiBlueprint) {
      const chapter = chapterById.get(slot.chapterId);
      if (!chapter || chapter.questions.length === 0) continue;
      const usedLocal = new Set<string>();

      for (const slotNum of slot.slotNumbers) {
        const unused = chapter.questions.filter((q) => !usedLocal.has(q.id));
        const pool = unused.length > 0 ? unused : chapter.questions;
        const pickedIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
        const picked = pool[pickedIdx];
        usedLocal.add(picked.id);

        mockQuestions.push(
          normalizeQuestionForInteractivePlay(
            {
              ...picked,
              id: `mock_hindi_q${slotNum}_${picked.id}`,
              options: [...picked.options],
              questionText: normalizeMockQuestionText(picked.questionText, slotNum),
              sourceLabel: `प्रश्न क्र. ${slotNum} • ${chapter.title}`,
              ...(slot.marksWeight ? { marksWeight: slot.marksWeight } : {}),
            },
            chapter,
            rng
          )
        );
      }
    }

    const totalMarks = mockQuestions.reduce((acc, q) => acc + (q.marksWeight ?? 1), 0);

    return {
      id: `mock_test_${subject.id}`,
      subjectId: subject.id,
      chapterNumber: 'विभाग A, B व C • बोर्ड ब्लूप्रिंट',
      title: 'બોર્ડ પરીક્ષા મોક ટેસ્ટ (હિન્દી)',
      subtitle: `${subject.title} • દર વખતે ગદ્ય (પ્ર.1–9), પદ્ય (પ્ર.15–23) અને વ્યાકરણ (પ્ર.29–45)ના નવા રેન્ડમ પ્રશ્નો`,
      questions: mockQuestions,
      questionTypeLabel: `બોર્ડ મોક ટેસ્ટ (${mockQuestions.length} પ્રશ્નો • ${totalMarks} ગુણ)`,
      isFreeUnlocked: false,
      isMockTest: true,
    };
  }

  if (subject.id === 'sanskrit') {
    const sanskritBlueprint: Array<{ chapterId: string; count: number; slotLabels: string[] }> = [
      { chapterId: 'skt_ch_03_05', count: 3, slotLabels: ['પ્રશ્ન 3', 'પ્રશ્ન 4', 'પ્રશ્ન 5'] },
      { chapterId: 'skt_ch_14_16', count: 3, slotLabels: ['પ્રશ્ન 14', 'પ્રશ્ન 15', 'પ્રશ્ન 16'] },
      { chapterId: 'skt_ch_26_28', count: 1, slotLabels: ['પ્રશ્ન 26–28'] },
      { chapterId: 'skt_ch_38', count: 1, slotLabels: ['પ્રશ્ન 38'] },
      { chapterId: 'skt_ch_39', count: 1, slotLabels: ['પ્રશ્ન 39'] },
      { chapterId: 'skt_ch_40', count: 1, slotLabels: ['પ્રશ્ન 40'] },
      { chapterId: 'skt_ch_41', count: 1, slotLabels: ['પ્રશ્ન 41'] },
      { chapterId: 'skt_ch_42', count: 1, slotLabels: ['પ્રશ્ન 42'] },
      { chapterId: 'skt_ch_43', count: 1, slotLabels: ['પ્રશ્ન 43'] },
      { chapterId: 'skt_ch_44', count: 1, slotLabels: ['પ્રશ્ન 44'] },
      { chapterId: 'skt_ch_45_46', count: 2, slotLabels: ['પ્રશ્ન 45', 'પ્રશ્ન 46'] },
      { chapterId: 'skt_ch_47', count: 1, slotLabels: ['પ્રશ્ન 47'] },
      { chapterId: 'skt_ch_48', count: 1, slotLabels: ['પ્રશ્ન 48'] },
      { chapterId: 'skt_ch_49', count: 1, slotLabels: ['પ્રશ્ન 49'] },
      { chapterId: 'skt_ch_50', count: 1, slotLabels: ['પ્રશ્ન 50'] },
      { chapterId: 'skt_ch_51', count: 1, slotLabels: ['પ્રશ્ન 51'] },
      { chapterId: 'skt_ch_52_53', count: 2, slotLabels: ['પ્રશ્ન 52', 'પ્રશ્ન 53'] },
      { chapterId: 'skt_ch_54', count: 1, slotLabels: ['પ્રશ્ન 54'] },
      { chapterId: 'skt_ch_56_58', count: 1, slotLabels: ['પ્રશ્ન 56–58'] },
      { chapterId: 'skt_ch_59', count: 2, slotLabels: ['પ્રશ્ન 59 (1)', 'પ્રશ્ન 59 (2)'] },
    ];

    const chapterById = new Map(subject.chapters.map((c) => [c.id, c]));
    const mockQuestions: QuizQuestion[] = [];

    for (const slot of sanskritBlueprint) {
      const ch = chapterById.get(slot.chapterId);
      if (!ch || ch.questions.length === 0) continue;
      const usedLocal = new Set<string>();
      for (let i = 0; i < slot.count; i++) {
        const unused = ch.questions.filter((q) => !usedLocal.has(q.id));
        const pool = unused.length > 0 ? unused : ch.questions;
        const pickedIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
        const picked = pool[pickedIdx];
        usedLocal.add(picked.id);

        const label = slot.slotLabels[i] ?? ch.chapterNumber;
        mockQuestions.push(
          normalizeQuestionForInteractivePlay(
            {
              ...picked,
              id: `mock_sanskrit_${slot.chapterId}_${i}_${picked.id}`,
              options: [...picked.options],
              sourceLabel: `${label} • ${ch.title}`,
            },
            ch,
            rng
          )
        );
      }
    }

    const totalMarks = mockQuestions.reduce((acc, q) => acc + (q.marksWeight ?? 1), 0);

    return {
      id: `mock_test_${subject.id}`,
      subjectId: subject.id,
      chapterNumber: 'વિભાગ A થી E • બોર્ડ બ્લુપ્રિન્ટ',
      title: 'બોર્ડ પરીક્ષા મોક ટેસ્ટ (સંસ્કૃત)',
      subtitle: `${subject.title} • દર વખતે ગદ્ય-પદ્ય MCQ, જોડકાં, વ્યાકરણ, કથાનકક્રમ અને ગદ્યશુદ્ધિના નવા રેન્ડમ પ્રશ્નો`,
      questions: mockQuestions,
      questionTypeLabel: `બોર્ડ મોક ટેસ્ટ (${totalMarks} ગુણ)`,
      isFreeUnlocked: false,
      isMockTest: true,
    };
  }

  if (subject.id === 'english') {
    const englishBlueprint: Array<{ chapterId: string; count: number; slotLabels: string[] }> = [
      { chapterId: 'eng_q12_15', count: 4, slotLabels: ['Q.12', 'Q.13', 'Q.14', 'Q.15'] },
      { chapterId: 'eng_q33_35', count: 1, slotLabels: ['Q.33–35'] },
      { chapterId: 'eng_q36_38', count: 3, slotLabels: ['Q.36', 'Q.37', 'Q.38'] },
      { chapterId: 'eng_q39_41', count: 3, slotLabels: ['Q.39', 'Q.40', 'Q.41'] },
      { chapterId: 'eng_q42', count: 1, slotLabels: ['Q.42'] },
      { chapterId: 'eng_q43_45', count: 3, slotLabels: ['Q.43', 'Q.44', 'Q.45'] },
      { chapterId: 'eng_q46', count: 1, slotLabels: ['Q.46'] },
      { chapterId: 'eng_q47_49', count: 3, slotLabels: ['Q.47', 'Q.48', 'Q.49'] },
      { chapterId: 'eng_q50', count: 1, slotLabels: ['Q.50'] },
      { chapterId: 'eng_q53_55', count: 3, slotLabels: ['Q.53', 'Q.54', 'Q.55'] },
    ];

    const chapterById = new Map(subject.chapters.map((c) => [c.id, c]));
    const mockQuestions: QuizQuestion[] = [];

    for (const slot of englishBlueprint) {
      const ch = chapterById.get(slot.chapterId);
      if (!ch || ch.questions.length === 0) continue;
      const usedLocal = new Set<string>();
      for (let i = 0; i < slot.count; i++) {
        const unused = ch.questions.filter((q) => !usedLocal.has(q.id));
        const pool = unused.length > 0 ? unused : ch.questions;
        const pickedIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
        const picked = pool[pickedIdx];
        usedLocal.add(picked.id);

        const label = slot.slotLabels[i] ?? ch.chapterNumber;
        mockQuestions.push(
          normalizeQuestionForInteractivePlay(
            {
              ...picked,
              id: `mock_english_${slot.chapterId}_${i}_${picked.id}`,
              options: [...picked.options],
              wordBank: picked.wordBank ? [...picked.wordBank] : undefined,
              blanks: picked.blanks
                ? picked.blanks.map((b) => ({ ...b, options: [...b.options] }))
                : undefined,
              dialogueLines: picked.dialogueLines
                ? picked.dialogueLines.map((d) => ({ ...d }))
                : undefined,
              sourceLabel: `${label} • ${ch.title}`,
            },
            ch,
            rng
          )
        );
      }
    }

    return {
      id: `mock_test_${subject.id}`,
      subjectId: subject.id,
      chapterNumber: 'Section A, C & D • Q.12 to Q.55',
      title: 'બોર્ડ પરીક્ષા મોક ટેસ્ટ (English SL)',
      subtitle: `${subject.title} • દરેક વખતે Q.12 થી Q.55 ક્રમમાં નવા રેન્ડમ પ્રશ્નો (True/False, Match, MCQ & Tap/Drag)`,
      questions: mockQuestions,
      questionTypeLabel: `બોર્ડ મોક ટેસ્ટ (${mockQuestions.length} પ્રશ્નો)`,
      isFreeUnlocked: false,
      isMockTest: true,
    };
  }

  // Standard 24-Mark Board Blueprint for Maths, Science, and Social Science
  const slotMap = new Map<number, Array<{ chapter: QuizChapter; question: QuizQuestion }>>();
  for (let slot = 1; slot <= BOARD_MOCK_QUESTION_COUNT; slot++) {
    slotMap.set(slot, []);
  }

  for (const chapter of subject.chapters) {
    if (chapter.isMockTest) continue;
    const slots = parseChapterSlotNumbers(chapter.chapterNumber);
    for (const slot of slots) {
      const bucket = slotMap.get(slot);
      if (!bucket) continue;
      for (const question of chapter.questions) {
        bucket.push({ chapter, question });
      }
    }
  }

  const usedQuestionIds = new Set<string>();
  const mockQuestions: QuizQuestion[] = [];

  const pickSingleSlot = (slot: number) => {
    const allCandidates = slotMap.get(slot) ?? [];
    if (allCandidates.length === 0) return;

    const unusedCandidates = allCandidates.filter((item) => !usedQuestionIds.has(item.question.id));
    const pool = unusedCandidates.length > 0 ? unusedCandidates : allCandidates;
    const pickedIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
    const picked = pool[pickedIdx];
    usedQuestionIds.add(picked.question.id);

    mockQuestions.push(
      normalizeQuestionForInteractivePlay(
        {
          ...picked.question,
          id: `mock_${subject.id}_slot_${slot}_${picked.question.id}`,
          options: [...picked.question.options],
          questionText: normalizeMockQuestionText(picked.question.questionText, slot),
          sourceLabel: `પ્રશ્ન ${slot}/${BOARD_MOCK_QUESTION_COUNT} • ${picked.chapter.title}`,
        },
        picked.chapter,
        rng
      )
    );
  };

  if (subject.id === 'social_science') {
    // Social Science Q.1–5: ONE 5-pair Board Jodku (5 marks)
    const jodkaChapters = subject.chapters.filter((c) => /^social_q0[1-5]$/.test(c.id));
    const allGroupedJodka = jodkaChapters.flatMap((ch) =>
      buildInteractiveChapterQuestions(ch, rng)
    );
    const fivePairJodka = allGroupedJodka.filter(
      (q) => q.matchingSpec && q.matchingSpec.colA.length === 5
    );
    const jodkaPool = fivePairJodka.length > 0 ? fivePairJodka : allGroupedJodka;

    if (jodkaPool.length > 0) {
      const pickedJodku = jodkaPool[Math.min(jodkaPool.length - 1, Math.floor(rng() * jodkaPool.length))];
      const pairCount = pickedJodku.matchingSpec?.colA.length ?? 5;
      const spec = buildInteractiveMatchingSpec(
        pickedJodku,
        rng,
        Array.from({ length: pairCount }, (_, idx) => `${idx + 1}.`)
      );
      if (spec) {
        mockQuestions.push({
          ...pickedJodku,
          id: `mock_ss_jodku_1_5_${pickedJodku.id}`,
          questionMode: 'matching',
          matchingSpec: {
            ...spec,
            header: `પ્રશ્ન 1 થી ${pairCount}) નીચેના વિભાગ A ને વિભાગ B સાથે યોગ્ય રીતે જોડો:`,
          },
          marksWeight: pairCount,
          sourceLabel: `પ્રશ્ન 1 થી ${pairCount} • જોડકા (${pairCount} ગુણ)`,
        });
      }
      // If picked jodku had < 5 pairs, top up remaining slots to hit 24 marks
      for (let extraSlot = pairCount + 1; extraSlot <= 5; extraSlot++) {
        pickSingleSlot(extraSlot);
      }
    } else {
      for (let s = 1; s <= 5; s++) pickSingleSlot(s);
    }

    // Q.6–24 in order (True/False, Fill-Blanks, MCQs, One-Sentence)
    for (let slot = 6; slot <= BOARD_MOCK_QUESTION_COUNT; slot++) {
      pickSingleSlot(slot);
    }
  } else {
    // Maths & Science: Q.1–20 individual slots + TWO 2-pair Interactive Jodka (Q.21-22 & Q.23-24)
    for (let slot = 1; slot <= 20; slot++) {
      pickSingleSlot(slot);
    }

    const addTwoPairJodkuSlot = (
      slotRange: [number, number],
      preferredChapterPredicate: (c: QuizChapter) => boolean,
      colBTitle: string
    ) => {
      const [s1, s2] = slotRange;
      const jodkuChapter = subject.chapters.find(preferredChapterPredicate);
      if (!jodkuChapter || jodkuChapter.questions.length === 0) {
        pickSingleSlot(s1);
        pickSingleSlot(s2);
        return;
      }

      if (subject.id === 'science') {
        // Science Q.21/22 & Q.23/24 already contain ready-made 2-pair Jodka
        const pool = jodkuChapter.questions;
        const picked = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
        const spec = buildInteractiveMatchingSpec(picked, rng, [`${s1}.`, `${s2}.`]);
        if (spec) {
          mockQuestions.push({
            ...picked,
            id: `mock_science_q${s1}_${s2}_${picked.id}`,
            questionMode: 'matching',
            matchingSpec: {
              ...spec,
              header: `પ્રશ્ન ${s1} અને ${s2}) નીચેના વિભાગ A ને વિભાગ B સાથે યોગ્ય રીતે જોડો:`,
            },
            marksWeight: 2,
            sourceLabel: `પ્રશ્ન ${s1}–${s2} • ${jodkuChapter.title} (2 ગુણ)`,
          });
          return;
        }
      }

      if (subject.id === 'maths') {
        // Maths Q.21/22 & Q.23/24: dynamically pair 2 distinct formulas + 1 distractor = 1 Board Jodku!
        const pool = [...jodkuChapter.questions];
        const firstIdx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
        const first = pool[firstIdx];
        const firstAns = (first.options[first.correctIndex] ?? '').trim().toLowerCase();
        const secondCandidates = pool.filter(
          (q) =>
            q.id !== first.id &&
            (q.options[q.correctIndex] ?? '').trim().toLowerCase() !== firstAns
        );
        const second =
          secondCandidates.length > 0
            ? secondCandidates[Math.floor(rng() * secondCandidates.length)]
            : pool[(firstIdx + 1) % pool.length];

        if (first && second && first.id !== second.id) {
          const allCorrect = pool.map((q) => (q.options[q.correctIndex] ?? '').trim()).filter(Boolean);
          mockQuestions.push(
            buildGroupedJodkuQuestion({
              id: `mock_maths_q${s1}_${s2}_${first.id}_${second.id}`,
              header: `પ્રશ્ન ${s1} અને ${s2}) નીચેના વિભાગ A ને વિભાગ B સાથે યોગ્ય રીતે જોડો:`,
              colATitle: 'વિભાગ A',
              colBTitle,
              items: [first, second],
              distractorPool: allCorrect,
              leftLabels: [`${s1}.`, `${s2}.`],
              sourceLabel: `પ્રશ્ન ${s1}–${s2} • ${jodkuChapter.title} (2 ગુણ)`,
              marksWeight: 2,
              rng,
            })
          );
          return;
        }
      }

      pickSingleSlot(s1);
      pickSingleSlot(s2);
    };

    addTwoPairJodkuSlot(
      [21, 22],
      (c) => parseChapterSlotNumbers(c.chapterNumber).includes(21) && parseChapterSlotNumbers(c.chapterNumber).includes(22),
      'વિભાગ B (સૂત્ર)'
    );
    addTwoPairJodkuSlot(
      [23, 24],
      (c) => parseChapterSlotNumbers(c.chapterNumber).includes(23) && parseChapterSlotNumbers(c.chapterNumber).includes(24),
      'વિભાગ B (સૂત્ર)'
    );
  }

  return {
    id: `mock_test_${subject.id}`,
    subjectId: subject.id,
    chapterNumber: 'પ્રશ્ન 1 થી 24',
    title: 'બોર્ડ પરીક્ષા મોક ટેસ્ટ',
    subtitle: `${subject.title} • દર વખતે બોર્ડ પેપર મુજબ પ્રશ્ન 1 થી 24 (MCQ, ખાલી જગ્યા, ખરા-ખોટા, જોડકા)`,
    questions: mockQuestions,
    questionTypeLabel: 'બોર્ડ મોક ટેસ્ટ (24 ગુણ)',
    isFreeUnlocked: false,
    isMockTest: true,
  };
}
