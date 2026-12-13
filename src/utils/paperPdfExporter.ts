import { jsPDF } from 'jspdf';
import type {
  CustomPaperSelectionItem,
  PaperBlueprint,
  PaperDataTable,
  PaperMatchingTable,
  PaperMetadata,
  PaperMode,
  PaperQuestionFormat,
  PaperQuestionItem,
  PaperSectionId,
  PaperSectionSpec,
  PaperSlotSpec,
  SubjectPaperBank,
} from '../data/paperBank/types';
import {
  drawMeasuredRichLine,
  GUJARATI_FONT_FAMILY,
  measureRichNodes,
  parseRichNodes,
  wrapRichParagraph,
  type MeasuredRichLine,
} from './paperMathRenderer';
import { drawAnnotatedIndiaMapOnCanvas } from './indiaMapPlotter';

const INDIA_MAP_BLANK_URL = '/paper-figures/ss_india_map_book_blank.png';
const PAPER_BRAND_LOGO_URL = '/images/ic_paper_logo.png';
export const QUICK_QUIZ_APP_DOWNLOAD_URL =
  'https://github.com/omsai3248-rgb/Std-10-Quiz-/releases/latest/download/Quick-Quiz-Latest.apk';

// A4 geometry in PostScript points (1pt = 1/72 inch; A4 = 210mm x 297mm)
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const PDF_SCALE = 2.5; // 180 DPI canvas: razor-sharp Gujarati & equation printing
const PREVIEW_SCALE = 1.45; // Fast crisp WYSIWYG A4 preview thumbnails

const MARGIN_X = 20;
const MARGIN_TOP = 18;
const MARGIN_BOTTOM = 22;
const COL_GAP = 14;
const FULL_CONTENT_W = A4_WIDTH_PT - MARGIN_X * 2; // 555.28pt
const FOOTER_Y = A4_HEIGHT_PT - 13;
const MAX_CONTENT_Y = A4_HEIGHT_PT - MARGIN_BOTTOM - 6;

const BODY_PT = 11; // Strict user spec: 11pt Anek Gujarati for Question Paper
const BODY_LINE_H = 14.3; // Crisp Gujarati matra & equation spacing
const ANS_PT = 10; // Clean textbook Answer Key size (2-column compact & readable)
const ANS_LINE_H = 13.4;

export type PaperBuildInput =
  | {
      mode: 'board_80';
      selections: Record<string, string>;
    }
  | {
      mode: 'custom_marks';
      customItems: CustomPaperSelectionItem[];
    };

export interface GeneratedPaperPdfResult {
  fileName: string;
  pageCount: number;
  totalMarks: number;
  questionCount: number;
  dataUrl: string;
  blob: Blob;
}

export interface RenderedPaperPreviewResult {
  pageDataUrls: string[];
  pageCount: number;
  totalMarks: number;
  questionCount: number;
}

export interface ResolvedRenderItem {
  slot: PaperSlotSpec;
  question: PaperQuestionItem;
  subGroupHeading?: string;
}

export interface ResolvedRenderSection {
  id: PaperSectionId;
  title: string;
  marksBadge: string;
  instruction: string;
  marksPerQuestion: number;
  sectionMarks: number;
  items: ResolvedRenderItem[];
}

export interface ResolvedPaperPlan {
  mode: PaperMode;
  totalMarks: number;
  questionCount: number;
  generalInstructions: string[];
  sections: ResolvedRenderSection[];
}

const SECTION_ORDER: PaperSectionId[] = ['A', 'B', 'C', 'D', 'E'];

const CUSTOM_SUBGROUP_HEADINGS: Partial<Record<PaperQuestionFormat, string>> = {
  matching_table: '• યોગ્ય જોડકાં જોડો :',
  mcq: '• નીચે આપેલા વિધાનો માટે યોગ્ય વિકલ્પ પસંદ કરી જવાબ લખો :',
  fill_blank: '• નીચે આપેલી ખાલી જગ્યા યોગ્ય વિકલ્પ પસંદ કરી પૂરો :',
  true_false: '• નીચે આપેલા વિધાનો ખરાં છે કે ખોટાં તે જણાવો :',
  one_word: '• નીચે આપેલા પ્રશ્નોના એક શબ્દ કે એક વાક્યમાં જવાબ લખો :',
};

const CUSTOM_SECTION_TITLES: Record<PaperSectionId, string> = {
  A: 'વિભાગ – A',
  B: 'વિભાગ – B',
  C: 'વિભાગ – C',
  D: 'વિભાગ – D',
  E: 'વિભાગ – E',
};

function getCustomSectionInstruction(
  sectionId: PaperSectionId,
  sectionMarks: number,
  subjectId?: PaperBlueprint['subjectId']
): string {
  if (subjectId === 'english') {
    switch (sectionId) {
      case 'A':
        return `Prose Comprehension, Short Note & True / False. (Total ${sectionMarks} Marks)`;
      case 'B':
        return `Poem, Supplementary Reading, Data & Dialogue Comprehension. (Total ${sectionMarks} Marks)`;
      case 'C':
        return `Language Functions & Vocabulary. (Total ${sectionMarks} Marks)`;
      case 'D':
        return `Grammar — Indirect Speech, Conjunctions, Editing, Do as Directed & Wh-Questions. (Total ${sectionMarks} Marks)`;
      case 'E':
        return `Writing — Paragraph, Email / Report & Picture Description. (Total ${sectionMarks} Marks)`;
    }
  }
  if (subjectId === 'gujarati') {
    switch (sectionId) {
      case 'A':
        return `ગદ્ય વિભાગ : નીચે આપેલા પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (કુલ ${sectionMarks} ગુણ)`;
      case 'B':
        return `પદ્ય વિભાગ : નીચે આપેલા પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (કુલ ${sectionMarks} ગુણ)`;
      case 'C':
        return `વ્યાકરણ વિભાગ : નીચે આપેલા વ્યાકરણના પ્રશ્નોના માગ્યા મુજબ ઉત્તર લખો. (દરેકનો 1 ગુણ • કુલ ${sectionMarks} ગુણ)`;
      case 'D':
      case 'E':
        return `લેખન વિભાગ : નીચે આપેલા લેખન વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (કુલ ${sectionMarks} ગુણ)`;
    }
  }
  if (subjectId === 'sanskrit') {
    switch (sectionId) {
      case 'A':
        return `विभाग – A (गद्य विभागः) : નીચે આપેલા ગદ્ય વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (કુલ ${sectionMarks} ગુણ)`;
      case 'B':
        return `विभाग – B (पद्य विभागः) : નીચે આપેલા પદ્ય વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (કુલ ${sectionMarks} ગુણ)`;
      case 'C':
        return `विभाग – C (नाट्य विभागः) : નીચે આપેલા નાટ્ય વિભાગના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (કુલ ${sectionMarks} ગુણ)`;
      case 'D':
        return `विभाग – D (व्याकरण विभागः) : નીચે આપેલા વ્યાકરણના પ્રશ્નોના સૂચના મુજબ ઉત્તર લખો. (દરેકનો 1 ગુણ • કુલ ${sectionMarks} ગુણ)`;
      case 'E':
        return `विभाग – E (संयुक्त विभागः) : કથાનકક્રમ, અપઠિત ગદ્ય, કર્તા-કૃતિ, ગદ્યશુદ્ધિ અને અર્થવિસ્તાર. (કુલ ${sectionMarks} ગુણ)`;
    }
  }
  if (subjectId === 'hindi') {
    switch (sectionId) {
      case 'A':
        return `विभाग – A (गद्य विभाग) : नीचे दिए गए गद्य प्रश्नों के निर्देशानुसार उत्तर लिखिए। (कुल ${sectionMarks} अंक)`;
      case 'B':
        return `विभाग – B (पद्य विभाग) : नीचे दिए गए पद्य प्रश्नों के निर्देशानुसार उत्तर लिखिए। (कुल ${sectionMarks} अंक)`;
      case 'C':
        return `विभाग – C (व्याकरण विभाग) : नीचे दिए गए व्याकरण के प्रश्नों के सूचनानुसार उत्तर लिखिए। (कुल ${sectionMarks} अंक)`;
      case 'D':
      case 'E':
        return `विभाग – D (लेखन कार्य) : टिप्पणी, गद्यांश पर आधारित प्रश्न, पत्र लेखन, कहानी लेखन और निबंध लेखन। (कुल ${sectionMarks} अंक)`;
    }
  }
  if (subjectId === 'tst_paper_1') {
    switch (sectionId) {
      case 'A':
        return `વિભાગ – 1 : ગુજરાતી — નીચે આપેલા પ્રશ્નોના સાચા વિકલ્પ પસંદ કરો. (કુલ ${sectionMarks} ગુણ)`;
      case 'B':
        return `વિભાગ – 2 : English — Choose the correct options. (Total ${sectionMarks} Marks)`;
      case 'C':
        return `વિભાગ – 3 : સામાજિક વિજ્ઞાન (ધોરણ 9) — સાચા વિકલ્પ પસંદ કરો. (કુલ ${sectionMarks} ગુણ)`;
      case 'D':
      case 'E':
        return `વિભાગ – 4 : સામાન્ય જ્ઞાન (GK & Current Affairs) — સાચા વિકલ્પ પસંદ કરો. (કુલ ${sectionMarks} ગુણ)`;
    }
  }
  if (subjectId === 'tst_paper_2') {
    switch (sectionId) {
      case 'A':
        return `વિભાગ – 1 : ગણિત (ધોરણ 9) — સાચા વિકલ્પ પસંદ કરો. (કુલ ${sectionMarks} ગુણ)`;
      case 'B':
        return `વિભાગ – 2 : વિજ્ઞાન (ધોરણ 9) — સાચા વિકલ્પ પસંદ કરો. (કુલ ${sectionMarks} ગુણ)`;
      case 'C':
        return `વિભાગ – 3 : માનસિક યોગ્યતા અને તાર્કિક કસોટી — સાચા વિકલ્પ પસંદ કરો. (કુલ ${sectionMarks} ગુણ)`;
      case 'D':
      case 'E':
        return `વિભાગ – 4 : સંખ્યા શ્રેણી અને ગાણિતિક તર્ક — સાચા વિકલ્પ પસંદ કરો. (કુલ ${sectionMarks} ગુણ)`;
    }
  }
  switch (sectionId) {
    case 'A':
      return `નીચે આપેલા હેતુલક્ષી પ્રશ્નોના સૂચના મુજબ જવાબ લખો. (કુલ ${sectionMarks} ગુણ)`;
    case 'B':
      return `નીચે આપેલા પ્રશ્નોના ટૂંકમાં જવાબ આપો. (દરેકના 2 ગુણ • કુલ ${sectionMarks} ગુણ)`;
    case 'C':
      return `નીચે આપેલા પ્રશ્નોના માગ્યા મુજબ જવાબ આપો. (દરેકના 3 ગુણ • કુલ ${sectionMarks} ગુણ)`;
    case 'D':
    case 'E':
      return `નીચે આપેલા પ્રશ્નોના સવિસ્તાર જવાબ આપો. (દરેકના 4 ગુણ • કુલ ${sectionMarks} ગુણ)`;
  }
}

export function resolvePaperLayout(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  input: PaperBuildInput
): ResolvedPaperPlan {
  if (input.mode === 'board_80') {
    const sections: ResolvedRenderSection[] = blueprint.sections.map((section) => {
      const items: ResolvedRenderItem[] = [];
      let secMarks = 0;
      for (const slot of section.slots) {
        const pool = bank.pools[slot.poolId] ?? [];
        const selectedId = input.selections[slot.slotKey];
        const question = pool.find((q) => q.id === selectedId) ?? pool[0];
        if (!question) continue;
        items.push({
          slot,
          question,
          subGroupHeading: slot.subGroupHeading,
        });
        if (!slot.isOptionalAlternative) {
          secMarks += slot.marks;
        }
      }
      return {
        id: section.id,
        title: section.title,
        marksBadge: section.marksBadge,
        instruction: section.instruction,
        marksPerQuestion: section.marksPerQuestion,
        sectionMarks: secMarks,
        items,
      };
    });

    const maxQ = blueprint.sections
      .flatMap((s) => s.slots)
      .flatMap((sl) => sl.questionNumbers)
      .reduce((acc, n) => Math.max(acc, n), 0);

    return {
      mode: 'board_80',
      totalMarks: blueprint.totalMarks,
      questionCount: maxQ || 54,
      generalInstructions: [],
      sections,
    };
  }

  // Custom Marks mode: preserve canonical blueprint pool order within each Vibhag
  const poolOrderMap = new Map<string, number>();
  let orderCounter = 0;
  for (const sec of blueprint.sections) {
    for (const sl of sec.slots) {
      if (!poolOrderMap.has(sl.poolId)) {
        poolOrderMap.set(sl.poolId, orderCounter++);
      }
    }
  }

  const sections: ResolvedRenderSection[] = [];
  let runningQNum = 1;
  let totalMarks = 0;

  for (const sectionId of SECTION_ORDER) {
    const bpSec = blueprint.sections.find((s) => s.id === sectionId);
    const rawItems = input.customItems
      .map((item, originalIdx) => ({ item, originalIdx }))
      .filter(({ item }) => item.section === sectionId)
      .sort((a, b) => {
        const oa = poolOrderMap.get(a.item.poolId) ?? 999;
        const ob = poolOrderMap.get(b.item.poolId) ?? 999;
        return oa !== ob ? oa - ob : a.originalIdx - b.originalIdx;
      });

    if (rawItems.length === 0) continue;

    const resolvedItems: ResolvedRenderItem[] = [];
    let sectionMarks = 0;

    rawItems.forEach(({ item }, idx) => {
      const pool = bank.pools[item.poolId] ?? [];
      const question = pool.find((q) => q.id === item.questionId);
      if (!question) return;

      const isMultiSubPool =
        item.poolId.startsWith('eng_') ||
        item.poolId.startsWith('tst1_') ||
        item.poolId.startsWith('tst2_');
      const span =
        item.format === 'matching_table' &&
        question.matchingTable &&
        question.matchingTable.leftItems.length > 0
          ? question.matchingTable.leftItems.length
          : isMultiSubPool && question.subItems && question.subItems.length > 1
            ? question.subItems.length
            : 1;

      const questionNumbers = Array.from({ length: span }, (_, i) => runningQNum + i);
      runningQNum += span;

      const itemMarks =
        item.marks > 0 ? item.marks : span > 1 ? span : (bpSec?.marksPerQuestion ?? 1);
      sectionMarks += itemMarks;

      const bpPoolSlot = bpSec?.slots.find((sl) => sl.poolId === item.poolId);
      const subGroupHeading =
        blueprint.subjectId === 'gujarati' ||
        blueprint.subjectId === 'english' ||
        blueprint.subjectId === 'hindi' ||
        blueprint.subjectId === 'sanskrit' ||
        blueprint.subjectId === 'tst_paper_1' ||
        blueprint.subjectId === 'tst_paper_2'
          ? item.subGroupHeading ??
            bpPoolSlot?.subGroupHeading ??
            (bpPoolSlot?.topicHint ? `• ${bpPoolSlot.topicHint} :` : undefined)
          : sectionId === 'A'
            ? CUSTOM_SUBGROUP_HEADINGS[item.format]
            : undefined;

      const syntheticSlot: PaperSlotSpec = {
        slotKey: `custom_${sectionId}_${idx}_${item.questionId}`,
        questionNumbers,
        label:
          blueprint.subjectId === 'english'
            ? questionNumbers.length === 1
              ? `Q. ${questionNumbers[0]}`
              : `Q. ${questionNumbers[0]} to ${questionNumbers[questionNumbers.length - 1]}`
            : questionNumbers.length === 1
              ? `પ્રશ્ન ${questionNumbers[0]}`
              : `પ્રશ્ન ${questionNumbers[0]} થી ${questionNumbers[questionNumbers.length - 1]}`,
        section: sectionId,
        subGroupHeading,
        poolId: item.poolId,
        format: item.format,
        marks: itemMarks,
      };

      resolvedItems.push({
        slot: syntheticSlot,
        question,
        subGroupHeading,
      });
    });

    if (resolvedItems.length === 0) continue;

    totalMarks += sectionMarks;
    sections.push({
      id: sectionId,
      title: bpSec?.title ?? CUSTOM_SECTION_TITLES[sectionId],
      marksBadge: `[${sectionMarks}]`,
      instruction: getCustomSectionInstruction(sectionId, sectionMarks, blueprint.subjectId),
      marksPerQuestion: bpSec?.marksPerQuestion ?? 1,
      sectionMarks,
      items: resolvedItems,
    });
  }

  const questionCount = Math.max(0, runningQNum - 1);

  return {
    mode: 'custom_marks',
    totalMarks,
    questionCount,
    generalInstructions: [],
    sections,
  };
}

export function formatSlotNumberLabel(slot: PaperSlotSpec): string {
  if (slot.questionNumbers.length === 0) return slot.label;
  if (slot.questionNumbers.length === 1) return `${slot.questionNumbers[0]}.`;
  const first = slot.questionNumbers[0];
  const last = slot.questionNumbers[slot.questionNumbers.length - 1];
  return `${first}–${last}.`;
}

export function formatSubjectDisplayTitle(blueprint: PaperBlueprint): string {
  return `${blueprint.subjectNameGu} (${blueprint.subjectCode})`;
}

// Note: Intentionally NEVER prints question.chapterName — chapters are selector-only.
export function formatQuestionPrompt(
  slot: PaperSlotSpec,
  question: PaperQuestionItem,
  showYearTags: boolean
): string {
  let base = question.text.trim();
  if (
    slot.format === 'fill_blank' &&
    question.options &&
    question.options.length > 0 &&
    !base.includes(`(${question.options[0]}`)
  ) {
    base = `${base}  (${question.options.join(', ')})`;
  }
  if (showYearTags && question.yearTag) {
    base = `${base}  [${question.yearTag}]`;
  }
  return base;
}

function setFontScaled(
  ctx: CanvasRenderingContext2D,
  scale: number,
  sizePt: number,
  weight: 400 | 500 | 600 | 700 | 800 = 400
): void {
  ctx.font = `${weight} ${sizePt * scale}px ${GUJARATI_FONT_FAMILY}`;
}

async function ensureAnekGujaratiFontLoaded(scale: number): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.all([
      document.fonts.load(`400 ${BODY_PT * scale}px "Anek Gujarati"`),
      document.fonts.load(`600 ${BODY_PT * scale}px "Anek Gujarati"`),
      document.fonts.load(`700 ${BODY_PT * scale}px "Anek Gujarati"`),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed with whatever font weights are available
  }
}

const figureImageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadFigureImage(url: string): Promise<HTMLImageElement | null> {
  const cached = figureImageCache.get(url);
  if (cached) return cached;
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => {
      figureImageCache.delete(url);
      resolve(null);
    };
    img.src = url;
  });
  figureImageCache.set(url, promise);
  return promise;
}

async function preloadPlanFigures(
  plan: ResolvedPaperPlan,
  includeAnswers = false
): Promise<Map<string, HTMLImageElement>> {
  const urls = new Set<string>();
  for (const section of plan.sections) {
    for (const item of section.items) {
      // Never load or show India map inside the Question Paper; maps belong exclusively in the Answer Key.
      if (item.slot.format !== 'map_question' && item.question.figureUrl) {
        urls.add(item.question.figureUrl);
      }
      if (includeAnswers && item.question.answerFigureUrl) {
        urls.add(item.question.answerFigureUrl);
      }
      if (includeAnswers && item.slot.format === 'map_question') {
        urls.add(item.question.answerFigureUrl || INDIA_MAP_BLANK_URL);
      }
    }
  }
  urls.add(PAPER_BRAND_LOGO_URL);
  const map = new Map<string, HTMLImageElement>();

  await Promise.all(
    Array.from(urls).map(async (url) => {
      const img = await loadFigureImage(url);
      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        map.set(url, img);
      }
    })
  );
  return map;
}

function formatDateDisplay(rawDate: string): string {
  const trimmed = rawDate.trim();
  if (!trimmed) return '____/____/20____';
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  return trimmed;
}

function sanitizeFileName(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 64);
}

function formatLeftMatchCell(raw: string, qNum?: number): string {
  const clean = raw.trim();
  if (!clean) return '';
  if (qNum === undefined) return clean;
  if (/^\d+\s*[.)]/.test(clean)) return clean;
  return `${qNum}. ${clean}`;
}

interface RichMcqLayout {
  mode: '1row' | '2row' | '4row';
  rows: Array<Array<{ lines: MeasuredRichLine[]; rowH: number }>>;
  colWidthPt: number;
  heightPt: number;
}

function measureRichMcqLayout(
  ctx: CanvasRenderingContext2D,
  scale: number,
  options: string[],
  availW: number,
  sizePt: number,
  lineH: number
): RichMcqLayout {
  const labels = ['(A)', '(B)', '(C)', '(D)'];
  const formatted = options
    .slice(0, 4)
    .map((opt, idx) => `${labels[idx] ?? `(${idx + 1})`} ${opt}`);

  const singleMetrics = formatted.map((str) => {
    const nodes = parseRichNodes(str);
    const m = measureRichNodes(ctx, scale, nodes, sizePt, 400);
    const h = Math.max(lineH, m.ascentPt + m.descentPt + 2.5);
    return {
      line: { nodes, widthPt: m.widthPt, ascentPt: m.ascentPt, descentPt: m.descentPt, heightPt: h },
      widthPt: m.widthPt,
      h,
    };
  });

  if (formatted.length === 4) {
    const col4 = (availW - 12) / 4;
    if (singleMetrics.every((m) => m.widthPt <= col4)) {
      const rowH = Math.max(...singleMetrics.map((m) => m.h));
      return {
        mode: '1row',
        rows: [singleMetrics.map((m) => ({ lines: [m.line], rowH }))],
        colWidthPt: availW / 4,
        heightPt: rowH,
      };
    }

    const col2 = (availW - 8) / 2;
    if (singleMetrics.every((m) => m.widthPt <= col2)) {
      const r0H = Math.max(singleMetrics[0].h, singleMetrics[1].h);
      const r1H = Math.max(singleMetrics[2].h, singleMetrics[3].h);
      return {
        mode: '2row',
        rows: [
          [
            { lines: [singleMetrics[0].line], rowH: r0H },
            { lines: [singleMetrics[1].line], rowH: r0H },
          ],
          [
            { lines: [singleMetrics[2].line], rowH: r1H },
            { lines: [singleMetrics[3].line], rowH: r1H },
          ],
        ],
        colWidthPt: availW / 2,
        heightPt: r0H + r1H,
      };
    }
  }

  const rows: Array<Array<{ lines: MeasuredRichLine[]; rowH: number }>> = [];
  let totalH = 0;
  for (const item of formatted) {
    const lines = wrapRichParagraph(ctx, scale, item, availW, availW, sizePt, lineH, 400);
    const h = lines.reduce((acc, ln) => acc + ln.heightPt, 0);
    rows.push([{ lines, rowH: h }]);
    totalH += h;
  }
  return {
    mode: '4row',
    rows,
    colWidthPt: availW,
    heightPt: totalH,
  };
}

interface MeasuredRichMatchingTable {
  rowHeights: number[];
  leftLines: MeasuredRichLine[][];
  rightLines: MeasuredRichLine[][];
  leftColW: number;
  rightColW: number;
  headerH: number;
  totalH: number;
  fontSizePt: number;
}

function measureRichMatchingTable(
  ctx: CanvasRenderingContext2D,
  scale: number,
  slot: PaperSlotSpec,
  table: PaperMatchingTable,
  tableW: number,
  fontSizePt: number,
  baseLineH: number
): MeasuredRichMatchingTable {
  const leftColW = tableW * 0.46;
  const rightColW = tableW * 0.54;
  const padX = 4.5;
  const padY = 2.6;
  const rowCount = Math.max(table.leftItems.length, table.rightItems.length);

  const leftLines: MeasuredRichLine[][] = [];
  const rightLines: MeasuredRichLine[][] = [];
  const rowHeights: number[] = [];

  for (let i = 0; i < rowCount; i++) {
    const lRaw = table.leftItems[i] ?? '';
    const lText = formatLeftMatchCell(lRaw, slot.questionNumbers[i]);
    const rObj = table.rightItems[i];
    const rText = rObj ? `${rObj.label} ${rObj.text}`.trim() : '';

    const lWrapped = lText
      ? wrapRichParagraph(ctx, scale, lText, leftColW - padX * 2, leftColW - padX * 2, fontSizePt, baseLineH, 400)
      : [];
    const rWrapped = rText
      ? wrapRichParagraph(ctx, scale, rText, rightColW - padX * 2, rightColW - padX * 2, fontSizePt, baseLineH, 400)
      : [];

    leftLines.push(lWrapped);
    rightLines.push(rWrapped);
    const lH = lWrapped.reduce((s, l) => s + l.heightPt, 0) || baseLineH;
    const rH = rWrapped.reduce((s, l) => s + l.heightPt, 0) || baseLineH;
    rowHeights.push(Math.max(lH, rH) + padY * 2);
  }

  const headerH = baseLineH + padY * 2;
  const totalH = headerH + rowHeights.reduce((acc, h) => acc + h, 0) + 3;
  return { rowHeights, leftLines, rightLines, leftColW, rightColW, headerH, totalH, fontSizePt };
}

interface MeasuredRichDataTable {
  colWidths: number[];
  rowHeights: number[];
  cellLines: MeasuredRichLine[][][];
  totalH: number;
  fontSizePt: number;
  headerRowOnly: boolean;
}

// Automatically transpose wide 2-row frequency tables (> 6 cols) into clean vertical 2-column tables inside 2-column A4 mode!
function normalizeTableForWidth(table: PaperDataTable, tableW: number): { rows: string[][]; headerRowOnly: boolean } {
  const rows = table.rows;
  if (rows.length === 2 && rows[0].length > 6 && tableW < 340) {
    const numCols = Math.max(rows[0].length, rows[1].length);
    const transposed: string[][] = [];
    for (let c = 0; c < numCols; c++) {
      transposed.push([rows[0][c] ?? '', rows[1][c] ?? '']);
    }
    return { rows: transposed, headerRowOnly: true };
  }
  // 2-column comparison tables (e.g. તફાવત) or vertical statistics tables have row 0 as header only
  const headerRowOnly = rows.length >= 3;
  return { rows, headerRowOnly };
}

function measureRichDataTable(
  ctx: CanvasRenderingContext2D,
  scale: number,
  table: PaperDataTable,
  tableW: number,
  fontSizePt: number,
  baseLineH: number
): MeasuredRichDataTable {
  const { rows: allRows, headerRowOnly } = normalizeTableForWidth(table, tableW);
  const numCols = Math.max(...allRows.map((r) => r.length), 1);

  let colWidths: number[];
  if (numCols === 2) {
    colWidths = [tableW * 0.5, tableW * 0.5];
  } else if (headerRowOnly) {
    // Vertical stats table (e.g., વર્ગ | f_i | x_i | u_i | f_i u_i): first col slightly wider
    const firstW = Math.min(tableW * 0.30, 78);
    const restW = (tableW - firstW) / (numCols - 1);
    colWidths = Array.from({ length: numCols }, (_, i) => (i === 0 ? firstW : restW));
  } else {
    // Horizontal compact table (<= 6 cols)
    const firstW = Math.min(tableW * 0.28, 86);
    const restW = (tableW - firstW) / (numCols - 1);
    colWidths = Array.from({ length: numCols }, (_, i) => (i === 0 ? firstW : restW));
  }

  const padX = 3.5;
  const padY = 2.4;
  const cellLines: MeasuredRichLine[][][] = [];
  const rowHeights: number[] = [];

  allRows.forEach((row, rIdx) => {
    const isHeaderRow = rIdx === 0;
    const wrappedRow: MeasuredRichLine[][] = [];
    let maxH = baseLineH;
    for (let c = 0; c < numCols; c++) {
      const txt = row[c] ?? '';
      const weight: 400 | 700 = isHeaderRow || (!headerRowOnly && c === 0) ? 700 : 400;
      const cellW = Math.max(18, colWidths[c] - padX * 2);
      const lines = wrapRichParagraph(ctx, scale, txt, cellW, cellW, fontSizePt, baseLineH, weight);
      wrappedRow.push(lines);
      const h = lines.reduce((s, ln) => s + ln.heightPt, 0);
      if (h > maxH) maxH = h;
    }
    cellLines.push(wrappedRow);
    rowHeights.push(maxH + padY * 2);
  });

  return {
    colWidths,
    rowHeights,
    cellLines,
    totalH: rowHeights.reduce((a, b) => a + b, 0) + 3,
    fontSizePt,
    headerRowOnly,
  };
}

interface ParsedAnswerParagraph {
  kind: 'heading' | 'bullet' | 'step' | 'normal';
  marker?: string;
  body: string;
}

const HEADING_LINE_RE =
  /^(?:ઉકેલ(?:\s*\([^)]+\))?|પક્ષ|સાધ્ય|સાબિતી|જવાબ|નોંધ|નિષ્કર્ષ|વ્યાખ્યા|હેતુ|સાધનો અને પદાર્થો|પદ્ધતિ|અવલોકન|નિર્ણય|તફાવત|From|To|Subject|Date|Note|Moral|Title|Heading|Conclusion)\s*[:：]/;

function classifyAnswerLine(rawLine: string): ParsedAnswerParagraph {
  const trimmed = rawLine.trim();
  if (!trimmed) return { kind: 'normal', body: '' };

  if (HEADING_LINE_RE.test(trimmed)) {
    return { kind: 'heading', body: trimmed };
  }

  const bulletMatch = /^([•→])\s*(.*)$/.exec(trimmed);
  if (bulletMatch) {
    return { kind: 'bullet', marker: bulletMatch[1], body: bulletMatch[2].trim() };
  }

  const subStepMatch = /^(\([ivxa-d0-9]+\)|[a-d]\)|[૧-૯૦]+\)|[1-9]\))\s+(.*)$/.exec(trimmed);
  if (subStepMatch) {
    return { kind: 'step', marker: subStepMatch[1], body: subStepMatch[2].trim() };
  }

  return { kind: 'normal', body: trimmed };
}

class A4CanvasPager {
  readonly scale: number;
  readonly columns: 1 | 2;
  readonly colW: number;
  readonly canvasW: number;
  readonly canvasH: number;
  pages: HTMLCanvasElement[] = [];
  pageColTopY: number[] = [];
  pageMaxY: number[] = [];
  pageHasRightCol: boolean[] = [];
  pageIsFullWidth: boolean[] = [];
  lastPageDividerStopY?: number;
  appLinkHotspot: {
    pageIdx: number;
    xPt: number;
    yPt: number;
    wPt: number;
    hPt: number;
    url: string;
  } | null = null;
  ctx!: CanvasRenderingContext2D;
  col = 0; // 0 = left (or single), 1 = right
  colTopY = MARGIN_TOP;
  y = MARGIN_TOP;

  constructor(scale = PDF_SCALE, columns: 1 | 2 = 2) {
    this.scale = scale;
    this.columns = columns;
    this.colW = columns === 2 ? (FULL_CONTENT_W - COL_GAP) / 2 : FULL_CONTENT_W;
    this.canvasW = Math.round(A4_WIDTH_PT * scale);
    this.canvasH = Math.round(A4_HEIGHT_PT * scale);
    this.newPage();
  }

  private pt(val: number): number {
    return val * this.scale;
  }

  private trackY(): void {
    const idx = this.pages.length - 1;
    if (idx >= 0) {
      if (this.y > (this.pageMaxY[idx] ?? 0)) {
        this.pageMaxY[idx] = Math.min(this.y, MAX_CONTENT_Y);
      }
      if (this.col === 1) {
        this.pageHasRightCol[idx] = true;
      }
    }
  }

  get colX(): number {
    if (this.columns === 1 || this.col === 0) return MARGIN_X;
    return MARGIN_X + this.colW + COL_GAP;
  }

  newPage(): void {
    this.trackY();
    const canvas = document.createElement('canvas');
    canvas.width = this.canvasW;
    canvas.height = this.canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, this.canvasW, this.canvasH);
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0F172A';
    this.pages.push(canvas);
    this.pageColTopY.push(MARGIN_TOP);
    this.pageMaxY.push(MARGIN_TOP);
    this.pageHasRightCol.push(false);
    this.pageIsFullWidth.push(false);
    this.ctx = ctx;
    this.col = 0;
    this.colTopY = MARGIN_TOP;
    this.y = MARGIN_TOP;
  }

  beginColumnsBelowCurrentY(): void {
    this.trackY();
    this.col = 0;
    this.colTopY = this.y;
    if (this.pageColTopY.length > 0) {
      this.pageColTopY[this.pageColTopY.length - 1] = this.colTopY;
    }
  }

  nextColumnOrPage(): void {
    this.trackY();
    if (this.columns === 2 && this.col === 0) {
      this.col = 1;
      this.y = this.colTopY;
      const idx = this.pages.length - 1;
      if (idx >= 0) this.pageHasRightCol[idx] = true;
    } else {
      this.newPage();
    }
  }

  ensureSpace(requiredPt: number): void {
    if (this.y + requiredPt > MAX_CONTENT_Y && this.y > this.colTopY + 4) {
      this.nextColumnOrPage();
    }
  }

  drawPlainTextLine(
    text: string,
    xPt: number,
    yPt: number,
    sizePt = BODY_PT,
    weight: 400 | 500 | 600 | 700 | 800 = 400,
    color = '#0F172A',
    align: CanvasTextAlign = 'left'
  ): void {
    const ctx = this.ctx;
    setFontScaled(ctx, this.scale, sizePt, weight);
    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    ctx.textAlign = align;
    ctx.fillText(text, this.pt(xPt), this.pt(yPt));
    ctx.textAlign = 'left';
  }

  // Full-width professional exam paper header box on Page 1
  drawHeader(
    blueprint: PaperBlueprint,
    metadata: PaperMetadata,
    resolvedMarks: number
  ): void {
    const ctx = this.ctx;
    const isEnglish = blueprint.subjectId === 'english';
    const isTst = blueprint.subjectId === 'tst_paper_1' || blueprint.subjectId === 'tst_paper_2';
    const schoolName =
      metadata.schoolName.trim() ||
      (isEnglish
        ? 'Gujarat Secondary and Higher Secondary Education Board, Gandhinagar'
        : isTst
          ? 'રાજ્ય પરીક્ષા બોર્ડ (SEB), ગાંધીનગર — પ્રખરતા શોધ કસોટી (TST — ધોરણ 9)'
          : 'ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ, ગાંધીનગર');
    const examName =
      metadata.examName.trim() ||
      (isEnglish
        ? `Annual / Prelim Examination — ${blueprint.standardLabel}`
        : isTst
          ? `${blueprint.subjectShortGu} — પ્રેક્ટિસ પ્રશ્નપત્ર`
          : `વાર્ષિક / પ્રિલિમ પરીક્ષા — ${blueprint.standardLabel}`);
    const subjectLine = isEnglish
      ? `Subject : ${formatSubjectDisplayTitle(blueprint)}`
      : `વિષય : ${formatSubjectDisplayTitle(blueprint)}`;
    const dateLine = isEnglish
      ? `Date : ${formatDateDisplay(metadata.examDate)}`
      : `તારીખ : ${formatDateDisplay(metadata.examDate)}`;
    const timeLine = isEnglish
      ? `Time : ${metadata.examTime.trim() || blueprint.defaultTime}`
      : `સમય : ${metadata.examTime.trim() || blueprint.defaultTime}`;
    const marksLine = isEnglish
      ? `Total Marks : ${resolvedMarks}`
      : `કુલ ગુણ : ${resolvedMarks}`;

    const schoolLines = wrapRichParagraph(ctx, this.scale, schoolName, FULL_CONTENT_W - 18, FULL_CONTENT_W - 18, 12.5, 15.5, 700);
    const examLines = wrapRichParagraph(ctx, this.scale, examName, FULL_CONTENT_W - 18, FULL_CONTENT_W - 18, 11, 14.2, 700);

    const boxTop = this.y;
    const padY = 5.5;
    const headerContentH =
      padY +
      schoolLines.reduce((s, l) => s + l.heightPt, 0) +
      examLines.reduce((s, l) => s + l.heightPt, 0) +
      5 +
      13.6 * 2 +
      padY;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(FULL_CONTENT_W), this.pt(headerContentH));
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = this.pt(1.1);
    ctx.strokeRect(
      this.pt(MARGIN_X),
      this.pt(boxTop),
      this.pt(FULL_CONTENT_W),
      this.pt(headerContentH)
    );

    let cy = boxTop + padY;
    for (const line of schoolLines) {
      drawMeasuredRichLine(ctx, this.scale, line, A4_WIDTH_PT / 2, cy, 12.5, 700, '#0F172A', 'center');
      cy += line.heightPt;
    }
    for (const line of examLines) {
      drawMeasuredRichLine(ctx, this.scale, line, A4_WIDTH_PT / 2, cy, 11, 700, '#1E293B', 'center');
      cy += line.heightPt;
    }

    cy += 1.5;
    ctx.beginPath();
    ctx.moveTo(this.pt(MARGIN_X + 6), this.pt(cy));
    ctx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X - 6), this.pt(cy));
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = this.pt(0.6);
    ctx.stroke();
    cy += 3.5;

    this.drawPlainTextLine(subjectLine, MARGIN_X + 8, cy, 10.5, 700, '#0F172A', 'left');
    this.drawPlainTextLine(marksLine, A4_WIDTH_PT - MARGIN_X - 8, cy, 10.5, 700, '#0F172A', 'right');
    cy += 13.6;

    this.drawPlainTextLine(dateLine, MARGIN_X + 8, cy, 10.5, 600, '#0F172A', 'left');
    this.drawPlainTextLine(timeLine, A4_WIDTH_PT - MARGIN_X - 8, cy, 10.5, 600, '#0F172A', 'right');

    this.y = boxTop + headerContentH + 6;
    this.beginColumnsBelowCurrentY();
  }

  // Full-width compact General Instructions box on Page 1
  drawGeneralInstructions(instructions: string[], isEnglish = false): void {
    if (instructions.length === 0) return;
    const ctx = this.ctx;
    const instPt = 9.5;
    const instLineH = 12.4;

    // Combine compactly into a clean box above the 2 columns
    const wrappedBullets = instructions.map((inst) =>
      wrapRichParagraph(ctx, this.scale, inst, FULL_CONTENT_W - 14, FULL_CONTENT_W - 14, instPt, instLineH, 400)
    );
    const totalTextH = wrappedBullets.reduce(
      (acc, lines) => acc + lines.reduce((s, l) => s + l.heightPt, 0),
      0
    );
    const boxH = 4 + instLineH + totalTextH + 4;
    const boxTop = this.y;

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(FULL_CONTENT_W), this.pt(boxH));
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = this.pt(0.6);
    ctx.strokeRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(FULL_CONTENT_W), this.pt(boxH));

    let cy = boxTop + 4;
    this.drawPlainTextLine(
      isEnglish ? 'Instructions :' : 'સૂચનાઓ :',
      MARGIN_X + 7,
      cy,
      instPt,
      700,
      '#0F172A'
    );
    cy += instLineH;

    for (const lines of wrappedBullets) {
      for (const line of lines) {
        drawMeasuredRichLine(ctx, this.scale, line, MARGIN_X + 7, cy, instPt, 400, '#1E293B');
        cy += line.heightPt;
      }
    }

    this.y = boxTop + boxH + 6;
    this.beginColumnsBelowCurrentY();
  }

  measureGroupHeadingHeight(heading: string): number {
    const hPt = this.columns === 2 ? 10 : BODY_PT;
    const hLineH = this.columns === 2 ? 13 : BODY_LINE_H;
    const lines = wrapRichParagraph(
      this.ctx,
      this.scale,
      heading,
      this.colW - 2,
      this.colW - 2,
      hPt,
      hLineH,
      700
    );
    return 2 + lines.reduce((s, l) => s + l.heightPt, 0) + 1;
  }

  private measureSlotQuestionInternal(
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    showYearTags: boolean,
    figureImages?: Map<string, HTMLImageElement>
  ) {
    const isOrChoice =
      slot.choiceLabel === 'OR' || slot.choiceLabel === 'અથવા' || slot.choiceLabel === 'अथवा';
    const measureCtx = this.ctx;
    const qPt = BODY_PT;
    const qLineH = BODY_LINE_H;
    const prefix = isOrChoice
      ? ''
      : slot.choiceLabel && slot.isOptionalAlternative
        ? slot.choiceLabel
        : formatSlotNumberLabel(slot);
    setFontScaled(measureCtx, this.scale, qPt, 700);
    const prefixW = prefix ? measureCtx.measureText(prefix).width / this.scale : 0;
    const indentPt = Math.max(19, Math.ceil(prefixW + 4));
    const textW = this.colW - indentPt;

    const rawPromptText = formatQuestionPrompt(slot, question, showYearTags);
    const promptText =
      slot.choiceLabel && !isOrChoice && !slot.isOptionalAlternative
        ? `${slot.choiceLabel} ${rawPromptText}`
        : rawPromptText;
    const promptParagraphs = promptText
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    const promptLines: MeasuredRichLine[] =
      promptParagraphs.length > 0
        ? promptParagraphs.flatMap((para) =>
            wrapRichParagraph(measureCtx, this.scale, para, textW, textW, qPt, qLineH, 400)
          )
        : [];
    const promptH = promptLines.reduce((s, l) => s + l.heightPt, 0);
    let blockH = promptH;

    let figureBox: { img: HTMLImageElement; wPt: number; hPt: number } | null = null;
    if (slot.format !== 'map_question' && question.figureUrl && figureImages) {
      const loadedImg = figureImages.get(question.figureUrl);
      if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
        const colMaxWPt = textW - 4;
        const baseMaxH = question.figureMaxHeightPt;
        const isCompactMcq = baseMaxH !== undefined && baseMaxH <= 75;
        const pxToPt = this.columns === 2 ? 0.38 : 0.48;
        const naturalCapWPt = loadedImg.naturalWidth * pxToPt;
        const targetMaxWPt = isCompactMcq
          ? colMaxWPt
          : Math.min(colMaxWPt, this.columns === 2 ? colMaxWPt : 400, Math.max(88, naturalCapWPt));
        const maxColAvailH = MAX_CONTENT_Y - MARGIN_TOP - 24;
        const targetMaxHPt = isCompactMcq
          ? (this.columns === 2 ? 84 : 104)
          : maxColAvailH;
        const ratio = Math.min(
          targetMaxWPt / loadedImg.naturalWidth,
          targetMaxHPt / loadedImg.naturalHeight
        );
        figureBox = {
          img: loadedImg,
          wPt: loadedImg.naturalWidth * ratio,
          hPt: loadedImg.naturalHeight * ratio,
        };
        blockH += figureBox.hPt + 7;
      }
    }

    let mcqLayout: RichMcqLayout | null = null;
    if (question.options && question.options.length > 0 && slot.format === 'mcq') {
      mcqLayout = measureRichMcqLayout(measureCtx, this.scale, question.options, textW, qPt, qLineH);
      blockH += mcqLayout.heightPt + 1.5;
    }

    let matchingMeasured: MeasuredRichMatchingTable | null = null;
    if (question.matchingTable) {
      const tblPt = this.columns === 2 ? 9.8 : qPt;
      matchingMeasured = measureRichMatchingTable(
        measureCtx,
        this.scale,
        slot,
        question.matchingTable,
        textW,
        tblPt,
        tblPt + 3.0
      );
      blockH += matchingMeasured.totalH + 2;
    }

    let dataTableMeasured: MeasuredRichDataTable | null = null;
    if (question.dataTable && question.dataTable.rows.length > 0) {
      const tblPt = this.columns === 2 ? 9.2 : 10.2;
      dataTableMeasured = measureRichDataTable(
        measureCtx,
        this.scale,
        question.dataTable,
        textW,
        tblPt,
        tblPt + 2.8
      );
      blockH += dataTableMeasured.totalH + 2.5;
    }

    let subItemTwoCol = false;
    let subItemLines: MeasuredRichLine[][] = [];
    const resolvedSubItems =
      question.subItems && question.subItems.length > 0
        ? slot.questionNumbers.length > 1 && question.subItems.length === slot.questionNumbers.length
          ? question.subItems.map((s, idx) =>
              s.replace(/^\d+\.\s*/, `${slot.questionNumbers[idx]}. `)
            )
          : question.subItems
        : [];

    if (resolvedSubItems.length > 0) {
      const halfW = (textW - 8) / 2;
      const singleSubMetrics = resolvedSubItems.map((s) => {
        const nodes = parseRichNodes(s);
        const m = measureRichNodes(measureCtx, this.scale, nodes, qPt, 400);
        return {
          line: {
            nodes,
            widthPt: m.widthPt,
            ascentPt: m.ascentPt,
            descentPt: m.descentPt,
            heightPt: Math.max(qLineH, m.ascentPt + m.descentPt + 2.5),
          },
          w: m.widthPt,
        };
      });
      const canTwoCol =
        !slot.poolId.startsWith('eng_') &&
        !slot.poolId.startsWith('tst1_') &&
        !slot.poolId.startsWith('tst2_') &&
        resolvedSubItems.length >= 2 &&
        resolvedSubItems.length <= 6 &&
        resolvedSubItems.every((s) => !s.includes('\n')) &&
        singleSubMetrics.every((m) => m.w <= halfW);

      if (canTwoCol) {
        subItemTwoCol = true;
        subItemLines = singleSubMetrics.map((m) => [m.line]);
        for (let i = 0; i < subItemLines.length; i += 2) {
          const h1 = subItemLines[i][0].heightPt;
          const h2 = subItemLines[i + 1]?.[0].heightPt ?? 0;
          blockH += Math.max(h1, h2);
        }
        blockH += 1.5;
      } else {
        subItemLines = resolvedSubItems.map((s) =>
          s
            .split('\n')
            .filter((part) => part.trim().length > 0)
            .flatMap((part) =>
              wrapRichParagraph(measureCtx, this.scale, part, textW - 4, textW - 4, qPt, qLineH, 400)
            )
        );
        blockH += subItemLines.reduce((acc, ls) => acc + ls.reduce((a, l) => a + l.heightPt, 0), 0) + 1.5;
      }
    }

    const gapAfter = slot.format === 'matching_table' || question.dataTable || figureBox ? 3.5 : 2.4;
    const firstTwoLinesH =
      promptLines.length > 0
        ? promptLines.slice(0, 2).reduce((s, l) => s + l.heightPt, 0) + 3
        : qLineH + 3;

    let minStartSpace: number;
    if (figureBox) {
      const keepPromptAndFigH = promptH + figureBox.hPt + 9;
      minStartSpace =
        keepPromptAndFigH <= MAX_CONTENT_Y - MARGIN_TOP - 40
          ? keepPromptAndFigH
          : firstTwoLinesH;
    } else if (blockH <= 68) {
      minStartSpace = blockH + gapAfter;
    } else if (matchingMeasured && promptLines.length <= 2) {
      minStartSpace = promptH + matchingMeasured.headerH + (matchingMeasured.rowHeights[0] ?? 16) + 5;
    } else if (dataTableMeasured && promptLines.length <= 2) {
      minStartSpace =
        promptH +
        (dataTableMeasured.rowHeights[0] ?? 15) +
        (dataTableMeasured.rowHeights[1] ?? 15) +
        5;
    } else {
      minStartSpace = firstTwoLinesH;
    }

    // For keeping a section/group heading attached to its very first question:
    // If the entire first question fits comfortably (<= 115pt), keep the whole first question with the heading;
    // for larger passages/tables/diagrams, ensure at least minStartSpace (and >= 3 lines for long prose) fits.
    const headingKeepWithH =
      (isOrChoice ? 14 : 0) +
      (blockH <= 115
        ? blockH + gapAfter
        : Math.max(
            minStartSpace,
            promptLines.length >= 3
              ? promptLines.slice(0, 3).reduce((s, l) => s + l.heightPt, 0) + 4
              : minStartSpace
          ));

    return {
      isOrChoice,
      qPt,
      qLineH,
      prefix,
      prefixW,
      indentPt,
      textW,
      promptLines,
      promptH,
      blockH,
      figureBox,
      mcqLayout,
      matchingMeasured,
      dataTableMeasured,
      subItemTwoCol,
      subItemLines,
      gapAfter,
      minStartSpace,
      headingKeepWithH,
    };
  }

  measureSlotQuestionKeepHeight(
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    showYearTags: boolean,
    figureImages?: Map<string, HTMLImageElement>
  ): number {
    return this.measureSlotQuestionInternal(slot, question, showYearTags, figureImages)
      .headingKeepWithH;
  }

  drawSectionHeader(
    section: Pick<PaperSectionSpec, 'title' | 'marksBadge' | 'instruction'>,
    firstItemRequiredH = 26
  ): void {
    const instPt = this.columns === 2 ? 9.8 : BODY_PT;
    const instLineH = this.columns === 2 ? 12.6 : BODY_LINE_H;
    const instLines = wrapRichParagraph(
      this.ctx,
      this.scale,
      section.instruction,
      this.colW - 4,
      this.colW - 4,
      instPt,
      instLineH,
      600
    );
    const bannerH = 17.5;
    const instH = instLines.reduce((s, l) => s + l.heightPt, 0);
    // Keep section banner + instruction together with at least the first sub-group heading & first question
    // so a section heading NEVER sits orphaned at the bottom of a column/page with zero questions below it.
    const totalNeeded = bannerH + 2.5 + instH + 1.5 + Math.max(26, firstItemRequiredH);
    this.ensureSpace(Math.min(totalNeeded, MAX_CONTENT_Y - MARGIN_TOP - 8));

    const drawCtx = this.ctx;
    const x0 = this.colX;
    const top = this.y;

    drawCtx.fillStyle = '#E2E8F0';
    drawCtx.fillRect(this.pt(x0), this.pt(top), this.pt(this.colW), this.pt(bannerH));
    drawCtx.strokeStyle = '#334155';
    drawCtx.lineWidth = this.pt(0.75);
    drawCtx.beginPath();
    drawCtx.moveTo(this.pt(x0), this.pt(top));
    drawCtx.lineTo(this.pt(x0 + this.colW), this.pt(top));
    drawCtx.moveTo(this.pt(x0), this.pt(top + bannerH));
    drawCtx.lineTo(this.pt(x0 + this.colW), this.pt(top + bannerH));
    drawCtx.stroke();

    this.drawPlainTextLine(section.title, x0 + this.colW / 2, top + 2.8, 11, 700, '#0F172A', 'center');
    this.drawPlainTextLine(section.marksBadge, x0 + this.colW - 5, top + 3, 10.5, 700, '#0F172A', 'right');

    this.y = top + bannerH + 2.5;
    for (const line of instLines) {
      drawMeasuredRichLine(drawCtx, this.scale, line, x0 + 2, this.y, instPt, 600, '#1E293B');
      this.y += line.heightPt;
    }
    this.y += 1.5;
    this.trackY();
  }

  drawGroupHeading(heading: string, nextItemRequiredH = 22): void {
    const hPt = this.columns === 2 ? 10 : BODY_PT;
    const hLineH = this.columns === 2 ? 13 : BODY_LINE_H;
    const lines = wrapRichParagraph(this.ctx, this.scale, heading, this.colW - 2, this.colW - 2, hPt, hLineH, 700);
    const h = lines.reduce((s, l) => s + l.heightPt, 0);
    const totalNeeded = 2 + h + 1 + Math.max(22, nextItemRequiredH);
    this.ensureSpace(Math.min(totalNeeded, MAX_CONTENT_Y - MARGIN_TOP - 8));

    const drawCtx = this.ctx;
    const x0 = this.colX;
    this.y += 2;
    for (const line of lines) {
      drawMeasuredRichLine(drawCtx, this.scale, line, x0 + 1, this.y, hPt, 700, '#0F172A');
      this.y += line.heightPt;
    }
    this.y += 1;
    this.trackY();
  }

  private drawChoiceSeparator(label: string, color = '#0F172A', skipEnsureSpace = false): void {
    if (!skipEnsureSpace) {
      this.ensureSpace(28);
    }
    this.y += 1;
    this.drawPlainTextLine(
      `— ${label} —`,
      this.colX + this.colW / 2,
      this.y,
      10,
      700,
      color,
      'center'
    );
    this.y += 13;
    this.trackY();
  }

  drawSlotQuestion(
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    showYearTags: boolean,
    figureImages?: Map<string, HTMLImageElement>
  ): void {
    const measured = this.measureSlotQuestionInternal(slot, question, showYearTags, figureImages);
    const {
      isOrChoice,
      qPt,
      qLineH,
      prefix,
      prefixW,
      indentPt,
      textW,
      promptLines,
      figureBox,
      mcqLayout,
      matchingMeasured,
      dataTableMeasured,
      subItemTwoCol,
      subItemLines,
      gapAfter,
      minStartSpace,
    } = measured;

    const totalStartSpace = (isOrChoice && slot.choiceLabel ? 14 : 0) + minStartSpace;
    this.ensureSpace(Math.min(totalStartSpace, MAX_CONTENT_Y - MARGIN_TOP));

    if (isOrChoice && slot.choiceLabel) {
      this.drawChoiceSeparator(slot.choiceLabel, '#0F172A', true);
    }
    // Draw question number prefix aligned to baseline of line 1 on active column/page
    if (prefix) {
      const firstLine = promptLines[0];
      const prefixNode = parseRichNodes(prefix);
      const prefixBaselineOffset = firstLine
        ? Math.max(0, (firstLine.heightPt - (firstLine.ascentPt + firstLine.descentPt)) * 0.45) + firstLine.ascentPt
        : qPt * 0.84;
      drawMeasuredRichLine(
        this.ctx,
        this.scale,
        {
          nodes: prefixNode,
          widthPt: prefixW,
          ascentPt: prefixBaselineOffset,
          descentPt: qPt * 0.25,
          heightPt: firstLine?.heightPt ?? qLineH,
        },
        this.colX,
        this.y,
        qPt,
        700,
        '#0F172A'
      );
    }

    // Draw prompt lines flowing seamlessly across columns/pages
    for (let li = 0; li < promptLines.length; li++) {
      const line = promptLines[li];
      if (li > 0 && this.y + line.heightPt > MAX_CONTENT_Y) {
        this.nextColumnOrPage();
      }
      drawMeasuredRichLine(this.ctx, this.scale, line, this.colX + indentPt, this.y, qPt, 400, '#0F172A');
      this.y += line.heightPt;
      this.trackY();
    }

    if (figureBox) {
      if (this.y + figureBox.hPt + 8 > MAX_CONTENT_Y && this.y > MARGIN_TOP + 6) {
        this.nextColumnOrPage();
      }
      const maxAvailFigH = Math.max(40, MAX_CONTENT_Y - this.y - 7);
      let drawFigW = figureBox.wPt;
      let drawFigH = figureBox.hPt;
      if (drawFigH > maxAvailFigH) {
        const fitRatio = maxAvailFigH / drawFigH;
        drawFigW *= fitRatio;
        drawFigH = maxAvailFigH;
      }

      const drawCtx = this.ctx;
      const x0 = this.colX;
      this.y += 2.2;
      const figX = x0 + indentPt + Math.max(0, (textW - drawFigW) / 2);
      const pad = 2;
      const prevSmooth = drawCtx.imageSmoothingEnabled;
      const prevQuality = drawCtx.imageSmoothingQuality;
      drawCtx.fillStyle = '#FFFFFF';
      drawCtx.fillRect(
        this.pt(figX - pad),
        this.pt(this.y - pad),
        this.pt(drawFigW + pad * 2),
        this.pt(drawFigH + pad * 2)
      );
      drawCtx.imageSmoothingEnabled = true;
      drawCtx.imageSmoothingQuality = 'high';
      drawCtx.drawImage(
        figureBox.img,
        this.pt(figX),
        this.pt(this.y),
        this.pt(drawFigW),
        this.pt(drawFigH)
      );
      drawCtx.imageSmoothingEnabled = prevSmooth;
      drawCtx.imageSmoothingQuality = prevQuality;
      this.y += drawFigH + 4;
      this.trackY();
    }

    if (mcqLayout) {
      this.y += 1;
      for (const row of mcqLayout.rows) {
        const rowH = Math.max(...row.map((c) => c.rowH));
        if (this.y + rowH > MAX_CONTENT_Y) {
          this.nextColumnOrPage();
        }
        const drawCtx = this.ctx;
        const x0 = this.colX;
        row.forEach((cell, cIdx) => {
          let ly = this.y;
          for (const line of cell.lines) {
            drawMeasuredRichLine(
              drawCtx,
              this.scale,
              line,
              x0 + indentPt + cIdx * mcqLayout!.colWidthPt,
              ly,
              qPt,
              400,
              '#0F172A'
            );
            ly += line.heightPt;
          }
        });
        this.y += rowH;
        this.trackY();
      }
    }

    if (question.matchingTable && matchingMeasured) {
      this.y += promptLines.length > 0 ? 1.5 : 0;
      this.drawMatchingTableBlock(question.matchingTable, matchingMeasured, indentPt);
    }

    if (question.dataTable && dataTableMeasured) {
      this.y += 1.5;
      this.drawRichDataTableBlock(dataTableMeasured, indentPt);
    }

    if (subItemLines.length > 0) {
      this.y += 1;
      if (subItemTwoCol) {
        const halfW = (textW - 8) / 2;
        for (let i = 0; i < subItemLines.length; i += 2) {
          const leftLn = subItemLines[i][0];
          const rightLn = subItemLines[i + 1]?.[0];
          const stepH = Math.max(leftLn.heightPt, rightLn?.heightPt ?? 0);
          if (this.y + stepH > MAX_CONTENT_Y) {
            this.nextColumnOrPage();
          }
          const drawCtx = this.ctx;
          const x0 = this.colX;
          drawMeasuredRichLine(drawCtx, this.scale, leftLn, x0 + indentPt + 2, this.y, qPt, 400, '#0F172A');
          if (rightLn) {
            drawMeasuredRichLine(
              drawCtx,
              this.scale,
              rightLn,
              x0 + indentPt + 2 + halfW + 4,
              this.y,
              qPt,
              400,
              '#0F172A'
            );
          }
          this.y += stepH;
          this.trackY();
        }
      } else {
        for (const lines of subItemLines) {
          for (const line of lines) {
            if (this.y + line.heightPt > MAX_CONTENT_Y) {
              this.nextColumnOrPage();
            }
            drawMeasuredRichLine(this.ctx, this.scale, line, this.colX + indentPt + 4, this.y, qPt, 400, '#0F172A');
            this.y += line.heightPt;
            this.trackY();
          }
        }
      }
    }

    this.y += gapAfter;
    this.trackY();
  }

  private drawMatchingTableHeader(
    table: PaperMatchingTable,
    measured: MeasuredRichMatchingTable,
    x0: number
  ): void {
    const ctx = this.ctx;
    const totalW = measured.leftColW + measured.rightColW;
    const padY = 2.6;

    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(this.pt(x0), this.pt(this.y), this.pt(totalW), this.pt(measured.headerH));
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = this.pt(0.6);
    ctx.strokeRect(this.pt(x0), this.pt(this.y), this.pt(measured.leftColW), this.pt(measured.headerH));
    ctx.strokeRect(
      this.pt(x0 + measured.leftColW),
      this.pt(this.y),
      this.pt(measured.rightColW),
      this.pt(measured.headerH)
    );

    this.drawPlainTextLine(
      table.leftHeader || 'વિભાગ – અ',
      x0 + measured.leftColW / 2,
      this.y + padY,
      measured.fontSizePt,
      700,
      '#0F172A',
      'center'
    );
    this.drawPlainTextLine(
      table.rightHeader || 'વિભાગ – બ',
      x0 + measured.leftColW + measured.rightColW / 2,
      this.y + padY,
      measured.fontSizePt,
      700,
      '#0F172A',
      'center'
    );
    this.y += measured.headerH;
  }

  private drawMatchingTableBlock(
    table: PaperMatchingTable,
    measured: MeasuredRichMatchingTable,
    indentOffsetPt: number
  ): void {
    const padX = 4.5;
    const padY = 2.6;

    // Ensure header + first row fit together; remaining rows flow seamlessly across columns/pages
    this.ensureSpace(measured.headerH + (measured.rowHeights[0] ?? 16) + 2);
    this.drawMatchingTableHeader(table, measured, this.colX + indentOffsetPt);

    for (let r = 0; r < measured.rowHeights.length; r++) {
      const rh = measured.rowHeights[r];
      if (r > 0 && this.y + rh > MAX_CONTENT_Y) {
        this.nextColumnOrPage();
        this.drawMatchingTableHeader(table, measured, this.colX + indentOffsetPt);
      }
      const ctx = this.ctx;
      const x0 = this.colX + indentOffsetPt;

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = this.pt(0.5);
      ctx.strokeRect(this.pt(x0), this.pt(this.y), this.pt(measured.leftColW), this.pt(rh));
      ctx.strokeRect(
        this.pt(x0 + measured.leftColW),
        this.pt(this.y),
        this.pt(measured.rightColW),
        this.pt(rh)
      );

      let ly = this.y + padY;
      for (const line of measured.leftLines[r]) {
        drawMeasuredRichLine(ctx, this.scale, line, x0 + padX, ly, measured.fontSizePt, 400, '#0F172A');
        ly += line.heightPt;
      }
      let ry = this.y + padY;
      for (const line of measured.rightLines[r]) {
        drawMeasuredRichLine(
          ctx,
          this.scale,
          line,
          x0 + measured.leftColW + padX,
          ry,
          measured.fontSizePt,
          400,
          '#0F172A'
        );
        ry += line.heightPt;
      }
      this.y += rh;
      this.trackY();
    }
    this.y += 1.5;
    this.trackY();
  }

  private drawDataTableRow(
    measured: MeasuredRichDataTable,
    rIdx: number,
    indentOffsetPt: number
  ): void {
    const padX = 3.5;
    const padY = 2.4;
    const rowCells = measured.cellLines[rIdx];
    const rh = measured.rowHeights[rIdx];
    const ctx = this.ctx;
    const drawX0 = this.colX + indentOffsetPt;
    let cx = drawX0;

    rowCells.forEach((lines, cIdx) => {
      const cw = measured.colWidths[cIdx];
      const isShaded = rIdx === 0 || (!measured.headerRowOnly && cIdx === 0);
      if (isShaded) {
        ctx.fillStyle = rIdx === 0 ? '#ECFDF5' : '#F8FAFC';
        ctx.fillRect(this.pt(cx), this.pt(this.y), this.pt(cw), this.pt(rh));
      }
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = this.pt(0.5);
      ctx.strokeRect(this.pt(cx), this.pt(this.y), this.pt(cw), this.pt(rh));

      let ly = this.y + padY;
      const isTwoColCompare = measured.colWidths.length === 2 && measured.headerRowOnly;
      const align: 'left' | 'center' =
        rIdx === 0 ? 'center' : isTwoColCompare || cIdx === 0 ? 'left' : 'center';
      const tx = align === 'center' ? cx + cw / 2 : cx + padX;
      const weight: 400 | 700 = isShaded ? 700 : 400;

      for (const line of lines) {
        drawMeasuredRichLine(ctx, this.scale, line, tx, ly, measured.fontSizePt, weight, '#0F172A', align);
        ly += line.heightPt;
      }
      cx += cw;
    });
    this.y += rh;
    this.trackY();
  }

  private drawRichDataTableBlock(measured: MeasuredRichDataTable, indentOffsetPt: number): void {
    const keepStartH = (measured.rowHeights[0] ?? 15) + (measured.rowHeights[1] ?? 15) + 2;
    this.ensureSpace(keepStartH);

    measured.cellLines.forEach((_, rIdx) => {
      const rh = measured.rowHeights[rIdx];
      if (rIdx > 0 && this.y + rh > MAX_CONTENT_Y) {
        this.nextColumnOrPage();
        if (measured.headerRowOnly) {
          this.drawDataTableRow(measured, 0, indentOffsetPt);
        }
      }
      this.drawDataTableRow(measured, rIdx, indentOffsetPt);
    });
    this.y += 1.5;
    this.trackY();
  }

  // Full-width Emerald Answer Key Header Banner on a fresh A4 page
  drawAnswerKeyHeader(
    blueprint: PaperBlueprint,
    metadata: PaperMetadata,
    resolvedMarks: number
  ): void {
    this.newPage();
    const ctx = this.ctx;
    const isEnglish = blueprint.subjectId === 'english';
    const title = isEnglish ? 'ANSWER KEY' : 'ઉત્તરવહી (ANSWER KEY)';
    const subLine = isEnglish
      ? `${formatSubjectDisplayTitle(blueprint)}${metadata.examName.trim() ? ` • ${metadata.examName.trim()}` : ''} • Total Marks : ${resolvedMarks}`
      : `${formatSubjectDisplayTitle(blueprint)}${metadata.examName.trim() ? ` • ${metadata.examName.trim()}` : ''} • કુલ ગુણ : ${resolvedMarks}`;

    const boxTop = this.y;
    const boxH = 38;
    ctx.fillStyle = '#ECFDF5';
    ctx.fillRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(FULL_CONTENT_W), this.pt(boxH));
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = this.pt(1.1);
    ctx.strokeRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(FULL_CONTENT_W), this.pt(boxH));

    this.drawPlainTextLine(title, A4_WIDTH_PT / 2, boxTop + 5, 12.5, 700, '#065F46', 'center');
    this.drawPlainTextLine(subLine, A4_WIDTH_PT / 2, boxTop + 21.5, 10.2, 600, '#0F172A', 'center');
    this.y = boxTop + boxH + 7;
    this.beginColumnsBelowCurrentY();
  }

  drawAnswerKeySectionBanner(
    section: ResolvedRenderSection,
    isEnglish = false,
    firstAnswerRequiredH = 28
  ): void {
    const bannerH = 18;
    const totalNeeded = bannerH + 4 + Math.max(28, firstAnswerRequiredH);
    this.ensureSpace(Math.min(totalNeeded, MAX_CONTENT_Y - MARGIN_TOP - 8));
    const drawCtx = this.ctx;
    const x0 = this.colX;
    const top = this.y;

    drawCtx.fillStyle = '#ECFDF5';
    drawCtx.fillRect(this.pt(x0), this.pt(top), this.pt(this.colW), this.pt(bannerH));
    drawCtx.strokeStyle = '#047857';
    drawCtx.lineWidth = this.pt(0.75);
    drawCtx.beginPath();
    drawCtx.moveTo(this.pt(x0), this.pt(top));
    drawCtx.lineTo(this.pt(x0 + this.colW), this.pt(top));
    drawCtx.moveTo(this.pt(x0), this.pt(top + bannerH));
    drawCtx.lineTo(this.pt(x0 + this.colW), this.pt(top + bannerH));
    drawCtx.stroke();

    this.drawPlainTextLine(
      isEnglish ? `${section.title} — Answers` : `${section.title} — ઉત્તરો`,
      x0 + this.colW / 2,
      top + 3,
      10.8,
      700,
      '#065F46',
      'center'
    );
    this.drawPlainTextLine(section.marksBadge, x0 + this.colW - 5, top + 3.2, 10, 700, '#065F46', 'right');
    this.y = top + bannerH + 4;
    this.trackY();
  }

  private resolveAnswerFigureBox(
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    textW: number,
    figureImages?: Map<string, HTMLImageElement>
  ): { img: HTMLImageElement; wPt: number; hPt: number; isAnnotatedMap: boolean } | null {
    if (!figureImages) return null;
    const isMap = slot.format === 'map_question';
    const figUrl = isMap
      ? (question.answerFigureUrl || INDIA_MAP_BLANK_URL)
      : (question.answerFigureUrl ?? (slot.poolId !== 'eng_58' ? question.figureUrl : undefined));
    if (!figUrl) return null;

    const loadedImg = figureImages.get(figUrl);
    if (!loadedImg || loadedImg.naturalWidth <= 0 || loadedImg.naturalHeight <= 0) return null;

    const colMaxWPt = textW - 4;
    const baseMaxH = question.answerFigureMaxHeightPt ?? question.figureMaxHeightPt;
    const isCompactMcq = !isMap && baseMaxH !== undefined && baseMaxH <= 75;
    const pxToPt = this.columns === 2 ? 0.38 : 0.48;
    const naturalCapWPt = loadedImg.naturalWidth * pxToPt;
    const targetMaxWPt = isMap
      ? Math.min(colMaxWPt, this.columns === 2 ? colMaxWPt : 340)
      : isCompactMcq
        ? colMaxWPt
        : Math.min(colMaxWPt, this.columns === 2 ? colMaxWPt : 400, Math.max(88, naturalCapWPt));
    const maxColAvailH = MAX_CONTENT_Y - MARGIN_TOP - 24;
    const targetMaxHPt = isMap
      ? (this.columns === 2 ? 200 : 250)
      : isCompactMcq
        ? (this.columns === 2 ? 84 : 104)
        : maxColAvailH;
    const ratio = Math.min(
      targetMaxWPt / loadedImg.naturalWidth,
      targetMaxHPt / loadedImg.naturalHeight
    );
    return {
      img: loadedImg,
      wPt: loadedImg.naturalWidth * ratio,
      hPt: loadedImg.naturalHeight * ratio,
      isAnnotatedMap: isMap,
    };
  }

  measureAnswerItemKeepHeight(
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    figureImages?: Map<string, HTMLImageElement>
  ): number {
    const isOrChoice =
      slot.choiceLabel === 'OR' || slot.choiceLabel === 'અથવા' || slot.choiceLabel === 'अथवा';
    const measureCtx = this.ctx;
    const aPt = ANS_PT;
    const aLineH = ANS_LINE_H;
    const prefix = isOrChoice
      ? ''
      : slot.choiceLabel && slot.isOptionalAlternative
        ? slot.choiceLabel
        : formatSlotNumberLabel(slot);
    setFontScaled(measureCtx, this.scale, aPt, 700);
    const prefixW = prefix ? measureCtx.measureText(prefix).width / this.scale : 0;
    const indentPt = Math.max(20, Math.ceil(prefixW + 4.5));
    const textW = this.colW - indentPt;

    const answerFigureBox = this.resolveAnswerFigureBox(slot, question, textW, figureImages);

    const rawAnswer = (question.answer ?? '').trim() || '—';
    const firstPara = rawAnswer
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .find((l) => l.length > 0) ?? '—';
    const parsedFirst = classifyAnswerLine(firstPara);
    const lines = wrapRichParagraph(
      measureCtx,
      this.scale,
      parsedFirst.body,
      textW,
      textW,
      aPt,
      aLineH,
      parsedFirst.kind === 'heading' ? 700 : 400
    );
    const firstLinesH = lines.slice(0, 2).reduce((s, l) => s + l.heightPt, 0) + 4;

    if (answerFigureBox) {
      const figFirstLineH = Math.max(aLineH, lines[0]?.heightPt ?? aLineH);
      return (isOrChoice ? 14 : 0) + answerFigureBox.hPt + 10 + figFirstLineH;
    }

    if (question.answerTable && question.answerTable.rows.length > 0 && (question.dataTable || slot.poolId.startsWith('m_'))) {
      const tblPt = this.columns === 2 ? 8.8 : 9.6;
      const measuredTbl = measureRichDataTable(
        measureCtx,
        this.scale,
        question.answerTable,
        textW,
        tblPt,
        tblPt + 2.6
      );
      const headingH = parsedFirst.kind === 'heading' ? lines.reduce((s, l) => s + l.heightPt, 0) + 2 : 0;
      const tblKeepH = (measuredTbl.rowHeights[0] ?? 15) + (measuredTbl.rowHeights[1] ?? 15) + 4;
      return (isOrChoice ? 14 : 0) + headingH + tblKeepH;
    }

    return (isOrChoice ? 14 : 0) + Math.max(aLineH + 4, firstLinesH);
  }

  drawAnswerItem(
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    figureImages?: Map<string, HTMLImageElement>
  ): void {
    const isOrChoice =
      slot.choiceLabel === 'OR' || slot.choiceLabel === 'અથવા' || slot.choiceLabel === 'अथवा';

    const measureCtx = this.ctx;
    const aPt = ANS_PT;
    const aLineH = ANS_LINE_H;
    const prefix = isOrChoice
      ? ''
      : slot.choiceLabel && slot.isOptionalAlternative
        ? slot.choiceLabel
        : formatSlotNumberLabel(slot);
    setFontScaled(measureCtx, this.scale, aPt, 700);
    const prefixW = prefix ? measureCtx.measureText(prefix).width / this.scale : 0;
    const indentPt = Math.max(20, Math.ceil(prefixW + 4.5));
    const textW = this.colW - indentPt;

    let rawAnswer = (question.answer ?? '').trim();
    if (!rawAnswer) rawAnswer = '—';

    if (slot.choiceLabel && !isOrChoice && !slot.isOptionalAlternative) {
      rawAnswer = `${slot.choiceLabel} ${rawAnswer}`;
    }

    // Align numbered lines in matching answers to the slot's actual paper question numbers
    if (slot.format === 'matching_table' && slot.questionNumbers.length > 1) {
      rawAnswer = rawAnswer
        .split('\n')
        .map((ln, idx) => {
          const qn = slot.questionNumbers[idx];
          if (qn === undefined) return ln;
          if (/^\(\d+\)\s*/.test(ln)) {
            return ln.replace(/^\(\d+\)\s*/, `(${qn}) `);
          }
          return ln.replace(/^\d+(\s*[–—.-]\s*)/, `${qn}$1`);
        })
        .join('\n');
    } else if (
      (slot.poolId.startsWith('eng_') ||
        slot.poolId.startsWith('tst1_') ||
        slot.poolId.startsWith('tst2_')) &&
      slot.questionNumbers.length > 1
    ) {
      let numberedIdx = 0;
      rawAnswer = rawAnswer
        .split('\n')
        .map((ln) => {
          if (/^\d+\.\s+/.test(ln.trim()) && numberedIdx < slot.questionNumbers.length) {
            const qn = slot.questionNumbers[numberedIdx++];
            return ln.trim().replace(/^\d+\.\s+/, `${qn}. `);
          }
          return ln;
        })
        .join('\n');
    }

    const rawParas = rawAnswer.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim().length > 0);
    const parsedParas = rawParas.map(classifyAnswerLine);

    // Pre-wrap every paragraph with proper hanging indents & rich equation heights
    interface WrappedParaBlock {
      kind: ParsedAnswerParagraph['kind'];
      marker?: string;
      markerW: number;
      lines: MeasuredRichLine[];
    }

    const blocks: WrappedParaBlock[] = parsedParas.map((p) => {
      if (p.kind === 'heading') {
        const lines = wrapRichParagraph(measureCtx, this.scale, p.body, textW, textW, aPt, aLineH, 700);
        return { kind: p.kind, markerW: 0, lines };
      }
      if (p.kind === 'bullet' && p.marker) {
        const markerW = 8.5;
        const lines = wrapRichParagraph(
          measureCtx,
          this.scale,
          p.body,
          textW - markerW,
          textW - markerW,
          aPt,
          aLineH,
          400
        );
        return { kind: p.kind, marker: p.marker, markerW, lines };
      }
      if (p.kind === 'step' && p.marker) {
        setFontScaled(measureCtx, this.scale, aPt, 700);
        const markerW = Math.min(26, Math.ceil(measureCtx.measureText(p.marker).width / this.scale) + 3.5);
        const lines = wrapRichParagraph(
          measureCtx,
          this.scale,
          p.body,
          textW - markerW,
          textW - markerW,
          aPt,
          aLineH,
          400
        );
        return { kind: p.kind, marker: p.marker, markerW, lines };
      }
      const lines = wrapRichParagraph(measureCtx, this.scale, p.body, textW, textW, aPt, aLineH, 400);
      return { kind: 'normal', markerW: 0, lines };
    });

    // Pre-measure structured Answer Key table (e.g., Maths statistics table or Science/SS comparison table)
    const hasAnswerTable = Boolean(question.answerTable && question.answerTable.rows.length > 0);
    const tblPt = this.columns === 2 ? 8.8 : 9.6;
    const measuredAnswerTbl = hasAnswerTable && question.answerTable
      ? measureRichDataTable(
          this.ctx,
          this.scale,
          question.answerTable,
          textW,
          tblPt,
          tblPt + 2.6
        )
      : null;

    // For Maths Statistics questions (dataTable present or Maths pool), always draw the table FIRST, then the steps & answer
    const renderTableFirst = Boolean(
      measuredAnswerTbl && (Boolean(question.dataTable) || slot.poolId.startsWith('m_'))
    );
    const firstBlock = blocks[0];
    const hasLeadingHeading = Boolean(firstBlock && firstBlock.kind === 'heading');

    // Pre-resolve solution diagram / Social Science India map to always draw FIRST before text/steps
    const answerFigureBox = this.resolveAnswerFigureBox(slot, question, textW, figureImages);

    // Keep optional OR separator + prefix + solution diagram (if any) + first lines together cleanly
    const orSepH = isOrChoice && slot.choiceLabel ? 14 : 0;
    if (answerFigureBox) {
      const figFirstLineH = Math.max(aLineH, firstBlock?.lines[0]?.heightPt ?? aLineH);
      const figRequiredH = orSepH + answerFigureBox.hPt + 10 + figFirstLineH;
      if (this.y + figRequiredH > MAX_CONTENT_Y && this.y > MARGIN_TOP + 6) {
        this.nextColumnOrPage();
      }
    } else if (renderTableFirst && measuredAnswerTbl) {
      const headingH = hasLeadingHeading && firstBlock
        ? firstBlock.lines.reduce((s, l) => s + l.heightPt, 0) + 2
        : 0;
      const tblKeepH =
        (measuredAnswerTbl.rowHeights[0] ?? 15) + (measuredAnswerTbl.rowHeights[1] ?? 15) + 4;
      this.ensureSpace(Math.min(orSepH + headingH + tblKeepH, MAX_CONTENT_Y - MARGIN_TOP));
    } else {
      const firstTwoH = firstBlock
        ? firstBlock.lines.slice(0, 2).reduce((s, l) => s + l.heightPt, 0) + 4
        : aLineH + 4;
      this.ensureSpace(Math.min(orSepH + firstTwoH, MAX_CONTENT_Y - MARGIN_TOP));
    }

    if (isOrChoice && slot.choiceLabel) {
      this.drawChoiceSeparator(slot.choiceLabel, '#065F46', true);
    }

    // Draw slot number prefix aligned to top of diagram or baseline of line 1
    if (prefix) {
      const firstLn = !answerFigureBox && (hasLeadingHeading || !renderTableFirst)
        ? firstBlock?.lines[0]
        : undefined;
      const prefixNode = parseRichNodes(prefix);
      const prefixBaseOff = firstLn
        ? Math.max(0, (firstLn.heightPt - (firstLn.ascentPt + firstLn.descentPt)) * 0.45) + firstLn.ascentPt
        : aPt * 0.84;

      drawMeasuredRichLine(
        this.ctx,
        this.scale,
        {
          nodes: prefixNode,
          widthPt: prefixW,
          ascentPt: prefixBaseOff,
          descentPt: aPt * 0.25,
          heightPt: firstLn?.heightPt ?? aLineH,
        },
        this.colX,
        this.y,
        aPt,
        700,
        '#065F46'
      );
    }

    let isVeryFirstLine = true;

    // ALWAYS draw the solution diagram FIRST (clean borderless book figure, guaranteed never clipped by page bottom)
    if (answerFigureBox) {
      const maxAvailFigH = Math.max(40, MAX_CONTENT_Y - this.y - 8);
      let drawFigW = answerFigureBox.wPt;
      let drawFigH = answerFigureBox.hPt;
      if (drawFigH > maxAvailFigH) {
        const fitRatio = maxAvailFigH / drawFigH;
        drawFigW *= fitRatio;
        drawFigH = maxAvailFigH;
      }

      const drawCtx = this.ctx;
      const figX = this.colX + indentPt + Math.max(0, (textW - drawFigW) / 2);
      const figY = this.y + 1.5;

      if (answerFigureBox.isAnnotatedMap) {
        drawAnnotatedIndiaMapOnCanvas(
          drawCtx,
          answerFigureBox.img,
          figX,
          figY,
          drawFigW,
          drawFigH,
          this.scale,
          question.subItems,
          question.answer
        );
      } else {
        drawCtx.save();
        drawCtx.fillStyle = '#FFFFFF';
        drawCtx.fillRect(
          this.pt(figX),
          this.pt(figY),
          this.pt(drawFigW),
          this.pt(drawFigH)
        );
        drawCtx.imageSmoothingEnabled = true;
        drawCtx.imageSmoothingQuality = 'high';
        drawCtx.drawImage(
          answerFigureBox.img,
          this.pt(figX),
          this.pt(figY),
          this.pt(drawFigW),
          this.pt(drawFigH)
        );
        drawCtx.restore();
      }

      this.y = figY + drawFigH + 5.5;
      this.trackY();
      isVeryFirstLine = false;
    }
    const drawWrappedBlock = (blk: WrappedParaBlock) => {
      const weight: 400 | 700 = blk.kind === 'heading' ? 700 : 400;
      const color = blk.kind === 'heading' ? '#065F46' : '#0F172A';

      for (let li = 0; li < blk.lines.length; li++) {
        const line = blk.lines[li];
        if (!isVeryFirstLine && this.y + line.heightPt > MAX_CONTENT_Y) {
          this.nextColumnOrPage();
        }
        const drawCtx = this.ctx;
        const x0 = this.colX;

        if (li === 0 && blk.marker) {
          const mColor = blk.kind === 'bullet' ? '#047857' : '#0F172A';
          const mWeight = 700 as const;
          const mBaseOff =
            Math.max(0, (line.heightPt - (line.ascentPt + line.descentPt)) * 0.45) + line.ascentPt;
          drawMeasuredRichLine(
            drawCtx,
            this.scale,
            {
              nodes: parseRichNodes(blk.marker),
              widthPt: blk.markerW,
              ascentPt: mBaseOff,
              descentPt: aPt * 0.25,
              heightPt: line.heightPt,
            },
            x0 + indentPt,
            this.y,
            aPt,
            mWeight,
            mColor
          );
        }

        drawMeasuredRichLine(
          drawCtx,
          this.scale,
          line,
          x0 + indentPt + blk.markerW,
          this.y,
          aPt,
          weight,
          color
        );
        this.y += line.heightPt;
        this.trackY();
        isVeryFirstLine = false;
      }

      if (blk.kind === 'bullet') {
        this.y += 1.0;
      }
    };

    if (renderTableFirst && measuredAnswerTbl) {
      // 1) Optional leading heading (e.g., "ઉકેલ (પદ-વિચલનની રીત) :") beside question number
      const startIdx = hasLeadingHeading && firstBlock ? 1 : 0;
      if (startIdx === 1 && firstBlock) {
        drawWrappedBlock(firstBlock);
        this.y += 1.8;
      }
      // 2) Draw the Statistics calculation table FIRST
      this.drawRichDataTableBlock(measuredAnswerTbl, indentPt);
      this.y += 2.2;
      isVeryFirstLine = false;
      // 3) Draw formula, substitution steps, and final answer AFTER the table
      for (let bi = startIdx; bi < blocks.length; bi++) {
        drawWrappedBlock(blocks[bi]);
      }
    } else {
      for (const blk of blocks) {
        drawWrappedBlock(blk);
      }
      if (measuredAnswerTbl) {
        this.y += 1.5;
        this.drawRichDataTableBlock(measuredAnswerTbl, indentPt);
      }
    }

    // Subtle divider gap between multi-line/descriptive answers for crisp visual separation
    if (slot.format === 'descriptive' || slot.format === 'map_question' || blocks.length > 1) {
      const drawCtx = this.ctx;
      const x0 = this.colX;
      this.y += 1.8;
      drawCtx.strokeStyle = '#E2E8F0';
      drawCtx.lineWidth = this.pt(0.45);
      drawCtx.beginPath();
      drawCtx.moveTo(this.pt(x0 + 4), this.pt(this.y));
      drawCtx.lineTo(this.pt(x0 + this.colW - 4), this.pt(this.y));
      drawCtx.stroke();
      this.y += 2.8;
    } else {
      this.y += 1.6;
    }
    this.trackY();
  }

  /**
   * Renders the Social Science India Map Answer Key on its own dedicated single full A4 page
   * (full width, proper undistorted book proportions, exact symbols/markings, no center divider).
   */
  drawFullPageAnswerMap(
    section: ResolvedRenderSection,
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    figureImages?: Map<string, HTMLImageElement>
  ): void {
    this.newPage();
    const pageIdx = this.pages.length - 1;
    this.pageIsFullWidth[pageIdx] = true;

    const ctx = this.ctx;
    const bannerTop = MARGIN_TOP;
    const bannerH = 26;

    // 1) Full-width Emerald Header Banner
    ctx.fillStyle = '#ECFDF5';
    ctx.fillRect(this.pt(MARGIN_X), this.pt(bannerTop), this.pt(FULL_CONTENT_W), this.pt(bannerH));
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = this.pt(1.0);
    ctx.strokeRect(this.pt(MARGIN_X), this.pt(bannerTop), this.pt(FULL_CONTENT_W), this.pt(bannerH));

    const qNumLabel = slot.questionNumbers.length > 0 ? `પ્રશ્ન ${slot.questionNumbers[0]}` : slot.label;
    const yearSuffix = question.yearTag && question.yearTag !== 'Quick Book' ? ` (${question.yearTag})` : '';
    const titleText = `${section.title} • ${qNumLabel} — ભારતનો નકશો (ઉત્તરવહી)${yearSuffix}`;
    this.drawPlainTextLine(titleText, MARGIN_X + 10, bannerTop + 5.8, 11.2, 700, '#065F46', 'left');
    this.drawPlainTextLine(`[${slot.marks} ગુણ]`, MARGIN_X + FULL_CONTENT_W - 10, bannerTop + 6.2, 10.2, 700, '#065F46', 'right');

    // 2) Pre-measure compact 4-point text key strip at bottom of the dedicated page
    const answerLinesRaw = (question.answer ?? '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    const keyPt = 9.6;
    const keyLineH = 12.8;
    const keyColW = (FULL_CONTENT_W - 22) / 2;
    const keyPairs: Array<{ left: MeasuredRichLine[]; right: MeasuredRichLine[]; rowH: number }> = [];
    for (let i = 0; i < answerLinesRaw.length; i += 2) {
      const lLines = wrapRichParagraph(ctx, this.scale, answerLinesRaw[i], keyColW, keyColW, keyPt, keyLineH, 500);
      const rLines = answerLinesRaw[i + 1]
        ? wrapRichParagraph(ctx, this.scale, answerLinesRaw[i + 1], keyColW, keyColW, keyPt, keyLineH, 500)
        : [];
      const lH = lLines.reduce((s, l) => s + l.heightPt, 0);
      const rH = rLines.reduce((s, l) => s + l.heightPt, 0);
      keyPairs.push({ left: lLines, right: rLines, rowH: Math.max(lH, rH) + 2 });
    }
    const keyBoxH =
      keyPairs.length > 0
        ? 8 + keyPairs.reduce((acc, p) => acc + p.rowH, 0) + 5
        : 0;
    const keyBoxY = keyBoxH > 0 ? MAX_CONTENT_Y - keyBoxH - 4 : MAX_CONTENT_Y;

    // 3) Draw the full-page India Map centered with exact natural book proportions (no outer border)
    const mapAreaTop = bannerTop + bannerH + 8;
    const mapAreaBottom = keyBoxY - 8;
    const availW = FULL_CONTENT_W - 4;
    const availH = Math.max(240, mapAreaBottom - mapAreaTop);

    const hasPrecomposedBookMap = Boolean(
      question.answerFigureUrl && figureImages?.get(question.answerFigureUrl)
    );
    const mapImg = hasPrecomposedBookMap
      ? figureImages!.get(question.answerFigureUrl!)!
      : figureImages?.get(INDIA_MAP_BLANK_URL);

    if (mapImg && mapImg.naturalWidth > 0 && mapImg.naturalHeight > 0) {
      const ratio = Math.min(availW / mapImg.naturalWidth, availH / mapImg.naturalHeight);
      const drawW = mapImg.naturalWidth * ratio;
      const drawH = mapImg.naturalHeight * ratio;
      const drawX = MARGIN_X + (FULL_CONTENT_W - drawW) / 2;
      const drawY = mapAreaTop + Math.max(0, (availH - drawH) / 2);

      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(this.pt(drawX), this.pt(drawY), this.pt(drawW), this.pt(drawH));
      if (hasPrecomposedBookMap) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(mapImg, this.pt(drawX), this.pt(drawY), this.pt(drawW), this.pt(drawH));

        // For composite Quick Book maps (ss_map_ans_04..07), render crisp vector Gujarati legend labels
        // right beside the stamped book icons so ZERO letters or matras are ever clipped or overlapped.
        const isCompositeIconOnlyMap = /ss_map_ans_0[4-7]\.png$/.test(question.answerFigureUrl ?? '');
        if (isCompositeIconOnlyMap && question.subItems && question.subItems.length > 0) {
          const sx = this.pt(drawW) / 1020;
          const sy = this.pt(drawH) / 1065;
          const x0 = this.pt(drawX);
          const y0 = this.pt(drawY);
          const textStartX = x0 + 544 * sx;
          const maxLabelW = x0 + 1008 * sx - textStartX;
          const rowCentersY = [818, 868, 918, 968];

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';
          ctx.miterLimit = 2;

          question.subItems.slice(0, 4).forEach((rawItem, idx) => {
            const label = rawItem
              .replace(/^\(\d+\)\s*/, '')
              .replace(/\s*[–—]\s*/g, ' - ')
              .trim();
            const yc = y0 + rowCentersY[idx] * sy;
            let fontPx = Math.max(10 * this.scale, 25 * sx);
            ctx.font = `700 ${fontPx}px ${GUJARATI_FONT_FAMILY}`;
            const measuredW = ctx.measureText(label).width;
            if (measuredW > maxLabelW && measuredW > 0) {
              fontPx = fontPx * (maxLabelW / measuredW);
              ctx.font = `700 ${fontPx}px ${GUJARATI_FONT_FAMILY}`;
            }
            // Crisp white halo prevents Andaman & Nicobar outlines from cutting through text
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(3, 3.6 * this.scale);
            ctx.strokeText(label, textStartX, yc + 0.5 * this.scale);
            ctx.fillStyle = '#0F172A';
            ctx.fillText(label, textStartX, yc + 0.5 * this.scale);
          });
        }
      } else {
        drawAnnotatedIndiaMapOnCanvas(
          ctx,
          mapImg,
          drawX,
          drawY,
          drawW,
          drawH,
          this.scale,
          question.subItems,
          question.answer
        );
      }
      ctx.restore();
    }

    // 4) Draw crisp 2-column summary answer strip at bottom above footer
    if (keyBoxH > 0) {
      ctx.save();
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(this.pt(MARGIN_X), this.pt(keyBoxY), this.pt(FULL_CONTENT_W), this.pt(keyBoxH));
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = this.pt(0.65);
      ctx.strokeRect(this.pt(MARGIN_X), this.pt(keyBoxY), this.pt(FULL_CONTENT_W), this.pt(keyBoxH));
      ctx.restore();

      let ky = keyBoxY + 6;
      const leftX = MARGIN_X + 7;
      const rightX = MARGIN_X + 7 + keyColW + 8;
      for (const pair of keyPairs) {
        let ly = ky;
        for (const ln of pair.left) {
          drawMeasuredRichLine(ctx, this.scale, ln, leftX, ly, keyPt, 500, '#0F172A');
          ly += ln.heightPt;
        }
        let ry = ky;
        for (const ln of pair.right) {
          drawMeasuredRichLine(ctx, this.scale, ln, rightX, ry, keyPt, 500, '#0F172A');
          ry += ln.heightPt;
        }
        ky += pair.rowH;
      }
    }

    this.y = MAX_CONTENT_Y;
    this.trackY();
  }

  drawLastPageAttributionBanner(appLogoImg?: HTMLImageElement): void {
    this.trackY();
    const cardH = 56;
    const currentIdx = this.pages.length - 1;
    const usedMaxY = currentIdx >= 0 ? (this.pageMaxY[currentIdx] ?? MARGIN_TOP) : MARGIN_TOP;
    const canFitBottomOfCurrentPage =
      currentIdx >= 0 &&
      !this.pageIsFullWidth[currentIdx] &&
      usedMaxY + cardH + 10 <= MAX_CONTENT_Y;

    let cardTop: number;
    if (canFitBottomOfCurrentPage) {
      cardTop = MAX_CONTENT_Y - cardH - 2;
      this.lastPageDividerStopY = cardTop - 6;
    } else {
      this.newPage();
      const newIdx = this.pages.length - 1;
      this.pageIsFullWidth[newIdx] = true;
      cardTop = MARGIN_TOP + 12;
    }

    const activeIdx = this.pages.length - 1;
    const ctx = this.ctx;
    const cardX = MARGIN_X;
    const cardW = FULL_CONTENT_W;
    const radius = 8;

    const drawRoundedRectPath = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ): void => {
      const px = this.pt(x);
      const py = this.pt(y);
      const pw = this.pt(w);
      const ph = this.pt(h);
      const pr = this.pt(r);
      ctx.beginPath();
      ctx.moveTo(px + pr, py);
      ctx.lineTo(px + pw - pr, py);
      ctx.quadraticCurveTo(px + pw, py, px + pw, py + pr);
      ctx.lineTo(px + pw, py + ph - pr);
      ctx.quadraticCurveTo(px + pw, py + ph, px + pw - pr, py + ph);
      ctx.lineTo(px + pr, py + ph);
      ctx.quadraticCurveTo(px, py + ph, px, py + ph - pr);
      ctx.lineTo(px, py + pr);
      ctx.quadraticCurveTo(px, py, px + pr, py);
      ctx.closePath();
    };

    ctx.save();
    drawRoundedRectPath(cardX, cardTop, cardW, cardH, radius);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = this.pt(0.8);
    ctx.stroke();

    // Left: Transparent Quick Quiz & Paper Logo ONLY (no background box)
    const logoSlotMaxW = 66;
    const logoSlotMaxH = 46;
    const logoStartX = cardX + 8;
    let usedLogoW = logoSlotMaxW;
    if (appLogoImg && appLogoImg.naturalWidth > 0 && appLogoImg.naturalHeight > 0) {
      const logoRatio = Math.min(
        logoSlotMaxW / appLogoImg.naturalWidth,
        logoSlotMaxH / appLogoImg.naturalHeight
      );
      const drawLogoW = appLogoImg.naturalWidth * logoRatio;
      const drawLogoH = appLogoImg.naturalHeight * logoRatio;
      const logoX = logoStartX + (logoSlotMaxW - drawLogoW) / 2;
      const logoY = cardTop + (cardH - drawLogoH) / 2;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        appLogoImg,
        this.pt(logoX),
        this.pt(logoY),
        this.pt(drawLogoW),
        this.pt(drawLogoH)
      );
      ctx.restore();
      usedLogoW = logoSlotMaxW;
    }

    // Right: Download App CTA Pill Button
    const btnW = 92;
    const btnH = 28;
    const btnX = cardX + cardW - 8 - btnW;
    const btnY = cardTop + (cardH - btnH) / 2;
    drawRoundedRectPath(btnX, btnY, btnW, btnH, 6);
    ctx.fillStyle = '#1E3A8A';
    ctx.fill();
    this.drawPlainTextLine(
      'Download App',
      btnX + btnW / 2,
      btnY + 9.2,
      9.0,
      700,
      '#FFFFFF',
      'center'
    );

    // Middle: Attribution Text + Underlined Embedded Download Link
    const textX = logoStartX + usedLogoW + 10;
    const maxTextW = btnX - 10 - textX;

    this.drawPlainTextLine(
      'This paper is generated by Quick Quiz & Paper App',
      textX,
      cardTop + 7.5,
      10.2,
      700,
      '#0F172A',
      'left'
    );
    this.drawPlainTextLine(
      'App Download Link (Tap to Open):',
      textX,
      cardTop + 21.8,
      8.3,
      600,
      '#475569',
      'left'
    );

    let urlFontPt = 7.8;
    setFontScaled(ctx, this.scale, urlFontPt, 700);
    let urlW = ctx.measureText(QUICK_QUIZ_APP_DOWNLOAD_URL).width / this.scale;
    if (urlW > maxTextW && urlW > 0) {
      urlFontPt = Math.max(5.8, urlFontPt * (maxTextW / urlW));
      setFontScaled(ctx, this.scale, urlFontPt, 700);
      urlW = ctx.measureText(QUICK_QUIZ_APP_DOWNLOAD_URL).width / this.scale;
    }
    const urlY = cardTop + 34.5;
    ctx.fillStyle = '#1D4ED8';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(QUICK_QUIZ_APP_DOWNLOAD_URL, this.pt(textX), this.pt(urlY));
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = this.pt(0.6);
    ctx.beginPath();
    ctx.moveTo(this.pt(textX), this.pt(urlY + urlFontPt + 1.5));
    ctx.lineTo(this.pt(textX + Math.min(urlW, maxTextW)), this.pt(urlY + urlFontPt + 1.5));
    ctx.stroke();

    ctx.restore();

    this.appLinkHotspot = {
      pageIdx: activeIdx,
      xPt: cardX,
      yPt: cardTop,
      wPt: cardW,
      hPt: cardH,
      url: QUICK_QUIZ_APP_DOWNLOAD_URL,
    };
    this.y = Math.max(this.y, cardTop + cardH);
    this.trackY();
  }

  stampFootersAndDividers(): void {
    this.trackY();
    const centerX = MARGIN_X + this.colW + COL_GAP / 2;

    this.pages.forEach((canvas, idx) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw crisp center vertical column divider rule on every 2-column page (skip full-width map pages)
      if (this.columns === 2 && !this.pageIsFullWidth[idx]) {
        const divTop = this.pageColTopY[idx] ?? MARGIN_TOP;
        let divBottom = this.pageHasRightCol[idx]
          ? MAX_CONTENT_Y
          : Math.min(MAX_CONTENT_Y, Math.max(divTop + 20, this.pageMaxY[idx] ?? MAX_CONTENT_Y));
        if (idx === this.pages.length - 1 && this.lastPageDividerStopY !== undefined) {
          divBottom = Math.min(divBottom, this.lastPageDividerStopY);
        }
        if (divBottom > divTop + 6) {
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = this.pt(0.6);
          ctx.beginPath();
          ctx.moveTo(this.pt(centerX), this.pt(divTop));
          ctx.lineTo(this.pt(centerX), this.pt(divBottom));
          ctx.stroke();
        }
      }

      // Crisp horizontal footer separator rule
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = this.pt(0.6);
      ctx.beginPath();
      ctx.moveTo(this.pt(MARGIN_X), this.pt(FOOTER_Y - 4));
      ctx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X), this.pt(FOOTER_Y - 4));
      ctx.stroke();

      // Custom Footer: Left = KIRAN SIR | Center = QUICK BOOK | Right = 9099592283
      ctx.textBaseline = 'top';
      setFontScaled(ctx, this.scale, 9.2, 700);
      ctx.fillStyle = '#1E293B';
      ctx.textAlign = 'left';
      ctx.fillText('KIRAN SIR', this.pt(MARGIN_X), this.pt(FOOTER_Y));

      setFontScaled(ctx, this.scale, 9.6, 800);
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.fillText('QUICK BOOK', this.pt(A4_WIDTH_PT / 2), this.pt(FOOTER_Y - 0.3));

      setFontScaled(ctx, this.scale, 9.2, 700);
      ctx.fillStyle = '#1E293B';
      ctx.textAlign = 'right';
      ctx.fillText('9099592283', this.pt(A4_WIDTH_PT - MARGIN_X), this.pt(FOOTER_Y));
      ctx.textAlign = 'left';
    });
  }
}

async function renderPaperToCanvases(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  input: PaperBuildInput,
  metadata: PaperMetadata,
  scale: number,
  includeAnswers = false
): Promise<{ pager: A4CanvasPager; plan: ResolvedPaperPlan }> {
  await ensureAnekGujaratiFontLoaded(scale);
  const plan = resolvePaperLayout(blueprint, bank, input);
  const figureImages = await preloadPlanFigures(plan, includeAnswers);
  const columns: 1 | 2 = metadata.layoutColumns ?? 2;

  const isEnglish = blueprint.subjectId === 'english';
  const pager = new A4CanvasPager(scale, columns);
  pager.drawHeader(blueprint, metadata, plan.totalMarks);

  const showYearTags = Boolean(metadata.showYearTags);

  for (const section of plan.sections) {
    // Measure first sub-group heading (if any) + first question so Section Banner never orphans alone
    const firstItem = section.items[0];
    let firstItemRequiredH = 26;
    if (firstItem) {
      const firstHeadingH = firstItem.subGroupHeading
        ? pager.measureGroupHeadingHeight(firstItem.subGroupHeading)
        : 0;
      const firstQuestionH = pager.measureSlotQuestionKeepHeight(
        firstItem.slot,
        firstItem.question,
        showYearTags,
        figureImages
      );
      firstItemRequiredH = firstHeadingH + firstQuestionH;
    }

    pager.drawSectionHeader(section, firstItemRequiredH);
    let lastGroupHeading = '';

    for (const item of section.items) {
      if (item.subGroupHeading && item.subGroupHeading !== lastGroupHeading) {
        const nextQuestionH = pager.measureSlotQuestionKeepHeight(
          item.slot,
          item.question,
          showYearTags,
          figureImages
        );
        pager.drawGroupHeading(item.subGroupHeading, nextQuestionH);
        lastGroupHeading = item.subGroupHeading;
      }
      pager.drawSlotQuestion(
        item.slot,
        item.question,
        showYearTags,
        figureImages
      );
    }
  }

  if (includeAnswers && plan.sections.length > 0) {
    const hasAnyNonMapAnswer = plan.sections.some((sec) =>
      sec.items.some((it) => it.slot.format !== 'map_question')
    );
    if (hasAnyNonMapAnswer) {
      pager.drawAnswerKeyHeader(blueprint, metadata, plan.totalMarks);
    }
    let prevWasFullPageMap = false;

    for (const section of plan.sections) {
      const nonMapItems = section.items.filter((it) => it.slot.format !== 'map_question');
      if (nonMapItems.length > 0) {
        if (prevWasFullPageMap) {
          pager.newPage();
          prevWasFullPageMap = false;
        }
        const firstAnsItem = nonMapItems[0];
        const firstAnsKeepH = pager.measureAnswerItemKeepHeight(
          firstAnsItem.slot,
          firstAnsItem.question,
          figureImages
        );
        pager.drawAnswerKeySectionBanner(section, isEnglish, firstAnsKeepH);
      }

      for (const item of section.items) {
        if (item.slot.format === 'map_question') {
          pager.drawFullPageAnswerMap(section, item.slot, item.question, figureImages);
          prevWasFullPageMap = true;
        } else {
          if (prevWasFullPageMap) {
            pager.newPage();
            prevWasFullPageMap = false;
          }
          pager.drawAnswerItem(item.slot, item.question, figureImages);
        }
      }
    }
  }

  pager.drawLastPageAttributionBanner(figureImages.get(PAPER_BRAND_LOGO_URL));
  pager.stampFootersAndDividers();
  return { pager, plan };
}

export async function renderPaperPreviewPages(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  input: PaperBuildInput,
  metadata: PaperMetadata,
  includeAnswers = false
): Promise<RenderedPaperPreviewResult> {
  const { pager, plan } = await renderPaperToCanvases(
    blueprint,
    bank,
    input,
    metadata,
    PREVIEW_SCALE,
    includeAnswers
  );
  const pageDataUrls = pager.pages.map((canvas) => canvas.toDataURL('image/jpeg', 0.88));
  return {
    pageDataUrls,
    pageCount: pager.pages.length,
    totalMarks: plan.totalMarks,
    questionCount: plan.questionCount,
  };
}

export async function generatePaperPdfDocument(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  input: PaperBuildInput,
  metadata: PaperMetadata,
  includeAnswers = false
): Promise<GeneratedPaperPdfResult> {
  const { pager, plan } = await renderPaperToCanvases(
    blueprint,
    bank,
    input,
    metadata,
    PDF_SCALE,
    includeAnswers
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  pager.pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage('a4', 'portrait');
    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    pdf.addImage(imgData, 'JPEG', 0, 0, A4_WIDTH_PT, A4_HEIGHT_PT, undefined, 'FAST');
    if (pager.appLinkHotspot && pager.appLinkHotspot.pageIdx === idx) {
      const spot = pager.appLinkHotspot;
      pdf.link(spot.xPt, spot.yPt, spot.wPt, spot.hPt, { url: spot.url });
    }
  });

  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const subjectSlug =
    blueprint.subjectId === 'maths'
      ? 'Std10_Maths_Basic_18'
      : blueprint.subjectId === 'science'
        ? 'Std10_Science_11'
        : blueprint.subjectId === 'gujarati'
          ? 'Std10_Gujarati_001'
          : blueprint.subjectId === 'english'
            ? 'Std10_English_SL_16'
            : blueprint.subjectId === 'hindi'
              ? 'Std10_Hindi_SL_14'
              : blueprint.subjectId === 'sanskrit'
                ? 'Std10_Sanskrit_17'
                : blueprint.subjectId === 'tst_paper_1'
                  ? 'Std9_TST_Paper1'
                  : blueprint.subjectId === 'tst_paper_2'
                    ? 'Std9_TST_Paper2'
                    : 'Std10_SocialScience_10';
  const marksSlug = `${plan.totalMarks}M`;
  const ansSlug = includeAnswers ? '_WithAnswers' : '';
  const examSlug = sanitizeFileName(metadata.examName || 'Paper');
  const fileName = `${subjectSlug}_${marksSlug}${ansSlug}_${examSlug || 'Paper'}_${stamp}.pdf`;

  const dataUrl = pdf.output('datauristring');
  const blob = pdf.output('blob');

  return {
    fileName,
    pageCount: pager.pages.length,
    totalMarks: plan.totalMarks,
    questionCount: plan.questionCount,
    dataUrl,
    blob,
  };
}

function triggerBrowserDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function downloadGeneratedPaperPdf(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  input: PaperBuildInput,
  metadata: PaperMetadata,
  includeAnswers = false
): Promise<{ fileName: string; pageCount: number }> {
  const res = await generatePaperPdfDocument(
    blueprint,
    bank,
    input,
    metadata,
    includeAnswers
  );
  if (typeof window !== 'undefined' && window.AndroidBridge?.saveExportedFile) {
    window.AndroidBridge.saveExportedFile(res.fileName, res.dataUrl);
  } else {
    triggerBrowserDownload(res.blob, res.fileName);
  }
  return { fileName: res.fileName, pageCount: res.pageCount };
}

export async function shareGeneratedPaperPdfOnWhatsApp(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  input: PaperBuildInput,
  metadata: PaperMetadata,
  includeAnswers = false
): Promise<{ fileName: string; pageCount: number }> {
  const res = await generatePaperPdfDocument(
    blueprint,
    bank,
    input,
    metadata,
    includeAnswers
  );
  const subjectTitle = formatSubjectDisplayTitle(blueprint);
  const message = [
    metadata.schoolName.trim() || 'ધોરણ 10 પેપર',
    `${subjectTitle}${metadata.examName.trim() ? ` — ${metadata.examName.trim()}` : ''}${includeAnswers ? ' (ઉત્તરવહી સાથે)' : ''}`,
    `કુલ ગુણ : ${res.totalMarks} | સમય : ${metadata.examTime.trim() || blueprint.defaultTime}`,
  ]
    .filter(Boolean)
    .join('\n');

  if (typeof window !== 'undefined' && window.AndroidBridge?.sharePdfOnWhatsApp) {
    window.AndroidBridge.sharePdfOnWhatsApp(res.fileName, message, res.dataUrl);
    return { fileName: res.fileName, pageCount: res.pageCount };
  }

  if (typeof navigator !== 'undefined' && 'share' in navigator) {
    try {
      const file = new File([res.blob], res.fileName, { type: 'application/pdf' });
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (!nav.canShare || nav.canShare({ files: [file] })) {
        await navigator.share({
          title: subjectTitle,
          text: message,
          files: [file],
        });
        return { fileName: res.fileName, pageCount: res.pageCount };
      }
    } catch {
      // Fall through to browser download
    }
  }

  triggerBrowserDownload(res.blob, res.fileName);
  return { fileName: res.fileName, pageCount: res.pageCount };
}

export async function printGeneratedPaperPdf(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  input: PaperBuildInput,
  metadata: PaperMetadata,
  includeAnswers = false
): Promise<{ fileName: string; pageCount: number }> {
  const res = await generatePaperPdfDocument(
    blueprint,
    bank,
    input,
    metadata,
    includeAnswers
  );
  const jobName = `${formatSubjectDisplayTitle(blueprint)} - ${metadata.examName.trim() || 'Paper'}${includeAnswers ? ' (With Answers)' : ''}`;

  if (typeof window !== 'undefined' && window.AndroidBridge?.printPdfDocument) {
    window.AndroidBridge.printPdfDocument(jobName, res.dataUrl);
    return { fileName: res.fileName, pageCount: res.pageCount };
  }

  const url = URL.createObjectURL(res.blob);
  const win = window.open(url, '_blank');
  if (win) {
    win.addEventListener('load', () => {
      try {
        win.focus();
        win.print();
      } catch {
        // User can print from PDF viewer toolbar
      }
    });
  } else {
    window.print();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return { fileName: res.fileName, pageCount: res.pageCount };
}
