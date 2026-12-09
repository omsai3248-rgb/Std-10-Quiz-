import type { PaperQuestionItem } from './types';
import { TST1_GUJARATI_POOLS } from './tstPaper1Gujarati';
import { TST1_ENGLISH_POOLS } from './tstPaper1English';
import { TST1_SOCIAL_GK_POOLS } from './tstPaper1SocialGk';

export const TST1_BOOK_POOLS: Record<string, PaperQuestionItem[]> = {
  ...TST1_GUJARATI_POOLS,
  ...TST1_ENGLISH_POOLS,
  ...TST1_SOCIAL_GK_POOLS,
};
