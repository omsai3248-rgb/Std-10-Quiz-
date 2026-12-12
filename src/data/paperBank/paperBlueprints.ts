import type { PaperBlueprint, PaperSectionId, PaperSlotSpec, PaperSubjectId } from './types';

function makeSequentialSlots(
  nums: number[],
  section: PaperSectionId,
  format: PaperSlotSpec['format'],
  marks: number,
  poolResolver: (n: number) => string,
  subGroupHeading?: string,
  labelPrefix = 'પ્રશ્ન'
): PaperSlotSpec[] {
  return nums.map((n, idx) => ({
    slotKey: `q${n}`,
    questionNumbers: [n],
    label: `${labelPrefix} ${n}`,
    section,
    subGroupHeading: idx === 0 ? subGroupHeading : undefined,
    poolId: poolResolver(n),
    format,
    marks,
  }));
}

// ============================================================================
// 1. ગણિત (બેઝિક) (18) — Verbatim GSEB Blueprint from Sample Paper
// ============================================================================
export const MATHS_BLUEPRINT: PaperBlueprint = {
  subjectId: 'maths',
  subjectCode: '18',
  subjectNameGu: 'ગણિત (બેઝિક)',
  subjectShortGu: 'ગણિત (બેઝિક)',
  standardLabel: 'ધોરણ - 10',
  totalMarks: 80,
  defaultTime: '3 કલાક',
  generalInstructions: [
    '(1) આ પ્રશ્નપત્રમાં કુલ 54 પ્રશ્નો વિભાગ A, B, C અને D માં વહેંચાયેલા છે.',
    '(2) પ્રશ્નોમાં જનરલ વિકલ્પો આપેલા છે. પરંતુ આકૃતિ/આલેખ આધારિત પ્રશ્નોમાં દૃષ્ટિહીન વિદ્યાર્થીઓ માટે આંતરિક વિકલ્પ તરીકે આપેલા પ્રશ્નને ધ્યાનમાં લેવા.',
    '(3) વિભાગની સૂચના સામે જમણી બાજુના અંક તેના ગુણ દર્શાવે છે.',
    '(4) જરૂર જણાય ત્યાં આકૃતિ દોરવી.',
    '(5) નવો વિભાગ નવા પાનાથી લખવાનું શરૂ કરવો. પ્રશ્નોના જવાબ ક્રમમાં લખો.',
    '(6) કેલ્ક્યુલેટર, સ્માર્ટ વોચ કે ડિજિટલ વોચનો ઉપયોગ કરવો નહિ.',
    '(7) સ્પષ્ટ વંચાય તેવું હસ્તલેખન કરવું.',
  ],
  sections: [
    {
      id: 'A',
      title: 'વિભાગ - A',
      marksBadge: '[24]',
      instruction: 'સૂચના મુજબ જવાબ આપો : (પ્રશ્નક્રમાંક 1 થી 24) (દરેક સાચા ઉત્તરનો 1 ગુણ)',
      marksPerQuestion: 1,
      slots: [
        ...makeSequentialSlots(
          [1, 2, 3, 4, 5, 6],
          'A',
          'mcq',
          1,
          (n) => `m_${n}`,
          'નીચે આપેલા બહુવિકલ્પ જવાબવાળા પ્રશ્નો માટે સાચા વિકલ્પનો ક્રમ અને જવાબ લખો. (પ્રશ્નક્રમાંક 1 થી 6) (દરેકનો 1 ગુણ)'
        ),
        ...makeSequentialSlots(
          [7, 8, 9, 10, 11, 12],
          'A',
          'fill_blank',
          1,
          (n) => `m_${n}`,
          'નીચે આપેલા વિધાનો સાચા બને તેમ કૌંસમાં આપેલ વિકલ્પમાંથી સાચો વિકલ્પ પસંદ કરી જવાબ આપો. (પ્રશ્નક્રમાંક : 7 થી 12) (દરેકનો 1 ગુણ)'
        ),
        ...makeSequentialSlots(
          [13, 14, 15, 16],
          'A',
          'true_false',
          1,
          (n) => `m_${n}`,
          'નીચે આપેલા વિધાનો ખરાં છે કે ખોટાં તે જણાવો : (પ્રશ્નક્રમાંક : 13 થી 16) (દરેકનો 1 ગુણ)'
        ),
        ...makeSequentialSlots(
          [17, 18, 19, 20],
          'A',
          'one_word',
          1,
          (n) => `m_${n}`,
          'નીચેના પ્રશ્નોનાં એક વાક્યમાં, શબ્દમાં કે અંકમાં જવાબ આપો : (પ્રશ્નક્રમાંક 17 થી 20) (દરેકનો 1 ગુણ)'
        ),
        {
          slotKey: 'q21_22',
          questionNumbers: [21, 22],
          label: 'પ્રશ્ન 21 અને 22 (જોડકાં)',
          section: 'A',
          subGroupHeading:
            'નીચે આપેલા જોડકાં સાચા બને તે રીતે યોગ્ય જોડકાં જોડો. (પ્રશ્નક્રમાંક : 21 થી 24) (દરેકનો 1 ગુણ)',
          poolId: 'm_21_22',
          format: 'matching_table',
          marks: 2,
          topicHint: 'વર્તુળ સંબંધિત ક્ષેત્રફળ સૂત્રો',
        },
        {
          slotKey: 'q23_24',
          questionNumbers: [23, 24],
          label: 'પ્રશ્ન 23 અને 24 (જોડકાં)',
          section: 'A',
          poolId: 'm_23_24',
          format: 'matching_table',
          marks: 2,
          topicHint: 'પૃષ્ઠફળ અને ઘનફળ સૂત્રો',
        },
      ],
    },
    {
      id: 'B',
      title: 'વિભાગ - B',
      marksBadge: '[18]',
      instruction:
        'નીચે આપેલા 13 (તેર) પ્રશ્નોમાંથી કોઈપણ 9 (નવ) પ્રશ્નોના ગણતરી કરી જવાબ આપો. (પ્રશ્નક્રમાંક : 25 થી 37) (દરેકના 02 ગુણ)',
      marksPerQuestion: 2,
      slots: makeSequentialSlots(
        [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37],
        'B',
        'descriptive',
        2,
        (n) => (n === 35 || n === 36 ? 'm_35_36' : `m_${n}`)
      ),
    },
    {
      id: 'C',
      title: 'વિભાગ - C',
      marksBadge: '[18]',
      instruction:
        'નીચે આપેલા 9 (નવ) પ્રશ્નોમાંથી કોઈપણ 6 (છ) પ્રશ્નોના ગણતરી કરી જવાબ આપો. (પ્રશ્નક્રમાંક : 38 થી 46) (દરેકના 03 ગુણ)',
      marksPerQuestion: 3,
      slots: makeSequentialSlots(
        [38, 39, 40, 41, 42, 43, 44, 45, 46],
        'C',
        'descriptive',
        3,
        (n) => `m_${n}`
      ),
    },
    {
      id: 'D',
      title: 'વિભાગ - D',
      marksBadge: '[20]',
      instruction:
        'નીચે આપેલા 8 (આઠ) પ્રશ્નોમાંથી કોઈપણ 5 (પાંચ) પ્રશ્નોના માગ્યા મુજબ ગણતરી કરી જવાબ આપો. (પ્રશ્નક્રમાંક : 47 થી 54) (દરેકના 04 ગુણ)',
      marksPerQuestion: 4,
      slots: makeSequentialSlots(
        [47, 48, 49, 50, 51, 52, 53, 54],
        'D',
        'descriptive',
        4,
        (n) => {
          if (n === 51 || n === 52) return 'm_51_52';
          if (n === 53 || n === 54) return 'm_53_54';
          return `m_${n}`;
        }
      ),
    },
  ],
};

// ============================================================================
// 2. વિજ્ઞાન (11) — Verbatim GSEB Blueprint from Sample Paper
// ============================================================================
export const SCIENCE_BLUEPRINT: PaperBlueprint = {
  subjectId: 'science',
  subjectCode: '11',
  subjectNameGu: 'વિજ્ઞાન',
  subjectShortGu: 'વિજ્ઞાન',
  standardLabel: 'ધોરણ - 10',
  totalMarks: 80,
  defaultTime: '3 કલાક',
  generalInstructions: [
    '1. તમામ વિભાગ ફરજિયાત છે. સૂચનાની સામે બતાવવામાં આવેલી સંખ્યા વિભાગના કુલ ગુણ દર્શાવે છે.',
    '2. જરૂર જણાય ત્યાં સ્વચ્છ પ્રમાણસર અને નામનિર્દેશિત આકૃતિ દોરવી.',
    '3. પ્રશ્નોના જવાબ વિભાગ પ્રમાણે જ ક્રમસર લખવા.',
    '4. દૃષ્ટિહીન વિદ્યાર્થીઓ માટે પ્રશ્નમાં આંતરિક વિકલ્પ આપેલા છે તે ખાસ ધ્યાનમાં લેવું.',
  ],
  sections: [
    {
      id: 'A',
      title: 'વિભાગ - A (હેતુલક્ષી પ્રશ્નો)',
      marksBadge: '[24]',
      instruction: 'પ્રશ્ન ક્રમ 1 થી 24 ના જવાબ સૂચના મુજબ લખો. (દરેક પ્રશ્નનો 1 ગુણ)',
      marksPerQuestion: 1,
      slots: [
        ...makeSequentialSlots(
          [1, 2, 3, 4, 5, 6],
          'A',
          'mcq',
          1,
          (n) => `sci_${n}`,
          'નીચે આપેલાં વિધાનો માટે તેમની નીચે આપેલ વિકલ્પોમાંથી સાચો વિકલ્પ પસંદ કરો :'
        ),
        ...makeSequentialSlots(
          [7, 8, 9, 10, 11, 12],
          'A',
          'fill_blank',
          1,
          (n) => `sci_${n}`,
          'નીચે આપેલ વિધાનો સાચા બને તે રીતે ખાલી જગ્યા પૂરો :'
        ),
        ...makeSequentialSlots(
          [13, 14, 15, 16],
          'A',
          'true_false',
          1,
          (n) => `sci_${n}`,
          'નીચે આપેલા વિધાનો સાચાં છે કે ખોટાં તે લખો :'
        ),
        ...makeSequentialSlots(
          [17, 18, 19, 20],
          'A',
          'one_word',
          1,
          (n) => `sci_${n}`,
          'નીચે આપેલા પ્રશ્નોના માગ્યા મુજબ જવાબ આપો :'
        ),
        {
          slotKey: 'q21_22',
          questionNumbers: [21, 22],
          label: 'પ્રશ્ન 21 અને 22 (જોડકાં)',
          section: 'A',
          subGroupHeading: 'જોડકાં જોડો :',
          poolId: 'sci_21_22',
          format: 'matching_table',
          marks: 2,
          topicHint: 'નિયંત્રણ અને સંકલન',
        },
        {
          slotKey: 'q23_24',
          questionNumbers: [23, 24],
          label: 'પ્રશ્ન 23 અને 24 (જોડકાં)',
          section: 'A',
          poolId: 'sci_23_24',
          format: 'matching_table',
          marks: 2,
          topicHint: 'આપણું પર્યાવરણ',
        },
      ],
    },
    {
      id: 'B',
      title: 'વિભાગ - B',
      marksBadge: '[18]',
      instruction:
        'પ્રશ્ન ક્રમ 25 થી 37 પૈકી કોઈપણ 9 પ્રશ્નોના 40 થી 50 શબ્દોની મર્યાદામાં માગ્યા મુજબ ઉત્તર લખો. (દરેક પ્રશ્નના 2 ગુણ)',
      marksPerQuestion: 2,
      slots: makeSequentialSlots(
        [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37],
        'B',
        'descriptive',
        2,
        (n) => {
          if (n === 27 || n === 36) return 'sci_27_36';
          if (n === 28 || n === 29) return 'sci_28_29';
          if (n === 31 || n === 32) return 'sci_31_32';
          if (n === 33 || n === 37) return 'sci_33_37';
          if (n === 34 || n === 35) return 'sci_34_35';
          return `sci_${n}`;
        }
      ),
    },
    {
      id: 'C',
      title: 'વિભાગ - C',
      marksBadge: '[18]',
      instruction:
        'પ્રશ્ન ક્રમ 38 થી 46 પૈકી કોઈપણ 6 પ્રશ્નોના 60 થી 80 શબ્દોની મર્યાદામાં માગ્યા મુજબ ઉત્તર લખો. (દરેક પ્રશ્નના 3 ગુણ)',
      marksPerQuestion: 3,
      slots: makeSequentialSlots(
        [38, 39, 40, 41, 42, 43, 44, 45, 46],
        'C',
        'descriptive',
        3,
        (n) => {
          if (n === 39 || n === 40) return 'sci_39_40';
          if (n === 42 || n === 43) return 'sci_42_43';
          if (n === 44 || n === 45) return 'sci_44_45';
          return `sci_${n}`;
        }
      ),
    },
    {
      id: 'D',
      title: 'વિભાગ - D',
      marksBadge: '[20]',
      instruction:
        'પ્રશ્ન ક્રમ 47 થી 54 પૈકી કોઈપણ 5 પ્રશ્નોના 90 થી 120 શબ્દોની મર્યાદામાં માગ્યા મુજબ ઉત્તર લખો. (દરેક પ્રશ્નના 4 ગુણ)',
      marksPerQuestion: 4,
      slots: makeSequentialSlots(
        [47, 48, 49, 50, 51, 52, 53, 54],
        'D',
        'descriptive',
        4,
        (n) => {
          if (n === 47 || n === 48) return 'sci_47_48';
          if (n === 50 || n === 51) return 'sci_50_51';
          return `sci_${n}`;
        }
      ),
    },
  ],
};

// ============================================================================
// 3. સામાજિક વિજ્ઞાન (10) — Verbatim GSEB Blueprint from Sample Paper
// ============================================================================
export const SOCIAL_BLUEPRINT: PaperBlueprint = {
  subjectId: 'social_science',
  subjectCode: '10',
  subjectNameGu: 'સામાજિક વિજ્ઞાન',
  subjectShortGu: 'સામાજિક વિજ્ઞાન',
  standardLabel: 'ધોરણ - 10',
  totalMarks: 80,
  defaultTime: '3 કલાક',
  generalInstructions: [
    '• આ પ્રશ્નપત્રમાં ચાર વિભાગો અને 54 પ્રશ્નો છે.',
    '• કેટલાક પ્રશ્નોમાં આંતરિક વિકલ્પ આપેલ છે.',
    '• પ્રશ્નોનાં જમણી બાજુનાં અંક (ગુણ) દર્શાવે છે.',
    '• પ્રશ્ન નં. 38 અને 54માં ફક્ત દૃષ્ટિહીન વિદ્યાર્થીઓ માટે અલગ પ્રશ્નો છે.',
    '• પ્રશ્ન નં. 54 નકશાનો પ્રશ્ન ફરજિયાત છે.',
  ],
  sections: [
    {
      id: 'A',
      title: 'વિભાગ - A',
      marksBadge: '[24]',
      instruction: 'નીચે આપેલા પ્રશ્નોના માગ્યા મુજબ જવાબ આપો (દરેકનો 01 ગુણ)',
      marksPerQuestion: 1,
      slots: [
        {
          slotKey: 'q1_5',
          questionNumbers: [1, 2, 3, 4, 5],
          label: 'પ્રશ્ન 1 થી 5 (યોગ્ય જોડકાં જોડો)',
          section: 'A',
          subGroupHeading: 'યોગ્ય જોડકાં જોડો.',
          poolId: 'ss_1_5',
          format: 'matching_table',
          marks: 5,
          topicHint: 'સામાજિક વિજ્ઞાન જોડકાં (5 × 1 ગુણ)',
        },
        ...makeSequentialSlots(
          [6, 7, 8, 9, 10],
          'A',
          'true_false',
          1,
          (n) => `ss_${n}`,
          'નીચેના વિધાનો ખરાં છે કે ખોટાં તે જણાવો.'
        ),
        ...makeSequentialSlots(
          [11, 12, 13, 14, 15],
          'A',
          'fill_blank',
          1,
          (n) => `ss_${n}`,
          'નીચે આપેલી ખાલી જગ્યામાં યોગ્ય વિકલ્પ પસંદ કરી ખાલી જગ્યા પૂરો :'
        ),
        ...makeSequentialSlots(
          [16, 17, 18, 19, 20],
          'A',
          'mcq',
          1,
          (n) => `ss_${n}`,
          'નીચેના પ્રશ્નોના આપેલા વિકલ્પોમાંથી યોગ્ય વિકલ્પ પસંદ કરી જવાબ લખો :'
        ),
        ...makeSequentialSlots(
          [21, 22, 23, 24],
          'A',
          'one_word',
          1,
          (n) => `ss_${n}`,
          'નીચેના પ્રશ્નોના એક-બે શબ્દોમાં જવાબ લખો.'
        ),
      ],
    },
    {
      id: 'B',
      title: 'વિભાગ - B',
      marksBadge: '[18]',
      instruction:
        'નીચે આપેલા કુલ તેર (13) પ્રશ્નોમાંથી કોઈ પણ નવ (09) પ્રશ્નોના જવાબ લખો : (દરેકના 2 ગુણ)',
      marksPerQuestion: 2,
      slots: makeSequentialSlots(
        [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37],
        'B',
        'descriptive',
        2,
        (n) => {
          if (n === 25 || n === 26) return 'ss_25_26';
          if (n === 27 || n === 28) return 'ss_27_28';
          if (n === 29 || n === 30) return 'ss_29_30';
          if (n === 31) return 'ss_31';
          if (n === 32 || n === 33) return 'ss_32_33';
          if (n === 34 || n === 35) return 'ss_34_35';
          return 'ss_36_37';
        }
      ),
    },
    {
      id: 'C',
      title: 'વિભાગ - C',
      marksBadge: '[18]',
      instruction:
        'નીચે આપેલા કુલ નવ (09) પ્રશ્નોમાંથી કોઈપણ છ (06) પ્રશ્નોના મુદ્દાસર જવાબ લખો : (પ્રશ્નક્રમાંક 38 થી 46) (દરેકના 3 ગુણ)',
      marksPerQuestion: 3,
      slots: makeSequentialSlots(
        [38, 39, 40, 41, 42, 43, 44, 45, 46],
        'C',
        'descriptive',
        3,
        (n) => {
          if (n === 38 || n === 39) return 'ss_38_39';
          if (n === 40) return 'ss_40';
          if (n === 41 || n === 42) return 'ss_41_42';
          if (n === 43) return 'ss_43';
          if (n === 44 || n === 45) return 'ss_44_45';
          return 'ss_46';
        }
      ),
    },
    {
      id: 'D',
      title: 'વિભાગ - D',
      marksBadge: '[20]',
      instruction:
        'નીચે આપેલા 47 થી 53 પ્રશ્નોમાંથી કોઈપણ ચાર (04) પ્રશ્નોના જવાબ લખો. (દરેકના 4 ગુણ) (પ્રશ્ન 54 નકશો ફરજિયાત છે)',
      marksPerQuestion: 4,
      slots: [
        ...makeSequentialSlots(
          [47, 48, 49, 50, 51, 52, 53],
          'D',
          'descriptive',
          4,
          (n) => {
            if (n === 47 || n === 48) return 'ss_47_48';
            if (n === 49 || n === 50) return 'ss_49_50';
            if (n === 51 || n === 52) return 'ss_51_52';
            return 'ss_53';
          }
        ),
        {
          slotKey: 'q54',
          questionNumbers: [54],
          label: 'પ્રશ્ન 54 (નકશો — ફરજિયાત)',
          section: 'D',
          poolId: 'ss_54',
          format: 'map_question',
          marks: 4,
          topicHint: 'ભારતના રેખાંકિત નકશામાં 4 વિગતો (ફરજિયાત)',
        },
      ],
    },
  ],
};

// ============================================================================
// 4. ગુજરાતી (પ્રથમ ભાષા - 001) — GSEB 2025-26 Blueprint (Q1 to Q56 • 80 Marks)
// ============================================================================
const GUJARATI_GRAMMAR_SLOTS: Array<{
  num: number;
  heading: string;
  topicHint: string;
}> = [
  {
    num: 33,
    heading:
      'માગ્યા પ્રમાણે ઉત્તર લખો : આપેલા વિકલ્પોમાંથી સાચો વિકલ્પ પસંદ કરીને જવાબ લખો. (પ્રશ્ન 33 થી 40)\nનીચેના શબ્દોની સાચી જોડણી શોધીને લખો :',
    topicHint: 'સાચી જોડણી',
  },
  { num: 34, heading: 'આપેલા શબ્દની સાચી સંધિ જોડો / છોડો :', topicHint: 'સંધિ જોડો / છોડો' },
  { num: 35, heading: 'આપેલા શબ્દનો સમાસ ઓળખાવો :', topicHint: 'સમાસ ઓળખાવો' },
  { num: 36, heading: 'નીચે આપેલા બંને શબ્દોના જોડણીભેદે થતો અર્થભેદ જણાવો :', topicHint: 'જોડણીભેદે અર્થભેદ' },
  { num: 37, heading: 'આપેલા વાક્ય / પંક્તિમાંના અલંકારનો પ્રકાર જણાવો :', topicHint: 'અલંકારનો પ્રકાર' },
  { num: 38, heading: 'આપેલા શબ્દમાં કયો પ્રત્યય રહેલો છે તે જણાવો :', topicHint: 'પૂર્વ / પર પ્રત્યય' },
  { num: 39, heading: 'નીચેના શબ્દોના સમાનાર્થી શબ્દ શોધીને લખો :', topicHint: 'સમાનાર્થી શબ્દ' },
  { num: 40, heading: 'સંજ્ઞાનો આપેલા વિકલ્પોમાંથી સાચો પ્રકાર શોધીને લખો :', topicHint: 'સંજ્ઞાના પ્રકાર' },
  {
    num: 41,
    heading: 'નીચેના પ્રશ્નોના માગ્યા મુજબ જવાબ લખો. (પ્રશ્ન 41 થી 52)\nનીચેના રૂઢિપ્રયોગનો અર્થ જણાવો :',
    topicHint: 'રૂઢિપ્રયોગનો અર્થ',
  },
  { num: 42, heading: 'નીચે આપેલી કહેવતનો અર્થ લખો :', topicHint: 'કહેવતનો અર્થ' },
  { num: 43, heading: 'નીચેના શબ્દસમૂહ માટે એક શબ્દ લખો :', topicHint: 'શબ્દસમૂહ માટે એક શબ્દ' },
  { num: 44, heading: 'નીચેના શબ્દનો વિરુદ્ધાર્થી શબ્દ લખો :', topicHint: 'વિરુદ્ધાર્થી શબ્દ' },
  { num: 45, heading: 'નીચેના વાક્યનું કર્તરિ / કર્મણિ વાક્યમાં રૂપાંતર કરો :', topicHint: 'કર્તરિ / કર્મણિ રૂપાંતર' },
  { num: 46, heading: 'નીચેના તળપદા શબ્દનું શિષ્ટ રૂપ લખો :', topicHint: 'તળપદા શબ્દનું શિષ્ટ રૂપ' },
  { num: 47, heading: 'નીચેના વાક્યમાંથી વિશેષણ શોધી તેનો પ્રકાર જણાવો :', topicHint: 'વિશેષણ અને પ્રકાર' },
  { num: 48, heading: 'નીચેના વાક્યમાંથી ક્રિયાવિશેષણ શોધી તેનો પ્રકાર જણાવો :', topicHint: 'ક્રિયાવિશેષણ અને પ્રકાર' },
  { num: 49, heading: 'આપેલા શબ્દના ધ્વનિઘટકો (સ્વર-વ્યંજન) છૂટા પાડો :', topicHint: 'ધ્વનિઘટકો છૂટા પાડો' },
  { num: 50, heading: 'નીચેના વાક્યનું પ્રેરક / ભાવે વાક્યમાં રૂપાંતર કરો :', topicHint: 'પ્રેરક / ભાવે વાક્ય' },
  { num: 51, heading: 'નીચેની પંક્તિમાં રહેલો છંદ ઓળખાવો :', topicHint: 'છંદ ઓળખાવો' },
  { num: 52, heading: 'છંદનું બંધારણ / માત્રા પરથી છંદનું નામ જણાવો :', topicHint: 'છંદનું બંધારણ / માત્રા' },
];

export const GUJARATI_BLUEPRINT: PaperBlueprint = {
  subjectId: 'gujarati',
  subjectCode: '001',
  subjectNameGu: 'ગુજરાતી (પ્રથમ ભાષા)',
  subjectShortGu: 'ગુજરાતી',
  standardLabel: 'ધોરણ - 10',
  totalMarks: 80,
  defaultTime: '3 કલાક',
  generalInstructions: [
    '1. આ પ્રશ્નપત્રમાં કુલ ચાર વિભાગ (A, B, C અને D) તથા 56 પ્રશ્નો છે. બધા જ વિભાગ ફરજિયાત છે.',
    '2. જમણી બાજુ દર્શાવેલ અંકો જે-તે વિભાગ / પ્રશ્નના ગુણ દર્શાવે છે.',
    '3. નવો વિભાગ નવા પાનાથી લખવાની શરૂઆત કરવી તથા પ્રશ્નોના ઉત્તર ક્રમસર લખવા.',
    '4. સ્પષ્ટ, શુદ્ધ જોડણીયુક્ત અને સુવાચ્ય હસ્તલેખન કરવું.',
  ],
  sections: [
    {
      id: 'A',
      title: 'વિભાગ - A : ગદ્ય વિભાગ',
      marksBadge: '[20]',
      instruction: 'નીચે આપેલા ગદ્ય આધારિત પ્રશ્નોના માગ્યા મુજબ ઉત્તર લખો. (પ્રશ્ન 1 થી 16)',
      marksPerQuestion: 1,
      customTabSubtitle: 'ગદ્ય (1–4 ગુણ)',
      slots: [
        {
          slotKey: 'q1_4',
          questionNumbers: [1, 2, 3, 4],
          label: 'પ્રશ્ન 1 થી 4 (જોડકાં)',
          section: 'A',
          subGroupHeading: 'અ) નીચેનાં જોડકાં યોગ્ય રીતે જોડીને ફરીથી લખો. (પ્રશ્ન 1 થી 4) [4 ગુણ]',
          poolId: 'guj_1_4',
          format: 'matching_table',
          marks: 4,
          topicHint: 'ગદ્ય : કૃતિ-કર્તા / પાત્ર / સાહિત્યપ્રકાર જોડકાં',
        },
        ...makeSequentialSlots(
          [5, 6, 7, 8],
          'A',
          'fill_blank',
          1,
          () => 'guj_5_8',
          'બ) નીચે આપેલ વિકલ્પોમાંથી યોગ્ય વિકલ્પ પસંદ કરી ખાલી જગ્યા પૂરો. (પ્રશ્ન 5 થી 8) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [9, 10],
          'A',
          'one_word',
          1,
          () => 'guj_9_10',
          'ક) નીચે આપેલા પ્રશ્નોના એક વાક્યમાં ઉત્તર લખો. (પ્રશ્ન 9 થી 10) [2 ગુણ]'
        ),
        ...makeSequentialSlots(
          [11, 12, 13],
          'A',
          'descriptive',
          2,
          () => 'guj_11_13',
          'ડ) નીચે આપેલા પ્રશ્નોના ત્રણ-ચાર વાક્યોમાં ઉત્તર લખો. (3 માંથી ગમે તે બે) (પ્રશ્ન 11 થી 13) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [14, 15, 16],
          'A',
          'descriptive',
          3,
          () => 'guj_14_16',
          'ઈ) નીચેના પ્રશ્નોના આઠ-દસ / દસ-બાર વાક્યોમાં મુદ્દાસર ઉત્તર લખો. (3 માંથી ગમે તે બે) (પ્રશ્ન 14 થી 16) [6 ગુણ]'
        ),
      ],
    },
    {
      id: 'B',
      title: 'વિભાગ - B : પદ્ય વિભાગ',
      marksBadge: '[20]',
      instruction: 'નીચે આપેલા પદ્ય આધારિત પ્રશ્નોના માગ્યા મુજબ ઉત્તર લખો. (પ્રશ્ન 17 થી 32)',
      marksPerQuestion: 1,
      customTabSubtitle: 'પદ્ય (1–4 ગુણ)',
      slots: [
        {
          slotKey: 'q17_20',
          questionNumbers: [17, 18, 19, 20],
          label: 'પ્રશ્ન 17 થી 20 (જોડકાં)',
          section: 'B',
          subGroupHeading: 'અ) નીચેનાં જોડકાં યોગ્ય રીતે જોડીને ફરીથી લખો. (પ્રશ્ન 17 થી 20) [4 ગુણ]',
          poolId: 'guj_17_20',
          format: 'matching_table',
          marks: 4,
          topicHint: 'પદ્ય : કૃતિ-કર્તા / સાહિત્યપ્રકાર / કાવ્યસંગ્રહ જોડકાં',
        },
        ...makeSequentialSlots(
          [21, 22, 23, 24],
          'B',
          'fill_blank',
          1,
          () => 'guj_21_24',
          'બ) નીચે આપેલ વિકલ્પોમાંથી યોગ્ય વિકલ્પ પસંદ કરી ખાલી જગ્યા પૂરો. (પ્રશ્ન 21 થી 24) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [25, 26],
          'B',
          'one_word',
          1,
          () => 'guj_25_26',
          'ક) નીચે આપેલા પ્રશ્નોના એક વાક્યમાં ઉત્તર લખો. (પ્રશ્ન 25 થી 26) [2 ગુણ]'
        ),
        ...makeSequentialSlots(
          [27, 28, 29],
          'B',
          'descriptive',
          2,
          () => 'guj_27_29',
          'ડ) નીચે આપેલા પ્રશ્નોના ત્રણ-ચાર વાક્યોમાં ઉત્તર લખો. (3 માંથી ગમે તે બે) (પ્રશ્ન 27 થી 29) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [30, 31, 32],
          'B',
          'descriptive',
          3,
          () => 'guj_30_32',
          'ઈ) નીચે આપેલા પ્રશ્નોના આઠ-દસ / દસ-બાર વાક્યોમાં મુદ્દાસર ઉત્તર લખો. (3 માંથી ગમે તે બે) (પ્રશ્ન 30 થી 32) [6 ગુણ]'
        ),
      ],
    },
    {
      id: 'C',
      title: 'વિભાગ - C : વ્યાકરણ વિભાગ',
      marksBadge: '[20]',
      instruction: 'નીચે આપેલા વ્યાકરણના પ્રશ્નોના માગ્યા મુજબ ઉત્તર લખો. (પ્રશ્ન 33 થી 52 • દરેકનો 1 ગુણ)',
      marksPerQuestion: 1,
      customTabSubtitle: 'વ્યાકરણ (1 ગુણ)',
      slots: GUJARATI_GRAMMAR_SLOTS.map((item) => ({
        slotKey: `q${item.num}`,
        questionNumbers: [item.num],
        label: `પ્રશ્ન ${item.num}`,
        section: 'C' as const,
        subGroupHeading: item.heading,
        poolId: `guj_${item.num}`,
        format: 'one_word' as const,
        marks: 1,
        topicHint: item.topicHint,
      })),
    },
    {
      id: 'D',
      title: 'વિભાગ - D : લેખન વિભાગ',
      marksBadge: '[20]',
      instruction: 'નીચે આપેલા લેખન વિભાગના પ્રશ્નોના માગ્યા મુજબ વિસ્તૃત ઉત્તર લખો. (પ્રશ્ન 53 થી 56)',
      marksPerQuestion: 4,
      customTabSubtitle: 'લેખન (4–8 ગુણ)',
      slots: [
        {
          slotKey: 'q53_1',
          questionNumbers: [53],
          label: 'પ્રશ્ન 53 (અર્થવિસ્તાર - વિકલ્પ 1)',
          section: 'D',
          subGroupHeading:
            'નીચે આપેલી પંક્તિઓનો આશરે પંદર વાક્યોમાં અર્થવિસ્તાર કરો. (2 માંથી કોઈ એક) [4 ગુણ]',
          poolId: 'guj_53',
          format: 'descriptive',
          marks: 4,
          topicHint: 'અર્થવિસ્તાર (વિકલ્પ 1)',
        },
        {
          slotKey: 'q53_2',
          questionNumbers: [53],
          label: 'પ્રશ્ન 53 (અથવા - વિકલ્પ 2)',
          section: 'D',
          poolId: 'guj_53',
          format: 'descriptive',
          marks: 4,
          choiceLabel: 'અથવા',
          isOptionalAlternative: true,
          topicHint: 'અર્થવિસ્તાર (વિકલ્પ 2)',
        },
        {
          slotKey: 'q54',
          questionNumbers: [54],
          label: 'પ્રશ્ન 54 (અહેવાલ લેખન)',
          section: 'D',
          subGroupHeading: 'નીચેના વિષય પર આશરે 100 શબ્દોમાં અહેવાલ લેખન કરો. [4 ગુણ]',
          poolId: 'guj_54',
          format: 'descriptive',
          marks: 4,
          topicHint: 'અહેવાલ લેખન (4 ગુણ)',
        },
        {
          slotKey: 'q55',
          questionNumbers: [55],
          label: 'પ્રશ્ન 55 (સંક્ષેપ લેખન)',
          section: 'D',
          subGroupHeading:
            'નીચે આપેલા ગદ્યખંડનો આશરે ત્રીજા ભાગમાં સંક્ષેપ કરી તેને યોગ્ય શીર્ષક આપો. [4 ગુણ]',
          poolId: 'guj_55',
          format: 'descriptive',
          marks: 4,
          topicHint: 'સંક્ષેપ લેખન + શીર્ષક (4 ગુણ)',
        },
        {
          slotKey: 'q56_1',
          questionNumbers: [56],
          label: 'પ્રશ્ન 56 (નિબંધ - વિકલ્પ 1)',
          section: 'D',
          subGroupHeading:
            'ગમે તે એક વિષય પર આપેલા મુદ્દાને આધારે આશરે 250 શબ્દોમાં નિબંધ લખો. (3 માંથી કોઈ એક) [8 ગુણ]',
          poolId: 'guj_56',
          format: 'descriptive',
          marks: 8,
          choiceLabel: '(1)',
          topicHint: 'નિબંધ લેખન (વિકલ્પ 1)',
        },
        {
          slotKey: 'q56_2',
          questionNumbers: [56],
          label: 'પ્રશ્ન 56 (નિબંધ - વિકલ્પ 2)',
          section: 'D',
          poolId: 'guj_56',
          format: 'descriptive',
          marks: 8,
          choiceLabel: '(2)',
          isOptionalAlternative: true,
          topicHint: 'નિબંધ લેખન (વિકલ્પ 2)',
        },
        {
          slotKey: 'q56_3',
          questionNumbers: [56],
          label: 'પ્રશ્ન 56 (નિબંધ - વિકલ્પ 3)',
          section: 'D',
          poolId: 'guj_56',
          format: 'descriptive',
          marks: 8,
          choiceLabel: '(3)',
          isOptionalAlternative: true,
          topicHint: 'નિબંધ લેખન (વિકલ્પ 3)',
        },
      ],
    },
  ],
};

// ============================================================================
// 5. અંગ્રેજી (Second Language - 16) — Official GSEB Blueprint (Q1 to Q58 • 80 Marks)
// ============================================================================
export const ENGLISH_BLUEPRINT: PaperBlueprint = {
  subjectId: 'english',
  subjectCode: '16',
  subjectNameGu: 'English (Second Language)',
  subjectShortGu: 'English (SL)',
  standardLabel: 'Std. 10',
  totalMarks: 80,
  defaultTime: '3 Hours',
  generalInstructions: [
    '1. This question paper contains five sections (A, B, C, D and E) and 58 questions in all. All sections are compulsory.',
    '2. Figures to the right indicate full marks of each section / question.',
    '3. Start a new section on a new page and write answers neatly in proper sequence.',
    '4. Maintain clear, legible handwriting and correct spelling.',
  ],
  sections: [
    {
      id: 'A',
      title: 'SECTION – A',
      marksBadge: '[17]',
      instruction: 'Main Text Comprehension, Short Notes & True/False (Q. 1 to 15)',
      marksPerQuestion: 2,
      customTabSubtitle: 'Text (1–3M)',
      slots: [
        {
          slotKey: 'q1_2',
          questionNumbers: [1, 2],
          label: 'Q. 1–2 (Extract 1)',
          section: 'A',
          subGroupHeading: 'Read the extracts and answer the questions. (2 Marks each) [10 Marks]',
          poolId: 'eng_1_10',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Main Text Extract 1 (Units 1–10)',
        },
        {
          slotKey: 'q3_4',
          questionNumbers: [3, 4],
          label: 'Q. 3–4 (Extract 2)',
          section: 'A',
          poolId: 'eng_1_10',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Main Text Extract 2 (Units 1–10)',
        },
        {
          slotKey: 'q5_6',
          questionNumbers: [5, 6],
          label: 'Q. 5–6 (Extract 3)',
          section: 'A',
          poolId: 'eng_1_10',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Main Text Extract 3 (Units 1–10)',
        },
        {
          slotKey: 'q7_8',
          questionNumbers: [7, 8],
          label: 'Q. 7–8 (Extract 4)',
          section: 'A',
          poolId: 'eng_1_10',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Main Text Extract 4 (Units 1–10)',
        },
        {
          slotKey: 'q9_10',
          questionNumbers: [9, 10],
          label: 'Q. 9–10 (Extract 5)',
          section: 'A',
          poolId: 'eng_1_10',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Main Text Extract 5 (Units 1–10)',
        },
        {
          slotKey: 'q11_1',
          questionNumbers: [11],
          label: 'Q. 11 (Short Note - Option 1)',
          section: 'A',
          subGroupHeading:
            'Write any ONE of the following Short Notes focusing on the given questions. (Any 1 out of 2) [3 Marks]',
          poolId: 'eng_11',
          format: 'descriptive',
          marks: 3,
          topicHint: 'Short Note (Option 1)',
        },
        {
          slotKey: 'q11_2',
          questionNumbers: [11],
          label: 'Q. 11 (OR - Short Note Option 2)',
          section: 'A',
          poolId: 'eng_11',
          format: 'descriptive',
          marks: 3,
          choiceLabel: 'OR',
          isOptionalAlternative: true,
          topicHint: 'Short Note (Option 2)',
        },
        ...makeSequentialSlots(
          [12, 13, 14, 15],
          'A',
          'true_false',
          1,
          () => 'eng_12_15',
          'State whether the following sentences are True or False. [4 Marks]',
          'Q.'
        ),
      ],
    },
    {
      id: 'B',
      title: 'SECTION – B',
      marksBadge: '[17]',
      instruction: 'Poem, Supplementary Reader, Non-Verbal Data & Dialogue (Q. 16 to 32)',
      marksPerQuestion: 4,
      customTabSubtitle: 'Comp. (3–5M)',
      slots: [
        {
          slotKey: 'q16_18',
          questionNumbers: [16, 17, 18],
          label: 'Q. 16–18 (Poem Stanza)',
          section: 'B',
          subGroupHeading: 'Read the stanza and answer the questions. [3 Marks]',
          poolId: 'eng_16_18',
          format: 'descriptive',
          marks: 3,
          topicHint: 'Poem Stanza Comprehension',
        },
        {
          slotKey: 'q19_23',
          questionNumbers: [19, 20, 21, 22, 23],
          label: 'Q. 19–23 (Black Buck Passage)',
          section: 'B',
          subGroupHeading:
            'Read the paragraph (Supplementary Reader — Black Buck) and answer the questions. [5 Marks]',
          poolId: 'eng_19_23',
          format: 'descriptive',
          marks: 5,
          topicHint: 'Supplementary Reader (Black Buck)',
        },
        {
          slotKey: 'q24_28',
          questionNumbers: [24, 25, 26, 27, 28],
          label: 'Q. 24–28 (Non-Verbal Data)',
          section: 'B',
          subGroupHeading: 'Read the data and answer the questions. [5 Marks]',
          poolId: 'eng_24_28',
          format: 'descriptive',
          marks: 5,
          topicHint: 'Non-Verbal Data Comprehension',
        },
        {
          slotKey: 'q29_32',
          questionNumbers: [29, 30, 31, 32],
          label: 'Q. 29–32 (Unseen Dialogue)',
          section: 'B',
          subGroupHeading: 'Read the dialogue / interview and answer the questions. [4 Marks]',
          poolId: 'eng_29_32',
          format: 'descriptive',
          marks: 4,
          topicHint: 'Unseen Dialogue / Interview',
        },
      ],
    },
    {
      id: 'C',
      title: 'SECTION – C',
      marksBadge: '[15]',
      instruction: 'Language Functions & Vocabulary (Q. 33 to 45)',
      marksPerQuestion: 1,
      customTabSubtitle: 'Func. (1–3M)',
      slots: [
        {
          slotKey: 'q33_35',
          questionNumbers: [33, 34, 35],
          label: 'Q. 33–35 (Functions Match)',
          section: 'C',
          subGroupHeading: 'Match the language functions with the sentences. [3 Marks]',
          poolId: 'eng_33_35',
          format: 'matching_table',
          marks: 3,
          topicHint: 'Language Functions Match',
        },
        ...makeSequentialSlots(
          [36, 37, 38],
          'C',
          'mcq',
          1,
          () => 'eng_36_38',
          'Choose the appropriate response to complete the conversation. [3 Marks]',
          'Q.'
        ),
        ...makeSequentialSlots(
          [39, 40, 41],
          'C',
          'mcq',
          1,
          () => 'eng_39_41',
          'Complete the sentences choosing the correct option focusing on the function. [3 Marks]',
          'Q.'
        ),
        {
          slotKey: 'q42',
          questionNumbers: [42],
          label: 'Q. 42 (Vocab Paragraph)',
          section: 'C',
          subGroupHeading:
            'Complete the paragraph filling in the blanks with appropriate words from the brackets. [3 Marks]',
          poolId: 'eng_42',
          format: 'descriptive',
          marks: 3,
          topicHint: 'Vocabulary Paragraph Fill Blanks',
        },
        ...makeSequentialSlots(
          [43, 44, 45],
          'C',
          'one_word',
          1,
          () => 'eng_43_45',
          'Find and write the word having the nearest meaning. [3 Marks]',
          'Q.'
        ),
      ],
    },
    {
      id: 'D',
      title: 'SECTION – D',
      marksBadge: '[15]',
      instruction: 'Functional Grammar & Transformation (Q. 46 to 55)',
      marksPerQuestion: 1,
      customTabSubtitle: 'Gram. (1–3M)',
      slots: [
        {
          slotKey: 'q46',
          questionNumbers: [46],
          label: 'Q. 46 (Indirect Speech)',
          section: 'D',
          subGroupHeading:
            'Read the dialogue and complete the indirect narration choosing from the brackets. [2 Marks]',
          poolId: 'eng_46',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Indirect Speech',
        },
        ...makeSequentialSlots(
          [47, 48, 49],
          'D',
          'one_word',
          1,
          () => 'eng_47_49',
          'Join the sentences using the appropriate conjunction from the brackets. [3 Marks]',
          'Q.'
        ),
        {
          slotKey: 'q50',
          questionNumbers: [50],
          label: 'Q. 50 (Editing Paragraph)',
          section: 'D',
          subGroupHeading:
            'Rewrite the paragraph filling in the blanks with appropriate words from the brackets. [3 Marks]',
          poolId: 'eng_50',
          format: 'descriptive',
          marks: 3,
          topicHint: 'Editing Paragraph',
        },
        ...makeSequentialSlots(
          [51, 52],
          'D',
          'descriptive',
          2,
          () => 'eng_51_52',
          'Do as directed. (2 Marks each) [4 Marks]',
          'Q.'
        ),
        ...makeSequentialSlots(
          [53, 54, 55],
          'D',
          'mcq',
          1,
          () => 'eng_53_55',
          'Select the correct question to get the underlined words as the answer. [3 Marks]',
          'Q.'
        ),
      ],
    },
    {
      id: 'E',
      title: 'SECTION – E',
      marksBadge: '[16]',
      instruction: 'Composition & Guided Writing (Q. 56 to 58)',
      marksPerQuestion: 5,
      customTabSubtitle: 'Writ. (5–6M)',
      slots: [
        {
          slotKey: 'q56_1',
          questionNumbers: [56],
          label: 'Q. 56 (Paragraph - Option 1)',
          section: 'E',
          subGroupHeading:
            'Write a paragraph in about 125 words on any ONE of the following using the given points. (Any 1 out of 3) [6 Marks]',
          poolId: 'eng_56',
          format: 'descriptive',
          marks: 6,
          choiceLabel: '(1)',
          topicHint: 'Paragraph Writing (Option 1)',
        },
        {
          slotKey: 'q56_2',
          questionNumbers: [56],
          label: 'Q. 56 (Paragraph - Option 2)',
          section: 'E',
          poolId: 'eng_56',
          format: 'descriptive',
          marks: 6,
          choiceLabel: '(2)',
          isOptionalAlternative: true,
          topicHint: 'Paragraph Writing (Option 2)',
        },
        {
          slotKey: 'q56_3',
          questionNumbers: [56],
          label: 'Q. 56 (Paragraph - Option 3)',
          section: 'E',
          poolId: 'eng_56',
          format: 'descriptive',
          marks: 6,
          choiceLabel: '(3)',
          isOptionalAlternative: true,
          topicHint: 'Paragraph Writing (Option 3)',
        },
        {
          slotKey: 'q57_email',
          questionNumbers: [57],
          label: 'Q. 57 (Informal E-mail)',
          section: 'E',
          subGroupHeading:
            'Write any ONE of the following — Informal E-mail (Approx. 40 Words) OR Report Writing (Approx. 60 Words). [5 Marks]',
          poolId: 'eng_57_email',
          format: 'descriptive',
          marks: 5,
          topicHint: 'Informal E-mail Writing',
        },
        {
          slotKey: 'q57_report',
          questionNumbers: [57],
          label: 'Q. 57 (OR - Report Writing)',
          section: 'E',
          poolId: 'eng_57_report',
          format: 'descriptive',
          marks: 5,
          choiceLabel: 'OR',
          isOptionalAlternative: true,
          topicHint: 'Report Writing',
        },
        {
          slotKey: 'q58',
          questionNumbers: [58],
          label: 'Q. 58 (Picture Description)',
          section: 'E',
          subGroupHeading: 'Describe the picture in about ten sentences. [5 Marks]',
          poolId: 'eng_58',
          format: 'descriptive',
          marks: 5,
          topicHint: 'Picture Description (with Illustration)',
        },
      ],
    },
  ],
};

// ============================================================================
// 6. TST PAPER 1 (ધોરણ 9 — પ્રખરતા શોધ કસોટી) — SEB Blueprint (100 MCQ • 100 Marks)
// ============================================================================
export const TST_PAPER_1_BLUEPRINT: PaperBlueprint = {
  subjectId: 'tst_paper_1',
  subjectCode: 'TST-1',
  subjectNameGu: 'TST PAPER 1 (ભાષા, સામાજિક વિજ્ઞાન & GK)',
  subjectShortGu: 'TST PAPER 1',
  standardLabel: 'ધોરણ - 9 (SEB TST)',
  standardGroup: 'std9_tst',
  totalMarks: 100,
  defaultTime: '120 મિનિટ',
  generalInstructions: [
    '1. આ પ્રશ્નપત્રમાં કુલ 100 બહુવિકલ્પ (MCQ) પ્રશ્નો ચાર વિભાગો (ગુજરાતી, અંગ્રેજી, સામાજિક વિજ્ઞાન અને સામાન્ય જ્ઞાન) માં વહેંચાયેલા છે.',
    '2. દરેક સાચા ઉત્તરનો 1 ગુણ છે. દરેક ખોટા ઉત્તર માટે −0.33 ગુણનું નેગેટિવ માર્કિંગ રહેશે.',
    '3. તમામ પ્રશ્નો ફરજિયાત છે. કુલ સમય : 120 મિનિટ (2 કલાક).',
    '4. OMR શીટમાં યોગ્ય વિકલ્પ (A, B, C અથવા D) કાળી/વાદળી બૉલપેનથી સ્પષ્ટ ઘૂંટવો.',
  ],
  sections: [
    {
      id: 'A',
      title: 'વિભાગ – 1 : ગુજરાતી',
      marksBadge: '[30]',
      instruction: 'પ્રશ્ન 1 થી 30 : ગદ્યાંશ (6), કાવ્યાંશ (4), વ્યાકરણ (15) અને ધો.9 સાહિત્ય-સર્જકો (5) [30 ગુણ]',
      marksPerQuestion: 1,
      customTabSubtitle: 'ગુજરાતી (30 ગુણ)',
      slots: [
        {
          slotKey: 'q1_2',
          questionNumbers: [1, 2],
          label: 'પ્રશ્ન 1–2 (ગદ્યાંશ 1)',
          section: 'A',
          subGroupHeading: 'અ-1) અપઠિત ગદ્યાંશ વાંચી નીચે આપેલા પ્રશ્નોના સાચા વિકલ્પ પસંદ કરો. (પ્રશ્ન 1 થી 6) [6 ગુણ]',
          poolId: 'tst1_guj_gadyansh',
          format: 'descriptive',
          marks: 2,
          topicHint: 'અપઠિત ગદ્યાંશ – 1 (2 MCQ)',
        },
        {
          slotKey: 'q3_4',
          questionNumbers: [3, 4],
          label: 'પ્રશ્ન 3–4 (ગદ્યાંશ 2)',
          section: 'A',
          poolId: 'tst1_guj_gadyansh',
          format: 'descriptive',
          marks: 2,
          topicHint: 'અપઠિત ગદ્યાંશ – 2 (2 MCQ)',
        },
        {
          slotKey: 'q5_6',
          questionNumbers: [5, 6],
          label: 'પ્રશ્ન 5–6 (ગદ્યાંશ 3)',
          section: 'A',
          poolId: 'tst1_guj_gadyansh',
          format: 'descriptive',
          marks: 2,
          topicHint: 'અપઠિત ગદ્યાંશ – 3 (2 MCQ)',
        },
        {
          slotKey: 'q7_8',
          questionNumbers: [7, 8],
          label: 'પ્રશ્ન 7–8 (કાવ્યાંશ 1)',
          section: 'A',
          subGroupHeading: 'અ-2) અપઠિત કાવ્યાંશ વાંચી નીચે આપેલા પ્રશ્નોના સાચા વિકલ્પ પસંદ કરો. (પ્રશ્ન 7 થી 10) [4 ગુણ]',
          poolId: 'tst1_guj_kavyansh',
          format: 'descriptive',
          marks: 2,
          topicHint: 'અપઠિત કાવ્યાંશ – 1 (2 MCQ)',
        },
        {
          slotKey: 'q9_10',
          questionNumbers: [9, 10],
          label: 'પ્રશ્ન 9–10 (કાવ્યાંશ 2)',
          section: 'A',
          poolId: 'tst1_guj_kavyansh',
          format: 'descriptive',
          marks: 2,
          topicHint: 'અપઠિત કાવ્યાંશ – 2 (2 MCQ)',
        },
        ...makeSequentialSlots(
          [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
          'A',
          'mcq',
          1,
          () => 'tst1_guj_vyakaran',
          'બ) ગુજરાતી વ્યાકરણ અને ભાષાસજ્જતા : સાચો વિકલ્પ પસંદ કરો. (પ્રશ્ન 11 થી 25) [15 ગુણ]'
        ),
        ...makeSequentialSlots(
          [26, 27, 28, 29, 30],
          'A',
          'mcq',
          1,
          () => 'tst1_guj_sahitya',
          'ક) ધોરણ-9 ગુજરાતી પાઠ્યપુસ્તક — સાહિત્ય અને સર્જકો : સાચો વિકલ્પ પસંદ કરો. (પ્રશ્ન 26 થી 30) [5 ગુણ]'
        ),
      ],
    },
    {
      id: 'B',
      title: 'વિભાગ – 2 : English',
      marksBadge: '[30]',
      instruction: 'Questions 31 to 60 : Unseen Passage (4), Poem (4), Data/Chart (4), Vocab & Grammar (18) [30 Marks]',
      marksPerQuestion: 1,
      customTabSubtitle: 'English (30M)',
      slots: [
        {
          slotKey: 'q31_32',
          questionNumbers: [31, 32],
          label: 'Q. 31–32 (Unseen Passage 1)',
          section: 'B',
          subGroupHeading: 'A-1) Read the Unseen Passages and choose the correct options. (Q. 31 to 34) [4 Marks]',
          poolId: 'tst1_eng_passage',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Unseen Passage – 1 (2 MCQ)',
        },
        {
          slotKey: 'q33_34',
          questionNumbers: [33, 34],
          label: 'Q. 33–34 (Unseen Passage 2)',
          section: 'B',
          poolId: 'tst1_eng_passage',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Unseen Passage – 2 (2 MCQ)',
        },
        {
          slotKey: 'q35_36',
          questionNumbers: [35, 36],
          label: 'Q. 35–36 (Unseen Poem 1)',
          section: 'B',
          subGroupHeading: 'A-2) Read the Unseen Poems and choose the correct options. (Q. 35 to 38) [4 Marks]',
          poolId: 'tst1_eng_poem',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Unseen Poem – 1 (2 MCQ)',
        },
        {
          slotKey: 'q37_38',
          questionNumbers: [37, 38],
          label: 'Q. 37–38 (Unseen Poem 2)',
          section: 'B',
          poolId: 'tst1_eng_poem',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Unseen Poem – 2 (2 MCQ)',
        },
        {
          slotKey: 'q39_40',
          questionNumbers: [39, 40],
          label: 'Q. 39–40 (Non-Verbal Data 1)',
          section: 'B',
          subGroupHeading: 'A-3) Study the Non-Verbal Data / Pie-Chart / Invitation and choose the correct options. (Q. 39 to 42) [4 Marks]',
          poolId: 'tst1_eng_data',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Non-Verbal Data – 1 (2 MCQ)',
        },
        {
          slotKey: 'q41_42',
          questionNumbers: [41, 42],
          label: 'Q. 41–42 (Non-Verbal Data 2)',
          section: 'B',
          poolId: 'tst1_eng_data',
          format: 'descriptive',
          marks: 2,
          topicHint: 'Non-Verbal Data – 2 (2 MCQ)',
        },
        ...makeSequentialSlots(
          [43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60],
          'B',
          'mcq',
          1,
          () => 'tst1_eng_grammar',
          'B) Vocabulary, Word Forms, Reported Speech, Functions, Conjunctions & Syntax (Q. 43 to 60) [18 Marks]',
          'Q.'
        ),
      ],
    },
    {
      id: 'C',
      title: 'વિભાગ – 3 : સામાજિક વિજ્ઞાન (ધોરણ 9)',
      marksBadge: '[30]',
      instruction: 'પ્રશ્ન 61 થી 90 : ઇતિહાસ (10), નાગરિકશાસ્ત્ર (10) અને ભૂગોળ (10) [30 ગુણ]',
      marksPerQuestion: 1,
      customTabSubtitle: 'સા.વિ. (30 ગુણ)',
      slots: [
        ...makeSequentialSlots(
          [61, 62, 63, 64, 65, 66, 67, 68, 69, 70],
          'C',
          'mcq',
          1,
          () => 'tst1_ss_history',
          'અ) ઇતિહાસ (પ્રકરણ 1 થી 7 — પ્રશ્ન 61 થી 70) [10 ગુણ]'
        ),
        ...makeSequentialSlots(
          [71, 72, 73, 74, 75, 76, 77, 78, 79, 80],
          'C',
          'mcq',
          1,
          () => 'tst1_ss_civics',
          'બ) નાગરિકશાસ્ત્ર (પ્રકરણ 8 થી 12 — પ્રશ્ન 71 થી 80) [10 ગુણ]'
        ),
        ...makeSequentialSlots(
          [81, 82, 83, 84, 85, 86, 87, 88, 89, 90],
          'C',
          'mcq',
          1,
          () => 'tst1_ss_geography',
          'ક) ભૂગોળ (પ્રકરણ 13 થી 18 — પ્રશ્ન 81 થી 90) [10 ગુણ]'
        ),
      ],
    },
    {
      id: 'D',
      title: 'વિભાગ – 4 : સામાન્ય જ્ઞાન (GK & Current Affairs)',
      marksBadge: '[10]',
      instruction: 'પ્રશ્ન 91 થી 100 : ગુજરાત-ભારતનો વારસો, રમતગમત, વિજ્ઞાન, દિવસો અને વર્તમાન પ્રવાહો [10 ગુણ]',
      marksPerQuestion: 1,
      customTabSubtitle: 'GK (10 ગુણ)',
      slots: makeSequentialSlots(
        [91, 92, 93, 94, 95, 96, 97, 98, 99, 100],
        'D',
        'mcq',
        1,
        () => 'tst1_gk',
        'સામાન્ય જ્ઞાન અને વર્તમાન પ્રવાહો : સાચો વિકલ્પ પસંદ કરો. (પ્રશ્ન 91 થી 100) [10 ગુણ]'
      ),
    },
  ],
};

// ============================================================================
// 7. TST PAPER 2 (ધોરણ 9 — પ્રખરતા શોધ કસોટી) — SEB Blueprint (100 MCQ • 100 Marks)
// ============================================================================
export const TST_PAPER_2_BLUEPRINT: PaperBlueprint = {
  subjectId: 'tst_paper_2',
  subjectCode: 'TST-2',
  subjectNameGu: 'TST PAPER 2 (ગણિત, વિજ્ઞાન & માનસિક ક્ષમતા)',
  subjectShortGu: 'TST PAPER 2',
  standardLabel: 'ધોરણ - 9 (SEB TST)',
  standardGroup: 'std9_tst',
  totalMarks: 100,
  defaultTime: '120 મિનિટ',
  generalInstructions: [
    '1. આ પ્રશ્નપત્રમાં કુલ 100 બહુવિકલ્પ (MCQ) પ્રશ્નો ત્રણ વિભાગો (ગણિત — 40, વિજ્ઞાન — 40 અને માનસિક ક્ષમતા MAT — 20) માં વહેંચાયેલા છે.',
    '2. દરેક સાચા ઉત્તરનો 1 ગુણ છે. દરેક ખોટા ઉત્તર માટે −0.33 ગુણનું નેગેટિવ માર્કિંગ રહેશે.',
    '3. તમામ પ્રશ્નો ફરજિયાત છે. કુલ સમય : 120 મિનિટ (2 કલાક).',
    '4. કેલ્ક્યુલેટર કે ઇલેક્ટ્રોનિક સાધનોનો ઉપયોગ કરવાની મનાઈ છે.',
  ],
  sections: [
    {
      id: 'A',
      title: 'વિભાગ – 1 : ગણિત (ધોરણ 9)',
      marksBadge: '[40]',
      instruction:
        'પ્રશ્ન 1 થી 40 : સંખ્યા પદ્ધતિ-બહુપદી (7), યામ-સમીકરણ-યુક્લિડ (9), રેખા-ત્રિકોણ-ચતુષ્કોણ (14) અને વર્તુળ-હેરોન-સંભાવના (10) [40 ગુણ]',
      marksPerQuestion: 1,
      customTabSubtitle: 'ગણિત (40 ગુણ)',
      slots: [
        ...makeSequentialSlots(
          [1, 2, 3, 4, 5, 6, 7],
          'A',
          'mcq',
          1,
          () => 'tst2_math_num_poly',
          'અ) સંખ્યા પદ્ધતિ અને બહુપદીઓ (પ્રશ્ન 1 થી 7) [7 ગુણ]'
        ),
        ...makeSequentialSlots(
          [8, 9, 10, 11, 12, 13, 14, 15, 16],
          'A',
          'mcq',
          1,
          () => 'tst2_math_coord_eq_euclid',
          'બ) યામ ભૂમિતિ, દ્વિચલ સુરેખ સમીકરણ અને યુક્લિડની ભૂમિતિ (પ્રશ્ન 8 થી 16) [9 ગુણ]'
        ),
        ...makeSequentialSlots(
          [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
          'A',
          'mcq',
          1,
          () => 'tst2_math_lines_tri_quad',
          'ક) રેખાઓ-ખૂણાઓ, ત્રિકોણ અને ચતુષ્કોણ (પ્રશ્ન 17 થી 30) [14 ગુણ]'
        ),
        ...makeSequentialSlots(
          [31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
          'A',
          'mcq',
          1,
          () => 'tst2_math_circle_heron_prob',
          'ડ) વર્તુળ, હેરોનનું સૂત્ર અને સંભાવના (પ્રશ્ન 31 થી 40) [10 ગુણ]'
        ),
      ],
    },
    {
      id: 'B',
      title: 'વિભાગ – 2 : વિજ્ઞાન (ધોરણ 9)',
      marksBadge: '[40]',
      instruction:
        'પ્રશ્ન 41 થી 80 : રસાયણવિજ્ઞાન (16), જીવવિજ્ઞાન અને અન્નસ્રોતો (12) અને ભૌતિકવિજ્ઞાન (12) [40 ગુણ]',
      marksPerQuestion: 1,
      customTabSubtitle: 'વિજ્ઞાન (40 ગુણ)',
      slots: [
        ...makeSequentialSlots(
          [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56],
          'B',
          'mcq',
          1,
          () => 'tst2_sci_chemistry',
          'અ) રસાયણવિજ્ઞાન — દ્રવ્ય, પરમાણુ અને અણુ (પ્રશ્ન 41 થી 56) [16 ગુણ]'
        ),
        ...makeSequentialSlots(
          [57, 58, 59, 60, 61, 62, 63, 64],
          'B',
          'mcq',
          1,
          () => 'tst2_sci_biology',
          'બ) જીવવિજ્ઞાન — કોષ, પેશી, સજીવો અને અન્નસ્રોતો (પ્રશ્ન 57 થી 64) [8 ગુણ]'
        ),
        ...makeSequentialSlots(
          [65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76],
          'B',
          'mcq',
          1,
          () => 'tst2_sci_physics',
          'ક) ભૌતિકવિજ્ઞાન — ગતિ, બળ, ગુરુત્વાકર્ષણ અને કાર્ય-ઊર્જા (પ્રશ્ન 65 થી 76) [12 ગુણ]'
        ),
        ...makeSequentialSlots(
          [77, 78, 79, 80],
          'B',
          'mcq',
          1,
          () => 'tst2_sci_biology',
          'બ-2) જીવવિજ્ઞાન અને અન્નસ્રોતોમાં સુધારણા (પ્રશ્ન 77 થી 80) [4 ગુણ]'
        ),
      ],
    },
    {
      id: 'C',
      title: 'વિભાગ – 3 : માનસિક ક્ષમતા (MAT)',
      marksBadge: '[20]',
      instruction:
        'પ્રશ્ન 81 થી 100 : સંખ્યાશ્રેણી (5), માહિતી અર્થઘટન કોષ્ટક/પાઈ-ચાર્ટ (5) અને તાર્કિક કસોટી-કોડિંગ (10) [20 ગુણ]',
      marksPerQuestion: 1,
      customTabSubtitle: 'MAT (20 ગુણ)',
      slots: [
        ...makeSequentialSlots(
          [81, 82, 83, 84, 85],
          'C',
          'mcq',
          1,
          () => 'tst2_mat_series',
          'અ) સંખ્યાશ્રેણી — ખાલી જગ્યા પૂરો (પ્રશ્ન 81 થી 85) [5 ગુણ]'
        ),
        {
          slotKey: 'q86_90',
          questionNumbers: [86, 87, 88, 89, 90],
          label: 'પ્રશ્ન 86–90 (માહિતી અર્થઘટન ડેટા સેટ)',
          section: 'C',
          subGroupHeading:
            'બ) માહિતી અર્થઘટન — નીચે આપેલા કોષ્ટક / પાઈ-ચાર્ટ પરથી 5 પ્રશ્નોના સાચા વિકલ્પ પસંદ કરો. (પ્રશ્ન 86 થી 90) [5 ગુણ]',
          poolId: 'tst2_mat_data',
          format: 'descriptive',
          marks: 5,
          topicHint: 'કોષ્ટક / પાઈ-ચાર્ટ ડેટા સેટ (5 MCQ)',
        },
        ...makeSequentialSlots(
          [91, 92, 93, 94, 95, 96, 97, 98, 99, 100],
          'C',
          'mcq',
          1,
          () => 'tst2_mat_logic',
          'ક) અલગ પડતો વિકલ્પ, સમસંબંધ, કોડિંગ-ડિકોડિંગ અને તાર્કિક શ્રેણી (પ્રશ્ન 91 થી 100) [10 ગુણ]'
        ),
      ],
    },
  ],
};

// ============================================================================
// 6. સંસ્કૃત (17) — સત્તાવાર GSEB બ્લુપ્રિન્ટ (પ્રશ્ન 1 થી 61 • 80 ગુણ)
// ============================================================================
const SANSKRIT_GRAMMAR_SLOTS: Array<{
  num: number;
  poolId: string;
  format: PaperSlotSpec['format'];
  heading: string;
  topicHint: string;
}> = [
  {
    num: 38,
    poolId: 'skt_38',
    format: 'fill_blank',
    heading: 'અધોદત્તસ્ય શબ્દસ્ય સમાનાર્થકં શબ્દં વિકલ્પેભ્યઃ ચિત્વા લિખત। (પ્રશ્ન 38) [1 ગુણ]',
    topicHint: 'સમાનાર્થી શબ્દ',
  },
  {
    num: 39,
    poolId: 'skt_39',
    format: 'fill_blank',
    heading: 'અધોદત્તસ્ય શબ્દસ્ય વિરુદ્ધાર્થકં શબ્દં વિકલ્પેભ્યઃ ચિત્વા લિખત। (પ્રશ્ન 39) [1 ગુણ]',
    topicHint: 'વિરુદ્ધાર્થી શબ્દ',
  },
  {
    num: 40,
    poolId: 'skt_40',
    format: 'fill_blank',
    heading: 'અધોદત્તેભ્યઃ ક્રિયાપદેભ્યઃ વર્તમાનકાલસ્ય રૂપં ચિત્વા લિખત। (પ્રશ્ન 40) [1 ગુણ]',
    topicHint: 'વર્તમાનકાળ ક્રિયાપદ',
  },
  {
    num: 41,
    poolId: 'skt_41',
    format: 'fill_blank',
    heading: 'અધોદત્તેભ્યઃ ક્રિયાપદેભ્યઃ સામાન્ય ભવિષ્યકાલસ્ય રૂપં ચિત્વા લિખત। (પ્રશ્ન 41) [1 ગુણ]',
    topicHint: 'સામાન્ય ભવિષ્યકાળ',
  },
  {
    num: 42,
    poolId: 'skt_42',
    format: 'fill_blank',
    heading: 'અધોદત્તેભ્યઃ ક્રિયાપદેભ્યઃ આજ્ઞાર્થ-અન્યપુરુષસ્ય રૂપં ચિત્વા લિખત। (પ્રશ્ન 42) [1 ગુણ]',
    topicHint: 'આજ્ઞાર્થ અન્યપુરુષ',
  },
  {
    num: 43,
    poolId: 'skt_43',
    format: 'fill_blank',
    heading: 'અધોદત્તેભ્યઃ ક્રિયાપદેભ્યઃ વિધ્યર્થ-અન્યપુરુષસ્ય રૂપં ચિત્વા લિખત। (પ્રશ્ન 43) [1 ગુણ]',
    topicHint: 'વિધ્યર્થ અન્યપુરુષ',
  },
  {
    num: 44,
    poolId: 'skt_44',
    format: 'mcq',
    heading: "અધોદત્તેભ્યઃ વાક્યેભ્યઃ 'સ્મ' પ્રયોગયુક્તં શુદ્ધં વાક્યં ચિત્વા લિખત। (પ્રશ્ન 44) [1 ગુણ]",
    topicHint: "'સ્મ' પ્રયોગ",
  },
  {
    num: 45,
    poolId: 'skt_45',
    format: 'fill_blank',
    heading: 'નામરૂપ પરિચયઃ — વિભક્તિ-વચનાનુસારં રૂપં ચિત્વા લિખત (પુંલ્લિંગ / નપુંસકલિંગ)। (પ્રશ્ન 45) [1 ગુણ]',
    topicHint: 'નામરૂપ (પું./નપું.)',
  },
  {
    num: 46,
    poolId: 'skt_46',
    format: 'fill_blank',
    heading: 'નામરૂપ પરિચયઃ — વિભક્તિ-વચનાનુસારં રૂપં ચિત્વા લિખત (સ્ત્રીલિંગ)। (પ્રશ્ન 46) [1 ગુણ]',
    topicHint: 'નામરૂપ (સ્ત્રીલિંગ)',
  },
  {
    num: 47,
    poolId: 'skt_47',
    format: 'fill_blank',
    heading: 'ઉપપદવિભક્તેઃ પ્રયોગં કૃત્વા રિક્તસ્થાનં પૂરયત। (પ્રશ્ન 47) [1 ગુણ]',
    topicHint: 'ઉપપદવિભક્તિ',
  },
  {
    num: 48,
    poolId: 'skt_48',
    format: 'fill_blank',
    heading: 'પ્રકોષ્ઠાત્ યુક્તં સંખ્યાપદં ચિત્વા રિક્તસ્થાનં પૂરયત। (પ્રશ્ન 48) [1 ગુણ]',
    topicHint: 'સંખ્યાપદ',
  },
  {
    num: 49,
    poolId: 'skt_49',
    format: 'fill_blank',
    heading: 'રેખાંકિતપદસ્ય કૃદન્તપ્રકારં વિકલ્પેભ્યઃ ચિત્વા લિખત। (પ્રશ્ન 49) [1 ગુણ]',
    topicHint: 'કૃદંત પ્રકાર',
  },
  {
    num: 50,
    poolId: 'skt_50',
    format: 'fill_blank',
    heading: 'અધોદત્તસ્ય સન્ધિવિચ્છેદં દત્તેભ્યઃ વિકલ્પેભ્યઃ ચિત્વા લિખત। (પ્રશ્ન 50) [1 ગુણ]',
    topicHint: 'સંધિવિચ્છેદ',
  },
  {
    num: 51,
    poolId: 'skt_51',
    format: 'fill_blank',
    heading: 'અધોદત્તસ્ય સન્ધિયુક્તં પદં દત્તેભ્યઃ વિકલ્પેભ્યઃ ચિત્વા લિખત। (પ્રશ્ન 51) [1 ગુણ]',
    topicHint: 'સંધિયુક્ત પદ',
  },
  {
    num: 52,
    poolId: 'skt_52_53',
    format: 'fill_blank',
    heading: 'અધોદત્તયોઃ સામાસિકપદયોઃ સમાસપ્રકારૌ દત્તેભ્યઃ વિકલ્પેભ્યઃ ચિત્વા લિખત। (પ્રશ્ન 52 થી 53) [2 ગુણ]',
    topicHint: 'સમાસ પ્રકાર 1',
  },
  {
    num: 53,
    poolId: 'skt_52_53',
    format: 'fill_blank',
    heading: '',
    topicHint: 'સમાસ પ્રકાર 2',
  },
];

export const SANSKRIT_BLUEPRINT: PaperBlueprint = {
  subjectId: 'sanskrit',
  subjectCode: '17',
  subjectNameGu: 'સંસ્કૃત',
  subjectShortGu: 'સંસ્કૃત',
  standardLabel: 'ધોરણ - 10',
  totalMarks: 80,
  defaultTime: '3 કલાક',
  generalInstructions: [
    '1. આ પ્રશ્નપત્રમાં કુલ પાંચ વિભાગો (A, B, C, D અને E) અને 61 પ્રશ્નો છે. દરેક વિભાગના 16 ગુણ છે.',
    '2. જમણી બાજુ દર્શાવેલા અંક વિભાગ તથા પ્રશ્નના કુલ ગુણ દર્શાવે છે.',
    '3. નવો વિભાગ નવા પાનાથી લખવો અને પ્રશ્નોના ઉત્તર ક્રમશઃ લખવા.',
    '4. સંસ્કૃત શબ્દો તથા વિસર્ગ-હલન્તનું શુદ્ધ અને સ્પષ્ટ લેખન કરવું.',
  ],
  sections: [
    {
      id: 'A',
      title: 'વિભાગ – A : गद्य विभागः',
      marksBadge: '[16]',
      instruction: 'ગદ્ય વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (પ્રશ્ન 1 થી 11)',
      marksPerQuestion: 2,
      customTabSubtitle: 'ગદ્ય (1–4 ગુણ)',
      slots: [
        ...makeSequentialSlots(
          [1, 2],
          'A',
          'descriptive',
          4,
          () => 'skt_1_2',
          'નીચે આપેલા ગદ્યખંડનો ગુજરાતી ભાષામાં અનુવાદ કરો. (2 માંથી કોઈપણ 1) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [3, 4, 5],
          'A',
          'mcq',
          1,
          () => 'skt_3_5',
          'अधोदत्तानां संस्कृत-प्रश्नानाम् उत्तराणि विकल्पेभ्यः चित्वा संस्कृते लिखत। (3 માંથી કોઈપણ 2) [2 ગુણ]'
        ),
        ...makeSequentialSlots(
          [6, 7, 8],
          'A',
          'descriptive',
          2,
          () => 'skt_6_8',
          'નીચે આપેલા પ્રશ્નોના ઉત્તર ગુજરાતી ભાષામાં લખો. (3 માંથી કોઈપણ 2) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [9, 10],
          'A',
          'descriptive',
          2,
          () => 'skt_9_10',
          'નીચે આપેલા વિષય ઉપર ટૂંકનોંધ લખો. (2 માંથી કોઈપણ 1) [2 ગુણ]'
        ),
        {
          slotKey: 'q11',
          questionNumbers: [11],
          label: 'પ્રશ્ન 11 (ગદ્યખંડ પ્રશ્નો)',
          section: 'A',
          subGroupHeading: 'નીચે આપેલો ગદ્યખંડ વાંચીને પ્રશ્નોના ઉત્તર સંસ્કૃત ભાષામાં લખો. [4 ગુણ]',
          poolId: 'skt_11',
          format: 'descriptive',
          marks: 4,
          topicHint: 'પાઠ્યપુસ્તક ગદ્યખંડ આધારિત 4 સંસ્કૃત પ્રશ્નો',
        },
      ],
    },
    {
      id: 'B',
      title: 'વિભાગ – B : पद्य विभागः',
      marksBadge: '[16]',
      instruction: 'પદ્ય વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (પ્રશ્ન 12 થી 23)',
      marksPerQuestion: 2,
      customTabSubtitle: 'પદ્ય (1–4 ગુણ)',
      slots: [
        ...makeSequentialSlots(
          [12, 13],
          'B',
          'descriptive',
          4,
          () => 'skt_12_13',
          'નીચે આપેલા પદ્યખંડનો ગુજરાતી ભાષામાં અનુવાદ કરો. (2 માંથી કોઈપણ 1) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [14, 15, 16],
          'B',
          'mcq',
          1,
          () => 'skt_14_16',
          'अधोदत्तानां संस्कृत-प्रश्नानाम् उत्तराणि विकल्पेभ्यः चित्वा संस्कृते लिखत। (3 માંથી કોઈપણ 2) [2 ગુણ]'
        ),
        ...makeSequentialSlots(
          [17, 18, 19, 20],
          'B',
          'descriptive',
          2,
          () => 'skt_17_20',
          'નીચે આપેલા પ્રશ્નોના ઉત્તર ગુજરાતી ભાષામાં લખો. (4 માંથી કોઈપણ 3) [6 ગુણ]'
        ),
        ...makeSequentialSlots(
          [21, 22, 23],
          'B',
          'descriptive',
          2,
          () => 'skt_21_23',
          'શ્લોકપૂર્તિ કરો. (3 માંથી કોઈપણ 2) [4 ગુણ]'
        ),
      ],
    },
    {
      id: 'C',
      title: 'વિભાગ – C : नाट्य विभागः',
      marksBadge: '[16]',
      instruction: 'નાટ્ય વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (પ્રશ્ન 24 થી 37)',
      marksPerQuestion: 2,
      customTabSubtitle: 'નાટ્ય (1–4 ગુણ)',
      slots: [
        ...makeSequentialSlots(
          [24, 25],
          'C',
          'descriptive',
          4,
          () => 'skt_24_25',
          'નીચે આપેલા નાટ્યખંડનો ગુજરાતી ભાષામાં અનુવાદ કરો. (2 માંથી કોઈપણ 1) [4 ગુણ]'
        ),
        {
          slotKey: 'q26_28',
          questionNumbers: [26, 27, 28],
          label: 'પ્રશ્ન 26 થી 28 (વાક્ય-વક્તા જોડકાં)',
          section: 'C',
          subGroupHeading: 'अधोदत्तं वाक्यं कः वदति इति लिखत। (3 માંથી કોઈપણ 2) [2 ગુણ]',
          poolId: 'skt_26_28',
          format: 'matching_table',
          marks: 2,
          topicHint: 'નાટ્ય વિભાગ : વાક્ય – વક્તા જોડકાં',
        },
        ...makeSequentialSlots(
          [29, 30, 31],
          'C',
          'descriptive',
          2,
          () => 'skt_29_31',
          'નીચે આપેલા પ્રશ્નોના ઉત્તર ગુજરાતી ભાષામાં લખો. (3 માંથી કોઈપણ 2) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [32, 33, 34],
          'C',
          'descriptive',
          2,
          () => 'skt_32_34',
          'નીચે આપેલા વિષય ઉપર ટૂંકનોંધ લખો. (3 માંથી કોઈપણ 2) [4 ગુણ]'
        ),
        ...makeSequentialSlots(
          [35, 36, 37],
          'C',
          'one_word',
          1,
          () => 'skt_35_37',
          'કૌંસમાં આપેલાં પદોનો ઉપયોગ કરીને સંસ્કૃતમાં વાક્યો બનાવો. (3 માંથી કોઈપણ 2) [2 ગુણ]'
        ),
      ],
    },
    {
      id: 'D',
      title: 'વિભાગ – D : व्याकरण विभागः',
      marksBadge: '[16]',
      instruction: 'વ્યાકરણ વિભાગના તમામ 16 પ્રશ્નોના કૌંસમાંથી સાચો વિકલ્પ પસંદ કરી ઉત્તર લખો. (પ્રશ્ન 38 થી 53 • દરેકનો 1 ગુણ)',
      marksPerQuestion: 1,
      customTabSubtitle: 'વ્યાકરણ (1 ગુણ)',
      slots: SANSKRIT_GRAMMAR_SLOTS.map((item) => ({
        slotKey: `q${item.num}`,
        questionNumbers: [item.num],
        label: `પ્રશ્ન ${item.num}`,
        section: 'D' as const,
        subGroupHeading: item.heading || undefined,
        poolId: item.poolId,
        format: item.format,
        marks: 1,
        topicHint: item.topicHint,
      })),
    },
    {
      id: 'E',
      title: 'વિભાગ – E : संयुक्त विभागः',
      marksBadge: '[16]',
      instruction: 'સંયુક્ત વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (પ્રશ્ન 54 થી 61)',
      marksPerQuestion: 3,
      customTabSubtitle: 'સંયુક્ત (2–4 ગુણ)',
      slots: [
        {
          slotKey: 'q54',
          questionNumbers: [54],
          label: 'પ્રશ્ન 54 (કથાનકક્રમ)',
          section: 'E',
          subGroupHeading: 'નીચે આપેલાં વાક્યો કથાનકક્રમાનુસાર ગોઠવો. [4 ગુણ]',
          poolId: 'skt_54',
          format: 'descriptive',
          marks: 4,
          topicHint: 'વાક્યો યોગ્ય ક્રમમાં ગોઠવો',
        },
        {
          slotKey: 'q55',
          questionNumbers: [55],
          label: 'પ્રશ્ન 55 (અપઠિત ગદ્યખંડ)',
          section: 'E',
          subGroupHeading: 'નીચે આપેલો અપઠિત ગદ્યખંડ વાંચીને પ્રશ્નોના ઉત્તર સંસ્કૃતમાં લખો. [4 ગુણ]',
          poolId: 'skt_55',
          format: 'descriptive',
          marks: 4,
          topicHint: 'અપઠિત સંસ્કૃત ગદ્યખંડ + 4 પ્રશ્નો',
        },
        {
          slotKey: 'q56_58',
          questionNumbers: [56, 57, 58],
          label: 'પ્રશ્ન 56 થી 58 (કર્તા-કૃતિ જોડકાં)',
          section: 'E',
          subGroupHeading: 'कर्ता-कृतीनां योग्यं मेलनं कुरुत। (3 માંથી કોઈપણ 2) [2 ગુણ]',
          poolId: 'skt_56_58',
          format: 'matching_table',
          marks: 2,
          topicHint: 'કર્તા – કૃતિ જોડકાં',
        },
        {
          slotKey: 'q59',
          questionNumbers: [59],
          label: 'પ્રશ્ન 59 (ગદ્યશુદ્ધિ)',
          section: 'E',
          subGroupHeading: 'રેખાંકિત પદોને શુદ્ધ કરીને ગદ્યખંડ ફરીથી લખો. (4 માંથી કોઈપણ 3) [3 ગુણ]',
          poolId: 'skt_59',
          format: 'descriptive',
          marks: 3,
          topicHint: 'અનુસ્વાર અને અનુનાસિક શુદ્ધિ',
        },
        ...makeSequentialSlots(
          [60, 61],
          'E',
          'descriptive',
          3,
          () => 'skt_60_61',
          'નીચે આપેલા શ્લોકનો અનુવાદ કરીને અર્થવિસ્તાર કરો. (2 માંથી કોઈપણ 1) [3 ગુણ]'
        ),
      ],
    },
  ],
};

export const HINDI_BLUEPRINT: PaperBlueprint = {
  subjectId: 'hindi',
  subjectCode: '14',
  subjectNameGu: 'હિન્દી (દ્વિતીય ભાષા)',
  subjectShortGu: 'હિન્દી (SL)',
  standardLabel: 'कक्षा - 10',
  totalMarks: 80,
  defaultTime: '3 घंटे',
  generalInstructions: [
    '1. इस प्रश्नपत्र में कुल चार विभाग (A, B, C और D) तथा 55 प्रश्न हैं। सभी विभाग अनिवार्य हैं।',
    '2. दाईं ओर लिखे अंक प्रत्येक विभाग एवं प्रश्न के पूर्णांक दर्शाते हैं।',
    '3. नया विभाग नए पृष्ठ से प्रारंभ कीजिए तथा प्रश्नों के उत्तर क्रमानुसार लिखिए।',
    '4. वर्तनी, विराम-चिह्नों एवं स्वच्छ-सुंदर लेखन पर विशेष ध्यान दीजिए।',
  ],
  sections: [
    {
      id: 'A',
      title: 'विभाग – A : गद्य विभाग',
      marksBadge: '[18]',
      instruction: 'निम्नलिखित गद्य विभाग के प्रश्नों के निर्देशानुसार उत्तर लिखिए। (प्रश्न 1 से 14)',
      marksPerQuestion: 1,
      customTabSubtitle: 'गद्य (1–3 अंक)',
      slots: [
        ...makeSequentialSlots(
          [1, 2, 3],
          'A',
          'mcq',
          1,
          () => 'hin_1_3',
          'निम्नलिखित प्रश्नों के नीचे दिए गए विकल्पों में से सही विकल्प चुनकर उत्तर लिखिए। [3 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [4, 5, 6],
          'A',
          'fill_blank',
          1,
          () => 'hin_4_6',
          'सही विकल्प चुनकर रिक्त स्थानों की पूर्ति कीजिए। [3 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [7, 8, 9],
          'A',
          'mcq',
          1,
          () => 'hin_7_9',
          'निम्नलिखित विकल्पों में से सही विकल्प चुनकर वाक्य पूर्ण कीजिए। [3 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [10, 11],
          'A',
          'one_word',
          1,
          () => 'hin_10_11',
          'निम्नलिखित प्रश्नों के उत्तर एक-एक वाक्य में लिखिए। [2 अंक]',
          'प्रश्न'
        ),
        {
          slotKey: 'q12_1',
          questionNumbers: [12],
          label: 'प्रश्न 12 (विकल्प 1)',
          section: 'A',
          subGroupHeading: 'निम्नलिखित प्रश्न का उत्तर दो-तीन वाक्यों में लिखिए। (2 में से कोई 1) [2 अंक]',
          poolId: 'hin_12',
          format: 'descriptive',
          marks: 2,
          topicHint: 'दो-तीन वाक्य उत्तर (विकल्प 1)',
        },
        {
          slotKey: 'q12_2',
          questionNumbers: [12],
          label: 'प्रश्न 12 (अथवा - विकल्प 2)',
          section: 'A',
          poolId: 'hin_12',
          format: 'descriptive',
          marks: 2,
          choiceLabel: 'अथवा',
          isOptionalAlternative: true,
          topicHint: 'दो-तीन वाक्य उत्तर (विकल्प 2)',
        },
        {
          slotKey: 'q13_1',
          questionNumbers: [13],
          label: 'प्रश्न 13 (विकल्प 1)',
          section: 'A',
          subGroupHeading: 'निम्नलिखित प्रश्न का उत्तर चार-पाँच वाक्यों में लिखिए। (2 में से कोई 1) [3 अंक]',
          poolId: 'hin_13',
          format: 'descriptive',
          marks: 3,
          topicHint: 'चार-पाँच वाक्य उत्तर (विकल्प 1)',
        },
        {
          slotKey: 'q13_2',
          questionNumbers: [13],
          label: 'प्रश्न 13 (अथवा - विकल्प 2)',
          section: 'A',
          poolId: 'hin_13',
          format: 'descriptive',
          marks: 3,
          choiceLabel: 'अथवा',
          isOptionalAlternative: true,
          topicHint: 'चार-पाँच वाक्य उत्तर (विकल्प 2)',
        },
        {
          slotKey: 'q14_1',
          questionNumbers: [14],
          label: 'प्रश्न 14 (विकल्प 1)',
          section: 'A',
          subGroupHeading: 'निम्नलिखित कथन का आशय स्पष्ट कीजिए। (2 में से कोई 1) [2 अंक]',
          poolId: 'hin_14',
          format: 'descriptive',
          marks: 2,
          topicHint: 'गद्य आशय स्पष्टीकरण (विकल्प 1)',
        },
        {
          slotKey: 'q14_2',
          questionNumbers: [14],
          label: 'प्रश्न 14 (अथवा - विकल्प 2)',
          section: 'A',
          poolId: 'hin_14',
          format: 'descriptive',
          marks: 2,
          choiceLabel: 'अथवा',
          isOptionalAlternative: true,
          topicHint: 'गद्य आशय स्पष्टीकरण (विकल्प 2)',
        },
      ],
    },
    {
      id: 'B',
      title: 'विभाग – B : पद्य विभाग',
      marksBadge: '[18]',
      instruction: 'निम्नलिखित पद्य विभाग के प्रश्नों के निर्देशानुसार उत्तर लिखिए। (प्रश्न 15 से 28)',
      marksPerQuestion: 1,
      customTabSubtitle: 'पद्य (1–3 अंक)',
      slots: [
        ...makeSequentialSlots(
          [15, 16, 17],
          'B',
          'mcq',
          1,
          () => 'hin_15_17',
          'निम्नलिखित प्रश्नों के नीचे दिए गए विकल्पों में से सही विकल्प चुनकर उत्तर लिखिए। [3 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [18, 19, 20],
          'B',
          'fill_blank',
          1,
          () => 'hin_18_20',
          'सही विकल्प चुनकर रिक्त स्थानों की पूर्ति कीजिए। [3 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [21, 22, 23],
          'B',
          'mcq',
          1,
          () => 'hin_21_23',
          'निम्नलिखित विकल्पों में से सही विकल्प चुनकर वाक्य पूर्ण कीजिए। [3 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [24, 25],
          'B',
          'one_word',
          1,
          () => 'hin_24_25',
          'निम्नलिखित प्रश्नों के उत्तर एक-एक वाक्य में लिखिए। [2 अंक]',
          'प्रश्न'
        ),
        {
          slotKey: 'q26_1',
          questionNumbers: [26],
          label: 'प्रश्न 26 (विकल्प 1)',
          section: 'B',
          subGroupHeading: 'निम्नलिखित प्रश्न का उत्तर दो-तीन वाक्यों में लिखिए। (2 में से कोई 1) [2 अंक]',
          poolId: 'hin_26',
          format: 'descriptive',
          marks: 2,
          topicHint: 'पद्य दो-तीन वाक्य उत्तर (विकल्प 1)',
        },
        {
          slotKey: 'q26_2',
          questionNumbers: [26],
          label: 'प्रश्न 26 (अथवा - विकल्प 2)',
          section: 'B',
          poolId: 'hin_26',
          format: 'descriptive',
          marks: 2,
          choiceLabel: 'अथवा',
          isOptionalAlternative: true,
          topicHint: 'पद्य दो-तीन वाक्य उत्तर (विकल्प 2)',
        },
        {
          slotKey: 'q27_1',
          questionNumbers: [27],
          label: 'प्रश्न 27 (विकल्प 1)',
          section: 'B',
          subGroupHeading: 'निम्नलिखित प्रश्न का उत्तर चार-पाँच वाक्यों में लिखिए। (2 में से कोई 1) [3 अंक]',
          poolId: 'hin_27',
          format: 'descriptive',
          marks: 3,
          topicHint: 'पद्य चार-पाँच वाक्य उत्तर (विकल्प 1)',
        },
        {
          slotKey: 'q27_2',
          questionNumbers: [27],
          label: 'प्रश्न 27 (अथवा - विकल्प 2)',
          section: 'B',
          poolId: 'hin_27',
          format: 'descriptive',
          marks: 3,
          choiceLabel: 'अथवा',
          isOptionalAlternative: true,
          topicHint: 'पद्य चार-पाँच वाक्य उत्तर (विकल्प 2)',
        },
        {
          slotKey: 'q28_1',
          questionNumbers: [28],
          label: 'प्रश्न 28 (विकल्प 1)',
          section: 'B',
          subGroupHeading: 'निम्नलिखित पंक्तियों का आशय / भाव स्पष्ट कीजिए। (2 में से कोई 1) [2 अंक]',
          poolId: 'hin_28',
          format: 'descriptive',
          marks: 2,
          topicHint: 'पद्य भाव स्पष्टीकरण (विकल्प 1)',
        },
        {
          slotKey: 'q28_2',
          questionNumbers: [28],
          label: 'प्रश्न 28 (अथवा - विकल्प 2)',
          section: 'B',
          poolId: 'hin_28',
          format: 'descriptive',
          marks: 2,
          choiceLabel: 'अथवा',
          isOptionalAlternative: true,
          topicHint: 'पद्य भाव स्पष्टीकरण (विकल्प 2)',
        },
      ],
    },
    {
      id: 'C',
      title: 'विभाग – C : व्याकरण विभाग',
      marksBadge: '[18]',
      instruction: 'निम्नलिखित व्याकरण के प्रश्नों के निर्देशानुसार उत्तर लिखिए। (प्रश्न 29 से 45)',
      marksPerQuestion: 1,
      customTabSubtitle: 'व्याकरण (1–2 अंक)',
      slots: [
        {
          slotKey: 'q29',
          questionNumbers: [29],
          label: 'प्रश्न 29 (कहावत)',
          section: 'C',
          subGroupHeading: 'निम्नलिखित कहावत का सही अर्थ लिखिए। [1 अंक]',
          poolId: 'hin_29',
          format: 'one_word',
          marks: 1,
          topicHint: 'कहावत का अर्थ',
        },
        {
          slotKey: 'q30',
          questionNumbers: [30],
          label: 'प्रश्न 30 (शब्दसमूह)',
          section: 'C',
          subGroupHeading: 'निम्नलिखित शब्दसमूह के लिए एक शब्द लिखिए। [1 अंक]',
          poolId: 'hin_30',
          format: 'one_word',
          marks: 1,
          topicHint: 'शब्दसमूह के लिए एक शब्द',
        },
        {
          slotKey: 'q31',
          questionNumbers: [31],
          label: 'प्रश्न 31 (संधि-विच्छेद)',
          section: 'C',
          subGroupHeading: 'निम्नलिखित शब्द की संधि छोड़िए (संधि-विच्छेद कीजिए)। [1 अंक]',
          poolId: 'hin_31',
          format: 'one_word',
          marks: 1,
          topicHint: 'संधि-विच्छेद',
        },
        {
          slotKey: 'q32',
          questionNumbers: [32],
          label: 'प्रश्न 32 (संधि जोड़िए)',
          section: 'C',
          subGroupHeading: 'निम्नलिखित शब्द की संधि जोड़िए (संधि कीजिए)। [1 अंक]',
          poolId: 'hin_32',
          format: 'one_word',
          marks: 1,
          topicHint: 'संधि जोड़िए',
        },
        {
          slotKey: 'q33',
          questionNumbers: [33],
          label: 'प्रश्न 33 (मुहावरा)',
          section: 'C',
          subGroupHeading: 'निम्नलिखित मुहावरे का अर्थ देकर वाक्य में प्रयोग कीजिए। [2 अंक]',
          poolId: 'hin_33',
          format: 'descriptive',
          marks: 2,
          topicHint: 'मुहावरे का अर्थ व वाक्य-प्रयोग',
        },
        ...makeSequentialSlots(
          [34, 35],
          'C',
          'one_word',
          1,
          () => 'hin_34_35',
          'निम्नलिखित शब्दों के विरोधी (विलोम) शब्द लिखिए। [2 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [36, 37],
          'C',
          'one_word',
          1,
          () => 'hin_36_37',
          'निम्नलिखित शब्दों के पर्यायवाची (समानार्थी) शब्द लिखिए। [2 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [38, 39],
          'C',
          'one_word',
          1,
          () => 'hin_38_39',
          'निम्नलिखित शब्दों की भाववाचक संज्ञा बनाइए। [2 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [40, 41],
          'C',
          'one_word',
          1,
          () => 'hin_40_41',
          'निम्नलिखित शब्दों के विशेषण बनाइए। [2 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [42, 43],
          'C',
          'one_word',
          1,
          () => 'hin_42_43',
          'निम्नलिखित शब्दों की कर्तृवाचक संज्ञा बनाइए। [2 अंक]',
          'प्रश्न'
        ),
        ...makeSequentialSlots(
          [44, 45],
          'C',
          'one_word',
          1,
          () => 'hin_44_45',
          'निम्नलिखित शब्दों का समास पहचानकर लिखिए। [2 अंक]',
          'प्रश्न'
        ),
      ],
    },
    {
      id: 'D',
      title: 'विभाग – D : लेखन कार्य',
      marksBadge: '[26]',
      instruction: 'निम्नलिखित लेखन कार्य के प्रश्नों के निर्देशानुसार उत्तर लिखिए। (प्रश्न 46 से 55)',
      marksPerQuestion: 5,
      customTabSubtitle: 'लेखन (3–7 अंक)',
      slots: [
        {
          slotKey: 'q46_1',
          questionNumbers: [46],
          label: 'प्रश्न 46 (टिप्पणी - विकल्प 1)',
          section: 'D',
          subGroupHeading: 'निम्नलिखित विषय पर संक्षिप्त टिप्पणी लिखिए। (2 में से कोई 1) [3 अंक]',
          poolId: 'hin_46',
          format: 'descriptive',
          marks: 3,
          topicHint: 'प्रयोजनमूलक टिप्पणी (विकल्प 1)',
        },
        {
          slotKey: 'q46_2',
          questionNumbers: [46],
          label: 'प्रश्न 46 (अथवा - विकल्प 2)',
          section: 'D',
          poolId: 'hin_46',
          format: 'descriptive',
          marks: 3,
          choiceLabel: 'अथवा',
          isOptionalAlternative: true,
          topicHint: 'प्रयोजनमूलक टिप्पणी (विकल्प 2)',
        },
        {
          slotKey: 'q47_52',
          questionNumbers: [47, 48, 49, 50, 51, 52],
          label: 'प्रश्न 47 से 52 (अपठित गद्यांश)',
          section: 'D',
          subGroupHeading: 'निम्नलिखित परिच्छेद को पढ़कर नीचे दिए गए प्रश्नों के उत्तर एक-एक वाक्य में दीजिए। [6 अंक]',
          poolId: 'hin_47_52',
          format: 'descriptive',
          marks: 6,
          topicHint: 'अपठित गद्यांश + 6 प्रश्न (6 अंक)',
        },
        {
          slotKey: 'q53',
          questionNumbers: [53],
          label: 'प्रश्न 53 (पत्र-लेखन)',
          section: 'D',
          subGroupHeading: 'निम्नानुसार पत्र लिखिए। [5 अंक]',
          poolId: 'hin_53',
          format: 'descriptive',
          marks: 5,
          topicHint: 'औपचारिक / अनौपचारिक पत्र (5 अंक)',
        },
        {
          slotKey: 'q54',
          questionNumbers: [54],
          label: 'प्रश्न 54 (कहानी-लेखन)',
          section: 'D',
          subGroupHeading: 'रूपरेखा के आधार पर कहानी लिखकर उचित शीर्षक एवं बोध लिखिए। [5 अंक]',
          poolId: 'hin_54',
          format: 'descriptive',
          marks: 5,
          topicHint: 'कहानी + शीर्षक एवं सीख (5 अंक)',
        },
        {
          slotKey: 'q55_1',
          questionNumbers: [55],
          label: 'प्रश्न 55 (निबंध - विकल्प 1)',
          section: 'D',
          subGroupHeading:
            'निम्नलिखित में से किसी एक विषय पर करीब 150 शब्दों में निबंध लिखिए। (3 में से कोई 1) [7 अंक]',
          poolId: 'hin_55',
          format: 'descriptive',
          marks: 7,
          choiceLabel: '(1)',
          topicHint: 'निबंध-लेखन (विकल्प 1)',
        },
        {
          slotKey: 'q55_2',
          questionNumbers: [55],
          label: 'प्रश्न 55 (निबंध - विकल्प 2)',
          section: 'D',
          poolId: 'hin_55',
          format: 'descriptive',
          marks: 7,
          choiceLabel: '(2)',
          isOptionalAlternative: true,
          topicHint: 'निबंध-लेखन (विकल्प 2)',
        },
        {
          slotKey: 'q55_3',
          questionNumbers: [55],
          label: 'प्रश्न 55 (निबंध - विकल्प 3)',
          section: 'D',
          poolId: 'hin_55',
          format: 'descriptive',
          marks: 7,
          choiceLabel: '(3)',
          isOptionalAlternative: true,
          topicHint: 'निबंध-लेखन (विकल्प 3)',
        },
      ],
    },
  ],
};

export const PAPER_BLUEPRINTS: Record<PaperSubjectId, PaperBlueprint> = {
  maths: MATHS_BLUEPRINT,
  science: SCIENCE_BLUEPRINT,
  social_science: SOCIAL_BLUEPRINT,
  gujarati: GUJARATI_BLUEPRINT,
  english: ENGLISH_BLUEPRINT,
  sanskrit: SANSKRIT_BLUEPRINT,
  hindi: HINDI_BLUEPRINT,
  tst_paper_1: TST_PAPER_1_BLUEPRINT,
  tst_paper_2: TST_PAPER_2_BLUEPRINT,
};

export const STD10_PAPER_SUBJECTS: PaperBlueprint[] = [
  MATHS_BLUEPRINT,
  SCIENCE_BLUEPRINT,
  SOCIAL_BLUEPRINT,
  GUJARATI_BLUEPRINT,
  ENGLISH_BLUEPRINT,
  SANSKRIT_BLUEPRINT,
  HINDI_BLUEPRINT,
];

export const STD9_TST_PAPER_SUBJECTS: PaperBlueprint[] = [
  TST_PAPER_1_BLUEPRINT,
  TST_PAPER_2_BLUEPRINT,
];

export const PAPER_SUBJECT_LIST: PaperBlueprint[] = [
  ...STD10_PAPER_SUBJECTS,
  ...STD9_TST_PAPER_SUBJECTS,
];
