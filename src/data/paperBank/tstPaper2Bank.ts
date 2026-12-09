import type { PaperQuestionItem } from './types';
import { TST2_MATHS_POOLS } from './tstPaper2Maths';
import { TST2_SCIENCE_POOLS } from './tstPaper2Science';
import { TST2_MAT_POOLS } from './tstPaper2Mat';

export const TST2_BOOK_POOLS: Record<string, PaperQuestionItem[]> = {
  ...TST2_MATHS_POOLS,
  ...TST2_SCIENCE_POOLS,
  ...TST2_MAT_POOLS,
};
