import type { QuizQuestion } from '../types/models';

export interface QuizResponsiveMetrics {
  /** Header bar height in px */
  headerHeightPx: number;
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
  /** Optimal question font size in px — maximized for screen & content length without cutoff */
  questionFontPx: number;
  /** Optimal question line-height multiplier */
  questionLineHeight: number;
  /** Dialogue / matching table font size in px */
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
  /** Whether the screen is a short-height mobile landscape viewport */
  isShortLandscape: boolean;
  /** Whether the screen is a narrow compact mobile viewport (<= 360dp) */
  isNarrowPhone: boolean;
  /** Split cockpit left/right column weights */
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
  useSplitQuizCockpit: boolean;
  isTvOrSmartBoard: boolean;
  question: QuizQuestion;
  hasMatchingTable: boolean;
  isTapFill: boolean;
  isEnglishPlain: boolean;
}

/**
 * Computes responsive typography, card padding, button sizing, and grid layout
 * dynamically from BOTH live screen dimensions (width x height) AND the active
 * question's content complexity — keeping questions as large and readable as
 * possible while guaranteeing zero clipping across all Android phones, foldables,
 * tablets, and Smart Boards in both Portrait and Landscape orientations.
 */
export function computeQuizResponsiveMetrics(
  input: ComputeQuizResponsiveInput
): QuizResponsiveMetrics {
  const w = Math.max(280, input.widthDp || 360);
  const h = Math.max(280, input.heightDp || 640);
  const isLandscape = input.effectiveOrientation === 'landscape';
  const isSplit = input.useSplitQuizCockpit;
  const isTv = input.isTvOrSmartBoard;
  const isNarrowPhone = w <= 360;
  const isShortLandscape = isLandscape && h <= 480;

  // 1. Structural chrome & spacing scale dynamically with width & height
  const headerHeightPx = isTv
    ? 64
    : isShortLandscape
      ? Math.round(clamp(h * 0.125, 46, 52))
      : Math.round(clamp(h * 0.074, 50, 60));

  const containerPadXPx = isTv
    ? 28
    : isSplit
      ? Math.round(clamp(w * 0.024, 12, 24))
      : Math.round(clamp(w * 0.036, 12, 22));

  const containerPadYPx = isTv
    ? 18
    : isShortLandscape
      ? 8
      : Math.round(clamp(h * 0.015, 10, 18));

  const sectionGapPx = isTv
    ? 18
    : isShortLandscape
      ? 8
      : Math.round(clamp(h * 0.016, 10, 16));

  const cardPaddingPx = isTv
    ? 26
    : isShortLandscape
      ? Math.round(clamp(h * 0.034, 12, 16))
      : Math.round(clamp(Math.min(w * 0.048, h * 0.028), 14, 24));

  const cardRadiusPx = isShortLandscape || isNarrowPhone ? 16 : 20;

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
    (input.hasMatchingTable ? 120 : 0);

  // Available reference dimension for the question pane
  const qPaneWidth = isSplit ? w * 0.52 : w - containerPadXPx * 2;
  const qPaneHeight = isSplit ? h - headerHeightPx - 44 : (h - headerHeightPx - 110) * 0.42;

  // Generous viewport-scaled base question font size
  const baseQFont = isTv
    ? clamp(Math.min(w * 0.025, h * 0.044), 24, 34)
    : isSplit
      ? clamp(Math.min(qPaneWidth * 0.062, qPaneHeight * 0.088), 16.5, 28)
      : clamp(Math.min(qPaneWidth * 0.062, h * 0.031), 18, 28);

  // Content-aware boost/dampening so short questions are LARGE and long paragraphs fit cleanly
  const contentFactor =
    contentWeight <= 48
      ? 1.24
      : contentWeight <= 90
        ? 1.12
        : contentWeight <= 150
          ? 1.0
          : contentWeight <= 230
            ? 0.9
            : contentWeight <= 340
              ? 0.82
              : 0.76;

  const minQFont = isTv ? 20 : isShortLandscape ? 15 : 16;
  const maxQFont = isTv ? 40 : isShortLandscape ? 25 : isSplit ? 32 : 31;
  const questionFontPx = roundHalf(clamp(baseQFont * contentFactor, minQFont, maxQFont));

  const questionLineHeight = hasFormula
    ? 1.82
    : input.isEnglishPlain
      ? 1.52
      : 1.68;

  const subTextFontPx = roundHalf(
    clamp(questionFontPx * 0.82, isShortLandscape ? 13 : 13.5, isTv ? 22 : 18)
  );

  // 3. Answer option typography & button sizing
  const opts = input.question.options ?? [];
  const optCount = Math.max(1, opts.length);
  const maxOptLen = opts.reduce((mx, o) => Math.max(mx, o.trim().length), 0);
  const hasAnyOptNewline = opts.some((o) => o.includes('\n'));
  const hasOptFormula = opts.some((o) => /\\frac|\\sqrt|\^|_/.test(o));

  const useTwoColOptions =
    !input.isTapFill &&
    !input.question.graphPattern &&
    !hasAnyOptNewline &&
    ((optCount === 2 && w >= 320 && maxOptLen <= 28) ||
      (optCount === 4 &&
        ((isSplit && qPaneWidth >= 320 && maxOptLen <= 26) ||
          (!isSplit && w >= 380 && maxOptLen <= 16))));

  const baseOptFont = isTv
    ? clamp(w * 0.019, 19, 26)
    : isShortLandscape
      ? clamp(Math.min(w * 0.023, h * 0.044), 14.5, 18.5)
      : clamp(Math.min(w * 0.044, h * 0.024), 15.5, 20.5);

  const optLenFactor =
    maxOptLen <= 14
      ? 1.14
      : maxOptLen <= 32
        ? 1.02
        : maxOptLen <= 68
          ? 0.92
          : maxOptLen <= 115
            ? 0.85
            : 0.8;

  const optionFontPx = roundHalf(
    clamp(
      baseOptFont * optLenFactor,
      isTv ? 18 : 14,
      isTv ? 28 : isShortLandscape ? 21 : 23
    )
  );

  const optionLineHeight = hasOptFormula ? 1.72 : input.isEnglishPlain ? 1.42 : 1.56;

  // Dynamic option button height — taller for 2-option True/False & tall phones, always >= 48px
  const optionMinHeightPx = isTv
    ? optCount === 2
      ? 78
      : 66
    : isShortLandscape
      ? optCount === 2
        ? 58
        : 48
      : optCount === 2
        ? Math.round(clamp(h * 0.085, 58, 76))
        : Math.round(clamp(h * 0.068, 50, 64));

  const optionPadXPx = isTv ? 18 : isShortLandscape || isNarrowPhone ? 12 : 15;
  const optionPadYPx = isTv ? 14 : isShortLandscape ? 8 : Math.round(clamp(h * 0.013, 9, 13));
  const optionGapPx = isTv ? 14 : isShortLandscape ? 8 : Math.round(clamp(h * 0.013, 8, 12));

  const optionBadgeSizePx = isTv
    ? 40
    : isShortLandscape || isNarrowPhone
      ? 30
      : Math.round(clamp(w * 0.082, 32, 38));

  const optionBadgeFontPx = isTv ? 16 : isShortLandscape || isNarrowPhone ? 12.5 : 14;

  // 4. Bottom Action Bar & Graph & Explanation
  const actionButtonHeightPx = isTv
    ? 58
    : isShortLandscape
      ? 48
      : Math.round(clamp(h * 0.064, 48, 56));

  const actionButtonFontPx = isTv
    ? 17
    : isShortLandscape
      ? 14
      : roundHalf(clamp(w * 0.039, 14.5, 16.5));

  const explanationFontPx = roundHalf(
    clamp(optionFontPx * 0.94, 14, isTv ? 21 : 17.5)
  );

  const graphHeightPx = isTv
    ? 220
    : isSplit
      ? Math.round(clamp(h * 0.36, 118, 210))
      : Math.round(clamp(h * 0.22, 132, 196));

  // Give matching tables & tap-to-fill paragraphs slightly more width in split mode
  const preferWiderQuestionPane = input.hasMatchingTable || input.isTapFill || contentWeight > 180;
  const leftPaneColSpan = preferWiderQuestionPane ? 'col-span-7' : 'col-span-6';
  const rightPaneColSpan = preferWiderQuestionPane ? 'col-span-5' : 'col-span-6';

  return {
    headerHeightPx,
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
    isShortLandscape,
    isNarrowPhone,
    leftPaneColSpan,
    rightPaneColSpan,
  };
}
