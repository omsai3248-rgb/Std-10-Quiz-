import type { PaperQuestionItem } from './types';
import { ENGLISH_POOLS_A } from './englishPaperBankA';
import { ENGLISH_POOLS_B } from './englishPaperBankB';
import { ENGLISH_POOLS_C } from './englishPaperBankC';
import { ENGLISH_POOLS_D } from './englishPaperBankD';
import { ENGLISH_POOLS_E } from './englishPaperBankE';

export const ENGLISH_BOOK_POOLS: Record<string, PaperQuestionItem[]> = {
  ...ENGLISH_POOLS_A,
  ...ENGLISH_POOLS_B,
  ...ENGLISH_POOLS_C,
  ...ENGLISH_POOLS_D,
  ...ENGLISH_POOLS_E,
};
