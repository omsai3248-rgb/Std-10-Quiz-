import type { QuizQuestion } from '../types/models';

export interface QuizResponsiveMetrics {
  /** Header bar height in px */
  headerHeightPx: number;
  /** Maximum centered stage width in px so header, question, options, and footer align */
  stageMaxWidthPx: number;
  /** Main container horizontal padding in px */
  containerPadXPx: number;
  /** Main container vertical padding in px */
  containerPadYPx: number;
  /** Gap between major quiz sections in px */
  sectionGapPx: number;
  /** Question card inner padding in px */
  cardPaddingPx: number;
  /** Question card border radius in px */
  cardRadiusPx: number;
  /** Optimal question font size in px — large and prominent on Smart Boards & Tablets without clipping */
  questionFontPx: number;
  /** Optimal question line-height multiplier */
  questionLineHeight: number;
  /** Dialogue / matching table / data table font size in px */
  subTextFontPx: number;
  /** Answer option font size in px */
  optionFontPx: number;
  /** Answer option line-height multiplier */
  optionLineHeight: number;
  /** Minimum height of each option button in px (always >= 48px touch target) */
  optionMinHeightPx: number;
  /** Horizontal & vertical padding of each option button */
  optionPadXPx: number;
  optionPadYPx: number;
  /** Gap between answer option buttons */
  optionGapPx: number;
  /** Option letter badge (A/B/C/D) diameter in px */
  optionBadgeSizePx: number;
  /** Option letter badge font size in px */
  optionBadgeFontPx: number;
  /** Bottom navigation action button height in px (always >= 48px) */
  actionButtonHeightPx: number;
  /** Bottom navigation button font size in px */
  actionButtonFontPx: number;
  /** Explanation text font size in px */
  explanationFontPx: number;
  /** Polynomial graph SVG height in px */
  graphHeightPx: number;
  /** Whether answer options should render in a crisp 2-column grid */
  useTwoColOptions: boolean;
  /** Whether 3-option word chips have enough width to sit cleanly in 3 columns without cutting words */
  useThreeColOptions: boolean;
  /** Whether the screen is a short-height mobile landscape viewport */
  isShortLandscape: boolean;
  /** Whether the screen is a narrow compact mobile viewport (<= 360dp) */
  isNarrowPhone: boolean;
  /** Split cockpit left/right column weights (used on compact landscape phones / foldables) */
  leftPaneColSpan: string;
  rightPaneColSpan: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function roundHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

export interface ComputeQuizResponsiveInput {
  widthDp: number;
  heightDp: number;
  effectiveOrientation: 'portrait' | 'landscape';
  /** True only when actually rendering left/right side-by-side split (short landscape phones / foldable book) */
  useSplitQuizCockpit: boolean;
  /** True on Smart Boards, Android TVs, large touchscreens, and desktop monitors */
  isTvOrSmartBoard: boolean;
  /** True on Tablets and Smart Boards where Question sits full-width on TOP and Options neatly BELOW */
  isTabletOrBoard: boolean;
  question: QuizQuestion;
  hasMatchingTable: boolean;
  isTapFill: boolean;
  isEnglishPlain: boolean;
}

/**
 * Computes responsive typography, card padding, button sizing, and grid layout
 * dynamically from BOTH live screen dimensions (width x height) AND the active
 * question's content complexity.
 *
 * - On Smart Boards & Tablets: Full-width TOP Question Card with LARGE bold letters
 *   and neatly aligned BOTTOM options grid (zero word clipping or hyphen splits).
 * - On Compact Landscape Phones: Side-by-side split cockpit to prevent vertical overflow.
 * - On Mobile Portrait Phones: Clean full-screen vertical layout.
 */
export function computeQuizResponsiveMetrics(
  input: ComputeQuizResponsiveInput
): QuizResponsiveMetrics {
  const w = Math.max(280, input.widthDp || 360);
  const h = Math.max(280, input.heightDp || 640);
  const isLandscape = input.effectiveOrientation === 'landscape';
  const isSplit = input.useSplitQuizCockpit;
  const isTv = input.isTvOrSmartBoard;
  const isBoardOrTab = input.isTabletOrBoard;
  const isTabletOnly = isBoardOrTab && !isTv;
  const isNarrowPhone = w <= 360;
  const isShortLandscape = isLandscape && h <= 480;

  // 1. Structural chrome & stage width
  const stageMaxWidthPx = isTv
    ? 1320
    : isTabletOnly
      ? 1040
      : isSplit
        ? 1120
        : 780;

  const headerHeightPx = isTv
    ? 66
    : isTabletOnly
      ? 60
      : isShortLandscape
        ? Math.round(clamp(h * 0.125, 46, 52))
        : Math.round(clamp(h * 0.074, 50, 60));

  const containerPadXPx = isTv
    ? 32
    : isTabletOnly
      ? Math.round(clamp(w * 0.032, 20, 32))
      : isSplit
        ? Math.round(clamp(w * 0.024, 12, 22))
        : Math.round(clamp(w * 0.036, 12, 22));

  const containerPadYPx = isTv
    ? 18
    : isTabletOnly
      ? 14
      : isShortLandscape
        ? 8
        : Math.round(clamp(h * 0.015, 10, 18));

  const sectionGapPx = isTv
    ? 22
    : isTabletOnly
      ? 18
      : isShortLandscape
        ? 8
        : Math.round(clamp(h * 0.016, 10, 16));

  const cardPaddingPx = isTv
    ? 30
    : isTabletOnly
      ? Math.round(clamp(Math.min(w * 0.03, h * 0.034), 20, 28))
      : isShortLandscape
        ? Math.round(clamp(h * 0.034, 12, 16))
        : Math.round(clamp(Math.min(w * 0.048, h * 0.028), 14, 24));

  const cardRadiusPx = isTv ? 24 : isTabletOnly ? 22 : isShortLandscape || isNarrowPhone ? 16 : 20;

  // 2. Estimate question content weight (length, line breaks, visual blocks)
  const rawQText = input.question.questionText || '';
  const cleanQText = rawQText.replace(/\[\[\/?u\]\]/g, '').replace(/\{\{\d+\}\}/g, '_____');
  const qLineBreaks = (cleanQText.match(/\n/g) || []).length;
  const dialogueChars = (input.question.dialogueLines ?? []).reduce(
    (sum, line) => sum + line.speaker.length + line.text.length + 18,
    0
  );
  const hasFormula = /\\frac|\\sqrt|\^|_|\//.test(rawQText);
  const contentWeight =
    cleanQText.length +
    qLineBreaks * 26 +
    dialogueChars * 0.85 +
    (input.question.graphPattern ? 110 : 0) +
    (input.question.dataTable ? 115 : 0) +
    (input.hasMatchingTable ? 120 : 0);

  // Available reference width for the question pane
  const effectiveStageW = Math.min(w - containerPadXPx * 2, stageMaxWidthPx);
  const qPaneWidth = isSplit ? effectiveStageW * 0.52 : effectiveStageW;
  const qPaneHeight = isSplit
    ? h - headerHeightPx - 44
    : (h - headerHeightPx - 120) * (isBoardOrTab ? 0.46 : 0.42);

  // Large, classroom-legible question typography on Smart Boards & Tablets (full-width top card!)
  const baseQFont = isTv
    ? clamp(Math.min(qPaneWidth * 0.033, h * 0.055), 30, 42)
    : isTabletOnly
      ? clamp(Math.min(qPaneWidth * 0.034, h * 0.044), 24, 33)
      : isSplit
        ? clamp(Math.min(qPaneWidth * 0.06, qPaneHeight * 0.088), 16.5, 26)
        : clamp(Math.min(qPaneWidth * 0.062, h * 0.031), 18, 28);

  // Content-aware boost/dampening so short/standard questions are BIG and long passages stay clean
  const contentFactor =
    contentWeight <= 48
      ? 1.22
      : contentWeight <= 95
        ? 1.12
        : contentWeight <= 165
          ? 1.0
          : contentWeight <= 250
            ? 0.9
            : contentWeight <= 360
              ? 0.82
              : 0.74;

  const minQFont = isTv ? 23 : isTabletOnly ? 19 : isShortLandscape ? 15 : 16;
  const maxQFont = isTv ? 46 : isTabletOnly ? 37 : isShortLandscape ? 24 : isSplit ? 30 : 31;
  const questionFontPx = roundHalf(clamp(baseQFont * contentFactor, minQFont, maxQFont));

  const questionLineHeight = hasFormula
    ? 1.84
    : input.isEnglishPlain
      ? 1.54
      : 1.72;

  const subTextFontPx = roundHalf(
    clamp(
      questionFontPx * (isBoardOrTab ? 0.76 : 0.82),
      isTv ? 18 : isTabletOnly ? 15.5 : isShortLandscape ? 13 : 13.5,
      isTv ? 25 : isTabletOnly ? 21 : 18
    )
  );

  // 3. Answer option typography & neatly structured grid layout
  const opts = input.question.options ?? [];
  const optCount = Math.max(1, opts.length);
  const maxOptLen = opts.reduce((mx, o) => Math.max(mx, o.trim().length), 0);
  const hasAnyOptNewline = opts.some((o) => o.includes('\n'));
  const hasOptFormula = opts.some((o) => /\\frac|\\sqrt|\^|_/.test(o));

  // Estimate option font size first so column count decisions guarantee zero cramped wrapping
  const baseOptFont = isTv
    ? clamp(Math.min(effectiveStageW * 0.022, h * 0.034), 22, 28)
    : isTabletOnly
      ? clamp(Math.min(effectiveStageW * 0.025, h * 0.03), 18.5, 24)
      : isShortLandscape
        ? clamp(Math.min(w * 0.023, h * 0.044), 14.5, 18.5)
        : clamp(Math.min(w * 0.044, h * 0.024), 15.5, 20.5);

  const optLenFactor =
    maxOptLen <= 16
      ? 1.12
      : maxOptLen <= 34
        ? 1.02
        : maxOptLen <= 68
          ? 0.93
          : maxOptLen <= 115
            ? 0.86
            : 0.82;

  const optionFontPx = roundHalf(
    clamp(
      baseOptFont * optLenFactor,
      isTv ? 19 : isTabletOnly ? 16.5 : 14,
      isTv ? 30 : isTabletOnly ? 25 : isShortLandscape ? 20 : 23
    )
  );

  const optionLineHeight = hasOptFormula ? 1.74 : input.isEnglishPlain ? 1.46 : 1.62;

  // Smart 2-column grid for 4 MCQs / 2 T-F options — ONLY when each column has ample room for whole words
  const useTwoColOptions =
    !input.isTapFill &&
    !input.question.graphPattern &&
    !hasAnyOptNewline &&
    ((optCount === 2 && effectiveStageW >= 320 && maxOptLen <= 30) ||
      (optCount === 4 &&
        (isTv
          ? effectiveStageW >= 780 && maxOptLen <= 46
          : isTabletOnly
            ? (effectiveStageW >= 720 && maxOptLen <= 34) ||
              (effectiveStageW >= 560 && maxOptLen <= 22)
            : isSplit
              ? qPaneWidth >= 320 && maxOptLen <= 22
              : effectiveStageW >= 400 && maxOptLen <= 14)));

  // Smart 3-column grid for 3-option word chips (Fill-Blank / Short Answer) — guaranteed no word cut-off
  const useThreeColOptions =
    !hasAnyOptNewline &&
    optCount === 3 &&
    (isTv
      ? effectiveStageW >= 760 && maxOptLen <= 26
      : isTabletOnly
        ? effectiveStageW >= 620 && maxOptLen <= 20
        : effectiveStageW >= 380 && maxOptLen <= 12);

  // Generous touch targets (always >= 48px, larger on Smart Boards & Tablets)
  const optionMinHeightPx = isTv
    ? optCount === 2
      ? 84
      : 72
    : isTabletOnly
      ? optCount === 2
        ? 72
        : 62
      : isShortLandscape
        ? optCount === 2
          ? 58
          : 48
        : optCount === 2
          ? Math.round(clamp(h * 0.085, 58, 76))
          : Math.round(clamp(h * 0.068, 50, 64));

  const optionPadXPx = isTv ? 22 : isTabletOnly ? 18 : isShortLandscape || isNarrowPhone ? 12 : 15;
  const optionPadYPx = isTv
    ? 16
    : isTabletOnly
      ? 13
      : isShortLandscape
        ? 8
        : Math.round(clamp(h * 0.013, 9, 13));
  const optionGapPx = isTv
    ? 16
    : isTabletOnly
      ? 14
      : isShortLandscape
        ? 8
        : Math.round(clamp(h * 0.013, 8, 12));

  const optionBadgeSizePx = isTv
    ? 44
    : isTabletOnly
      ? 38
      : isShortLandscape || isNarrowPhone
        ? 30
        : Math.round(clamp(w * 0.082, 32, 38));

  const optionBadgeFontPx = isTv
    ? 18
    : isTabletOnly
      ? 16
      : isShortLandscape || isNarrowPhone
        ? 12.5
        : 14;

  // 4. Bottom Action Bar & Graph & Explanation
  const actionButtonHeightPx = isTv
    ? 62
    : isTabletOnly
      ? 56
      : isShortLandscape
        ? 48
        : Math.round(clamp(h * 0.064, 48, 56));

  const actionButtonFontPx = isTv
    ? 19
    : isTabletOnly
      ? 17
      : isShortLandscape
        ? 14
        : roundHalf(clamp(w * 0.039, 14.5, 16.5));

  const explanationFontPx = roundHalf(
    clamp(optionFontPx * 0.92, isTv ? 18 : isTabletOnly ? 16 : 14, isTv ? 23 : isTabletOnly ? 19.5 : 17.5)
  );

  const graphHeightPx = isTv
    ? 230
    : isTabletOnly
      ? 205
      : isSplit
        ? Math.round(clamp(h * 0.36, 118, 210))
        : Math.round(clamp(h * 0.22, 132, 196));

  // Give matching tables & tap-to-fill paragraphs slightly more width when in compact landscape split mode
  const preferWiderQuestionPane = input.hasMatchingTable || input.isTapFill || contentWeight > 180;
  const leftPaneColSpan = preferWiderQuestionPane ? 'col-span-7' : 'col-span-6';
  const rightPaneColSpan = preferWiderQuestionPane ? 'col-span-5' : 'col-span-6';

  return {
    headerHeightPx,
    stageMaxWidthPx,
    containerPadXPx,
    containerPadYPx,
    sectionGapPx,
    cardPaddingPx,
    cardRadiusPx,
    questionFontPx,
    questionLineHeight,
    subTextFontPx,
    optionFontPx,
    optionLineHeight,
    optionMinHeightPx,
    optionPadXPx,
    optionPadYPx,
    optionGapPx,
    optionBadgeSizePx,
    optionBadgeFontPx,
    actionButtonHeightPx,
    actionButtonFontPx,
    explanationFontPx,
    graphHeightPx,
    useTwoColOptions,
    useThreeColOptions,
    isShortLandscape,
    isNarrowPhone,
    leftPaneColSpan,
    rightPaneColSpan,
  };
}
