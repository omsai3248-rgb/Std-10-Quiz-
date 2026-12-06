import type { PaperBlueprint, PaperSlotSpec, PaperSubjectId } from './types';

function makeSequentialSlots(
  nums: number[],
  section: 'A' | 'B' | 'C' | 'D',
  format: PaperSlotSpec['format'],
  marks: number,
  poolResolver: (n: number) => string,
  subGroupHeading?: string
): PaperSlotSpec[] {
  return nums.map((n, idx) => ({
    slotKey: `q${n}`,
    questionNumbers: [n],
    label: `પ્રશ્ન ${n}`,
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

export const PAPER_BLUEPRINTS: Record<PaperSubjectId, PaperBlueprint> = {
  maths: MATHS_BLUEPRINT,
  science: SCIENCE_BLUEPRINT,
  social_science: SOCIAL_BLUEPRINT,
};

export const PAPER_SUBJECT_LIST: PaperBlueprint[] = [
  MATHS_BLUEPRINT,
  SCIENCE_BLUEPRINT,
  SOCIAL_BLUEPRINT,
];
