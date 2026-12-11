import type { PaperQuestionItem } from './types';
import { SANSKRIT_VIBHAG_A_POOLS } from './sanskritPaperBankA';
import { SANSKRIT_VIBHAG_B_POOLS } from './sanskritPaperBankB';
import { SANSKRIT_VIBHAG_C_POOLS } from './sanskritPaperBankC';
import { SANSKRIT_VIBHAG_D1_POOLS } from './sanskritPaperBankD1';
import { SANSKRIT_VIBHAG_D2_POOLS } from './sanskritPaperBankD2';
import { SANSKRIT_VIBHAG_E_POOLS } from './sanskritPaperBankE';

// ધોરણ-10 સંસ્કૃત (17) — સંપૂર્ણ 80 ગુણ GSEB પ્રશ્નબેંક (વિભાગ A થી E | પ્રશ્ન 1 થી 61)
export const SANSKRIT_BOOK_POOLS: Record<string, PaperQuestionItem[]> = {
  ...SANSKRIT_VIBHAG_A_POOLS,
  ...SANSKRIT_VIBHAG_B_POOLS,
  ...SANSKRIT_VIBHAG_C_POOLS,
  ...SANSKRIT_VIBHAG_D1_POOLS,
  ...SANSKRIT_VIBHAG_D2_POOLS,
  ...SANSKRIT_VIBHAG_E_POOLS,
};
