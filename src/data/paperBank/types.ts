export type PaperSubjectId =
  | 'maths'
  | 'science'
  | 'social_science'
  | 'gujarati'
  | 'english'
  | 'sanskrit'
  | 'hindi'
  | 'tst_paper_1'
  | 'tst_paper_2';

export type PaperSectionId = 'A' | 'B' | 'C' | 'D' | 'E';

export type PaperQuestionFormat =
  | 'mcq'
  | 'fill_blank'
  | 'true_false'
  | 'one_word'
  | 'matching_table'
  | 'descriptive'
  | 'map_question';

export interface PaperMatchingTable {
  leftHeader: string;
  rightHeader: string;
  /** Left items labeled sequentially by slot numbers (e.g. Q.1..Q.5 or Q.21..Q.22) */
  leftItems: string[];
  /** Right items with letter labels e.g. "(A) ...", "(a) ..." */
  rightItems: Array<{ label: string; text: string }>;
}

export interface PaperDataTable {
  /** e.g. ["વર્ગ", "0-10", "10-20", ...] */
  rows: string[][];
}

export interface PaperQuestionItem {
  id: string;
  /** Clean question text without trailing year tag */
  text: string;
  /** Optional board exam year tag shown in selector picker (e.g. "March-2024") */
  yearTag?: string;
  /** Chapter name shown ONLY in question picker — NEVER printed inside generated paper */
  chapterName?: string;
  /** Options for MCQ (4) or Fill-in-the-blank (3) */
  options?: string[];
  /** Sub-items like (i), (ii), (iii), (iv) or 4 map locations for Social Q.54 */
  subItems?: string[];
  /** Matching table payload for matching_table slots */
  matchingTable?: PaperMatchingTable;
  /** Frequency/data table payload for Maths Q.45 / Q.51-52 / Science resistivity table */
  dataTable?: PaperDataTable;
  /** Optional static diagram/figure asset URL shown in question picker & printed inside generated paper */
  figureUrl?: string;
  /** Accessible alt text describing the diagram */
  figureAlt?: string;
  /** Preferred max height in A4 points (1pt = 1/72") for balanced proportional sizing in PDF */
  figureMaxHeightPt?: number;
  /** Optional labeled diagram shown FIRST in the Answer Key / Solution (not shown in Question Paper) */
  answerFigureUrl?: string;
  /** Preferred max height in A4 points for the Answer Key solution diagram */
  answerFigureMaxHeightPt?: number;
  /** Verbatim book answer — NEVER shown in question selector or answer-free paper; printed ONLY in Answer Key section when requested */
  answer?: string;
  /** Optional structured table for Answer Key (e.g., 2-column difference tables or Maths statistics step tables) */
  answerTable?: PaperDataTable;
}

export type PaperMode = 'board_80' | 'custom_marks';

export interface CustomPaperSelectionItem {
  poolId: string;
  questionId: string;
  section: PaperSectionId;
  format: PaperQuestionFormat;
  marks: number;
  subGroupHeading?: string;
}

export interface PaperSlotSpec {
  /** Unique slot key e.g. "1", "21_22", "1_5", "25" */
  slotKey: string;
  /** Display question number range in the printed paper, e.g. [1] or [1,2,3,4,5] or [21,22] */
  questionNumbers: number[];
  /** Label shown in selector e.g. "પ્રશ્ન 1" or "પ્રશ્ન 1 થી 5 (જોડકાં)" */
  label: string;
  /** Section A / B / C / D / E */
  section: PaperSectionId;
  /** Sub-group instruction heading printed before the first slot of this sub-group */
  subGroupHeading?: string;
  /** Book pool ID in the subject bank (shared for paired book chapters like "25_26") */
  poolId: string;
  /** Format for rendering */
  format: PaperQuestionFormat;
  /** Marks for this slot (1, 2, 3, 4, or 5 for Q.1-5 matching block) */
  marks: number;
  /** Short chapter/topic hint shown in selector */
  topicHint?: string;
  /** Optional choice separator/marker printed before or as prefix of this slot (e.g., 'અથવા', 'OR', '(1)', '(2)', '(3)') */
  choiceLabel?: string;
  /** True when this slot is an alternative option for the same question number so marks aren't double-counted */
  isOptionalAlternative?: boolean;
}

export interface PaperSectionSpec {
  id: PaperSectionId;
  title: string;
  marksBadge: string;
  instruction: string;
  marksPerQuestion: number;
  customTabSubtitle?: string;
  slots: PaperSlotSpec[];
}

export interface PaperBlueprint {
  subjectId: PaperSubjectId;
  subjectCode: string;
  subjectNameGu: string;
  subjectShortGu: string;
  standardLabel: string;
  standardGroup?: 'std10' | 'std9_tst';
  totalMarks: number;
  defaultTime: string;
  generalInstructions: string[];
  sections: PaperSectionSpec[];
}

export interface PaperMetadata {
  schoolName: string;
  examName: string;
  examDate: string;
  examTime: string;
  standardLabel: string;
  totalMarks: string;
  showYearTags: boolean;
  layoutColumns?: 1 | 2;
}

export interface SubjectPaperBank {
  subjectId: PaperSubjectId;
  pools: Record<string, PaperQuestionItem[]>;
}

export interface SavedGeneratedPaper {
  id: string;
  userId: string;
  subjectId: PaperSubjectId;
  mode: PaperMode;
  totalMarks: number;
  questionCount: number;
  metadata: PaperMetadata;
  selections: Record<string, string>;
  customItems: CustomPaperSelectionItem[];
  createdAtMs: number;
  updatedAtMs: number;
}

