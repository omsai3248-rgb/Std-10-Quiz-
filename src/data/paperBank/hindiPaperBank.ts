import type { PaperQuestionItem } from './types';
import { HINDI_VIBHAG_A_POOLS } from './hindiPaperBankA';
import { HINDI_VIBHAG_B_POOLS } from './hindiPaperBankB';
import { HINDI_VIBHAG_C_POOLS } from './hindiPaperBankC';
import { HINDI_VIBHAG_D_POOLS } from './hindiPaperBankD';

// ધોરણ-10 હિન્દી (દ્વિતીય ભાષા - 14) — સંપૂર્ણ 80 ગુણ GSEB બોર્ડ બ્લુપ્રિન્ટ પ્રશ્નબેંક (વિભાગ A, B, C અને D | પ્રશ્ન 1 થી 55)
export const HINDI_BOOK_POOLS: Record<string, PaperQuestionItem[]> = {
  ...HINDI_VIBHAG_A_POOLS,
  ...HINDI_VIBHAG_B_POOLS,
  ...HINDI_VIBHAG_C_POOLS,
  ...HINDI_VIBHAG_D_POOLS,
};
