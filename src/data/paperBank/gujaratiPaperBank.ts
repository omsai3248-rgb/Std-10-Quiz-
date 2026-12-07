import type { PaperQuestionItem } from './types';
import { GUJARATI_VIBHAG_A_POOLS } from './gujaratiPaperBankA';
import { GUJARATI_VIBHAG_B_POOLS } from './gujaratiPaperBankB';
import { GUJARATI_VIBHAG_C1_POOLS } from './gujaratiPaperBankC1';
import { GUJARATI_VIBHAG_C2_POOLS } from './gujaratiPaperBankC2';
import { GUJARATI_VIBHAG_D_POOLS } from './gujaratiPaperBankD';

export const GUJARATI_BOOK_POOLS: Record<string, PaperQuestionItem[]> = {
  ...GUJARATI_VIBHAG_A_POOLS,
  ...GUJARATI_VIBHAG_B_POOLS,
  ...GUJARATI_VIBHAG_C1_POOLS,
  ...GUJARATI_VIBHAG_C2_POOLS,
  ...GUJARATI_VIBHAG_D_POOLS,
};
