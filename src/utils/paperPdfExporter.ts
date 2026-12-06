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

// A4 geometry in PostScript points (1pt = 1/72 inch; A4 = 210mm x 297mm)
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const PDF_SCALE = 2.5; // 180 DPI canvas: razor-sharp Gujarati printing & compact PDF size
const PREVIEW_SCALE = 1.45; // Fast crisp WYSIWYG A4 preview thumbnails (exact same layout math)

const MARGIN_X = 28;
const MARGIN_TOP = 24;
const MARGIN_BOTTOM = 26;
const CONTENT_W = A4_WIDTH_PT - MARGIN_X * 2; // ~539.28pt
const FOOTER_Y = A4_HEIGHT_PT - 14;
const MAX_CONTENT_Y = A4_HEIGHT_PT - MARGIN_BOTTOM - 8;

const FONT_FAMILY = '"Anek Gujarati", "Noto Sans Gujarati", sans-serif';
const BODY_PT = 11; // Strict user spec: 11pt Anek Gujarati
const BODY_LINE_H = 14.8; // Balanced Gujarati matra spacing (compact, neither cramped nor sparse)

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

const SECTION_ORDER: PaperSectionId[] = ['A', 'B', 'C', 'D'];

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
};

function getCustomSectionInstruction(sectionId: PaperSectionId, sectionMarks: number): string {
  switch (sectionId) {
    case 'A':
      return `નીચે આપેલા હેતુલક્ષી પ્રશ્નોના સૂચના મુજબ જવાબ લખો. (કુલ ${sectionMarks} ગુણ)`;
    case 'B':
      return `નીચે આપેલા પ્રશ્નોના ટૂંકમાં જવાબ આપો. (દરેકના 2 ગુણ • કુલ ${sectionMarks} ગુણ)`;
    case 'C':
      return `નીચે આપેલા પ્રશ્નોના માગ્યા મુજબ જવાબ આપો. (દરેકના 3 ગુણ • કુલ ${sectionMarks} ગુણ)`;
    case 'D':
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
        secMarks += slot.marks;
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
      generalInstructions: blueprint.generalInstructions,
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

      const span =
        item.format === 'matching_table' &&
        question.matchingTable &&
        question.matchingTable.leftItems.length > 0
          ? question.matchingTable.leftItems.length
          : 1;

      const questionNumbers = Array.from({ length: span }, (_, i) => runningQNum + i);
      runningQNum += span;

      const itemMarks =
        item.marks > 0 ? item.marks : span > 1 ? span : (bpSec?.marksPerQuestion ?? 1);
      sectionMarks += itemMarks;

      const subGroupHeading =
        sectionId === 'A' ? CUSTOM_SUBGROUP_HEADINGS[item.format] : undefined;

      const syntheticSlot: PaperSlotSpec = {
        slotKey: `custom_${sectionId}_${idx}_${item.questionId}`,
        questionNumbers,
        label:
          questionNumbers.length === 1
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
      instruction: getCustomSectionInstruction(sectionId, sectionMarks),
      marksPerQuestion: bpSec?.marksPerQuestion ?? 1,
      sectionMarks,
      items: resolvedItems,
    });
  }

  const questionCount = Math.max(0, runningQNum - 1);
  const generalInstructions = [
    `(1) આ પ્રશ્નપત્રમાં કુલ ${questionCount} પ્રશ્નો અને કુલ ${totalMarks} ગુણ છે.`,
    `(2) બધા જ પ્રશ્નોના જવાબ સ્પષ્ટ અને સુવાચ્ય અક્ષરે લખો.`,
    `(3) જમણી બાજુના અંક દરેક વિભાગના કુલ ગુણ દર્શાવે છે.`,
  ];

  return {
    mode: 'custom_marks',
    totalMarks,
    questionCount,
    generalInstructions,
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
  ctx.font = `${weight} ${sizePt * scale}px ${FONT_FAMILY}`;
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
  plan: ResolvedPaperPlan
): Promise<Map<string, HTMLImageElement>> {
  const urls = new Set<string>();
  for (const section of plan.sections) {
    for (const item of section.items) {
      if (item.question.figureUrl) {
        urls.add(item.question.figureUrl);
      }
    }
  }
  const map = new Map<string, HTMLImageElement>();
  if (urls.size === 0) return map;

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

function wrapTextScaled(
  ctx: CanvasRenderingContext2D,
  scale: number,
  text: string,
  maxWidthPt: number
): string[] {
  const maxWidthPx = maxWidthPt * scale;
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0) lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidthPx) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = '';
        }
        if (ctx.measureText(word).width <= maxWidthPx) {
          current = word;
        } else {
          let chunk = '';
          for (const ch of Array.from(word)) {
            if (ctx.measureText(chunk + ch).width <= maxWidthPx) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : [''];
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

interface McqLayout {
  mode: '1row' | '2row' | '4row';
  rows: string[][];
  colWidthPt: number;
  heightPt: number;
}

function measureMcqLayout(
  ctx: CanvasRenderingContext2D,
  scale: number,
  options: string[],
  indentPt: number
): McqLayout {
  setFontScaled(ctx, scale, BODY_PT, 400);
  const labels = ['(A)', '(B)', '(C)', '(D)'];
  const formatted = options
    .slice(0, 4)
    .map((opt, idx) => `${labels[idx] ?? `(${idx + 1})`} ${opt}`);
  const availW = CONTENT_W - indentPt;

  if (formatted.length === 4) {
    const col4 = (availW - 18) / 4;
    const fits4 = formatted.every((f) => ctx.measureText(f).width <= col4 * scale);
    if (fits4) {
      return {
        mode: '1row',
        rows: [formatted],
        colWidthPt: availW / 4,
        heightPt: BODY_LINE_H,
      };
    }

    const col2 = (availW - 12) / 2;
    const fits2 = formatted.every((f) => ctx.measureText(f).width <= col2 * scale);
    if (fits2) {
      return {
        mode: '2row',
        rows: [
          [formatted[0], formatted[1]],
          [formatted[2], formatted[3]],
        ],
        colWidthPt: availW / 2,
        heightPt: BODY_LINE_H * 2,
      };
    }
  }

  let totalLines = 0;
  for (const item of formatted) {
    totalLines += wrapTextScaled(ctx, scale, item, availW).length;
  }
  return {
    mode: '4row',
    rows: formatted.map((f) => [f]),
    colWidthPt: availW,
    heightPt: totalLines * BODY_LINE_H,
  };
}

interface MeasuredMatchingTable {
  rowHeights: number[];
  leftLines: string[][];
  rightLines: string[][];
  leftColW: number;
  rightColW: number;
  headerH: number;
  totalH: number;
}

function formatLeftMatchCell(raw: string, qNum?: number): string {
  const clean = raw.trim();
  if (!clean) return '';
  if (qNum === undefined) return clean;
  if (/^\d+\s*[.)]/.test(clean)) return clean;
  return `${qNum}. ${clean}`;
}

function measureMatchingTable(
  ctx: CanvasRenderingContext2D,
  scale: number,
  slot: PaperSlotSpec,
  table: PaperMatchingTable,
  indentPt: number
): MeasuredMatchingTable {
  const tableW = CONTENT_W - indentPt;
  const leftColW = tableW * 0.46;
  const rightColW = tableW * 0.54;
  const padX = 6;
  const padY = 3;
  const rowCount = Math.max(table.leftItems.length, table.rightItems.length);

  setFontScaled(ctx, scale, BODY_PT, 400);
  const leftLines: string[][] = [];
  const rightLines: string[][] = [];
  const rowHeights: number[] = [];

  for (let i = 0; i < rowCount; i++) {
    const lRaw = table.leftItems[i] ?? '';
    const lText = formatLeftMatchCell(lRaw, slot.questionNumbers[i]);
    const rObj = table.rightItems[i];
    const rText = rObj ? `${rObj.label} ${rObj.text}`.trim() : '';
    const lWrapped = lText ? wrapTextScaled(ctx, scale, lText, leftColW - padX * 2) : [''];
    const rWrapped = rText ? wrapTextScaled(ctx, scale, rText, rightColW - padX * 2) : [''];
    leftLines.push(lWrapped);
    rightLines.push(rWrapped);
    const maxLines = Math.max(lWrapped.length, rWrapped.length, 1);
    rowHeights.push(maxLines * (BODY_LINE_H - 0.8) + padY * 2);
  }

  const headerH = BODY_LINE_H + padY * 2;
  const totalH = headerH + rowHeights.reduce((acc, h) => acc + h, 0) + 4;
  return { rowHeights, leftLines, rightLines, leftColW, rightColW, headerH, totalH };
}

interface MeasuredDataTable {
  colWidths: number[];
  rowHeights: number[];
  cellLines: string[][][];
  totalH: number;
}

function measureDataTable(
  ctx: CanvasRenderingContext2D,
  scale: number,
  table: PaperDataTable,
  indentPt: number
): MeasuredDataTable {
  const tableW = CONTENT_W - indentPt;
  const allRows = table.rows;
  const numCols = Math.max(...allRows.map((r) => r.length), 1);
  const firstColW = Math.min(115, tableW * 0.25);
  const otherColW = numCols > 1 ? (tableW - firstColW) / (numCols - 1) : tableW;
  const colWidths = Array.from({ length: numCols }, (_, i) =>
    i === 0 ? firstColW : otherColW
  );

  const padX = 4;
  const padY = 3;
  const cellLines: string[][][] = [];
  const rowHeights: number[] = [];

  allRows.forEach((row, rIdx) => {
    setFontScaled(ctx, scale, BODY_PT, rIdx === 0 ? 700 : 400);
    const wrappedRow: string[][] = [];
    let maxLines = 1;
    for (let c = 0; c < numCols; c++) {
      const txt = row[c] ?? '';
      const lines = wrapTextScaled(ctx, scale, txt, Math.max(24, colWidths[c] - padX * 2));
      wrappedRow.push(lines);
      if (lines.length > maxLines) maxLines = lines.length;
    }
    cellLines.push(wrappedRow);
    rowHeights.push(maxLines * (BODY_LINE_H - 1) + padY * 2);
  });

  return {
    colWidths,
    rowHeights,
    cellLines,
    totalH: rowHeights.reduce((a, b) => a + b, 0) + 4,
  };
}

class A4CanvasPager {
  readonly scale: number;
  readonly canvasW: number;
  readonly canvasH: number;
  pages: HTMLCanvasElement[] = [];
  ctx!: CanvasRenderingContext2D;
  y = MARGIN_TOP;

  constructor(scale = PDF_SCALE) {
    this.scale = scale;
    this.canvasW = Math.round(A4_WIDTH_PT * scale);
    this.canvasH = Math.round(A4_HEIGHT_PT * scale);
    this.newPage();
  }

  private pt(val: number): number {
    return val * this.scale;
  }

  newPage(): void {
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
    this.ctx = ctx;
    this.y = MARGIN_TOP;
  }

  ensureSpace(requiredPt: number): void {
    if (this.y + requiredPt > MAX_CONTENT_Y && this.y > MARGIN_TOP + 6) {
      this.newPage();
    }
  }

  drawTextLine(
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
    ctx.textAlign = align;
    ctx.fillText(text, this.pt(xPt), this.pt(yPt));
    ctx.textAlign = 'left';
  }

  drawHeader(
    blueprint: PaperBlueprint,
    metadata: PaperMetadata,
    resolvedMarks: number
  ): void {
    const ctx = this.ctx;
    const schoolName =
      metadata.schoolName.trim() ||
      'ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ, ગાંધીનગર';
    const examName =
      metadata.examName.trim() || `વાર્ષિક / પ્રિલિમ પરીક્ષા — ${blueprint.standardLabel}`;
    const subjectLine = `વિષય : ${formatSubjectDisplayTitle(blueprint)}`;
    const dateLine = `તારીખ : ${formatDateDisplay(metadata.examDate)}`;
    const timeLine = `સમય : ${metadata.examTime.trim() || blueprint.defaultTime}`;
    const marksLine = `કુલ ગુણ : ${resolvedMarks}`;

    setFontScaled(ctx, this.scale, 13, 700);
    const schoolLines = wrapTextScaled(ctx, this.scale, schoolName, CONTENT_W - 20);
    setFontScaled(ctx, this.scale, 11.5, 700);
    const examLines = wrapTextScaled(ctx, this.scale, examName, CONTENT_W - 20);

    const boxTop = this.y;
    const padY = 6;
    const headerContentH =
      padY +
      schoolLines.length * 16.5 +
      examLines.length * 15 +
      6 +
      BODY_LINE_H * 2 +
      padY;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(CONTENT_W), this.pt(headerContentH));
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = this.pt(1.1);
    ctx.strokeRect(
      this.pt(MARGIN_X),
      this.pt(boxTop),
      this.pt(CONTENT_W),
      this.pt(headerContentH)
    );

    let cy = boxTop + padY;
    for (const line of schoolLines) {
      this.drawTextLine(line, A4_WIDTH_PT / 2, cy, 13, 700, '#0F172A', 'center');
      cy += 16.5;
    }
    for (const line of examLines) {
      this.drawTextLine(line, A4_WIDTH_PT / 2, cy, 11.5, 700, '#1E293B', 'center');
      cy += 15;
    }

    cy += 2;
    ctx.beginPath();
    ctx.moveTo(this.pt(MARGIN_X + 6), this.pt(cy));
    ctx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X - 6), this.pt(cy));
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = this.pt(0.6);
    ctx.stroke();
    cy += 4;

    this.drawTextLine(subjectLine, MARGIN_X + 8, cy, BODY_PT, 700, '#0F172A', 'left');
    this.drawTextLine(
      marksLine,
      A4_WIDTH_PT - MARGIN_X - 8,
      cy,
      BODY_PT,
      700,
      '#0F172A',
      'right'
    );
    cy += BODY_LINE_H;

    this.drawTextLine(dateLine, MARGIN_X + 8, cy, BODY_PT, 600, '#0F172A', 'left');
    this.drawTextLine(
      timeLine,
      A4_WIDTH_PT - MARGIN_X - 8,
      cy,
      BODY_PT,
      600,
      '#0F172A',
      'right'
    );

    this.y = boxTop + headerContentH + 6;
  }

  drawGeneralInstructions(instructions: string[]): void {
    if (instructions.length === 0) return;
    setFontScaled(this.ctx, this.scale, BODY_PT, 400);

    const wrappedBullets = instructions.map((inst) =>
      wrapTextScaled(this.ctx, this.scale, inst, CONTENT_W - 14)
    );
    const totalLines = wrappedBullets.reduce((acc, lines) => acc + lines.length, 0);
    const boxH = 5 + BODY_LINE_H + totalLines * (BODY_LINE_H - 0.6) + 5;

    this.ensureSpace(boxH);
    const drawCtx = this.ctx;
    const boxTop = this.y;

    drawCtx.fillStyle = '#F8FAFC';
    drawCtx.fillRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(CONTENT_W), this.pt(boxH));
    drawCtx.strokeStyle = '#94A3B8';
    drawCtx.lineWidth = this.pt(0.6);
    drawCtx.strokeRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(CONTENT_W), this.pt(boxH));

    let cy = boxTop + 5;
    this.drawTextLine('સૂચનાઓ :', MARGIN_X + 7, cy, BODY_PT, 700, '#0F172A');
    cy += BODY_LINE_H;

    for (const lines of wrappedBullets) {
      for (const line of lines) {
        this.drawTextLine(line, MARGIN_X + 7, cy, BODY_PT, 400, '#1E293B');
        cy += BODY_LINE_H - 0.6;
      }
    }

    this.y = boxTop + boxH + 7;
  }

  drawSectionHeader(
    section: Pick<PaperSectionSpec, 'title' | 'marksBadge' | 'instruction'>,
    firstItemMinHeightPt = 38
  ): void {
    setFontScaled(this.ctx, this.scale, BODY_PT, 600);
    const instLines = wrapTextScaled(this.ctx, this.scale, section.instruction, CONTENT_W - 4);
    const bannerH = 19;
    const totalNeeded = bannerH + 4 + instLines.length * BODY_LINE_H + Math.max(38, firstItemMinHeightPt);
    this.ensureSpace(Math.min(totalNeeded, MAX_CONTENT_Y - MARGIN_TOP));

    const drawCtx = this.ctx;
    const top = this.y;
    drawCtx.fillStyle = '#F1F5F9';
    drawCtx.fillRect(this.pt(MARGIN_X), this.pt(top), this.pt(CONTENT_W), this.pt(bannerH));
    drawCtx.strokeStyle = '#334155';
    drawCtx.lineWidth = this.pt(0.8);
    drawCtx.beginPath();
    drawCtx.moveTo(this.pt(MARGIN_X), this.pt(top));
    drawCtx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X), this.pt(top));
    drawCtx.moveTo(this.pt(MARGIN_X), this.pt(top + bannerH));
    drawCtx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X), this.pt(top + bannerH));
    drawCtx.stroke();

    this.drawTextLine(section.title, A4_WIDTH_PT / 2, top + 3.5, 11.5, 700, '#0F172A', 'center');
    this.drawTextLine(
      section.marksBadge,
      A4_WIDTH_PT - MARGIN_X - 6,
      top + 3.5,
      BODY_PT,
      700,
      '#0F172A',
      'right'
    );

    this.y = top + bannerH + 4;
    for (const line of instLines) {
      this.drawTextLine(line, MARGIN_X + 2, this.y, BODY_PT, 600, '#0F172A');
      this.y += BODY_LINE_H;
    }
    this.y += 2;
  }

  drawGroupHeading(heading: string): void {
    const ctx = this.ctx;
    setFontScaled(ctx, this.scale, BODY_PT, 700);
    const lines = wrapTextScaled(ctx, this.scale, heading, CONTENT_W - 4);
    this.ensureSpace(lines.length * BODY_LINE_H + 34);
    this.y += 3;
    for (const line of lines) {
      this.drawTextLine(line, MARGIN_X + 2, this.y, BODY_PT, 700, '#0F172A');
      this.y += BODY_LINE_H;
    }
    this.y += 1.5;
  }

  drawSlotQuestion(
    slot: PaperSlotSpec,
    question: PaperQuestionItem,
    showYearTags: boolean,
    figureImages?: Map<string, HTMLImageElement>
  ): void {
    const ctx = this.ctx;
    const prefix = formatSlotNumberLabel(slot);
    setFontScaled(ctx, this.scale, BODY_PT, 700);
    const prefixW = ctx.measureText(prefix).width / this.scale;
    const indentPt = Math.max(22, Math.ceil(prefixW + 5));
    const textW = CONTENT_W - indentPt;

    const promptText = formatQuestionPrompt(slot, question, showYearTags);

    setFontScaled(ctx, this.scale, BODY_PT, 400);
    const promptLines = wrapTextScaled(ctx, this.scale, promptText, textW);
    let blockH = promptLines.length * BODY_LINE_H;

    // Measure question diagram/figure proportionally in A4 points
    let figureBox: { img: HTMLImageElement; wPt: number; hPt: number } | null = null;
    if (question.figureUrl && figureImages) {
      const loadedImg = figureImages.get(question.figureUrl);
      if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
        const maxWPt = Math.min(textW - 14, 265);
        const maxHPt = Math.min(Math.max(question.figureMaxHeightPt ?? 112, 54), 190);
        const ratio = Math.min(maxWPt / loadedImg.naturalWidth, maxHPt / loadedImg.naturalHeight);
        figureBox = {
          img: loadedImg,
          wPt: Math.max(28, loadedImg.naturalWidth * ratio),
          hPt: Math.max(28, loadedImg.naturalHeight * ratio),
        };
        blockH += figureBox.hPt + 8;
      }
    }

    let mcqLayout: McqLayout | null = null;
    if (question.options && question.options.length > 0 && slot.format === 'mcq') {
      mcqLayout = measureMcqLayout(ctx, this.scale, question.options, indentPt);
      blockH += mcqLayout.heightPt + 1.5;
    }

    let matchingMeasured: MeasuredMatchingTable | null = null;
    if (question.matchingTable) {
      matchingMeasured = measureMatchingTable(
        ctx,
        this.scale,
        slot,
        question.matchingTable,
        indentPt
      );
      blockH += matchingMeasured.totalH + 2;
    }

    let dataTableMeasured: MeasuredDataTable | null = null;
    if (question.dataTable && question.dataTable.rows.length > 0) {
      dataTableMeasured = measureDataTable(ctx, this.scale, question.dataTable, indentPt);
      blockH += dataTableMeasured.totalH + 3;
    }

    let subItemTwoCol = false;
    let wrappedSubItems: string[][] = [];
    if (question.subItems && question.subItems.length > 0) {
      setFontScaled(ctx, this.scale, BODY_PT, 400);
      const halfW = (textW - 12) / 2;
      const canTwoCol =
        question.subItems.length >= 2 &&
        question.subItems.length <= 6 &&
        question.subItems.every((s) => ctx.measureText(s).width <= this.pt(halfW));
      if (canTwoCol) {
        subItemTwoCol = true;
        const rowsCount = Math.ceil(question.subItems.length / 2);
        blockH += rowsCount * BODY_LINE_H + 1.5;
      } else {
        wrappedSubItems = question.subItems.map((s) =>
          wrapTextScaled(ctx, this.scale, s, textW - 8)
        );
        blockH +=
          wrappedSubItems.reduce((acc, ls) => acc + ls.length, 0) * BODY_LINE_H + 1.5;
      }
    }

    const gapAfter =
      slot.format === 'matching_table' || question.dataTable || figureBox ? 5 : 3.2;

    this.ensureSpace(Math.min(blockH + gapAfter, MAX_CONTENT_Y - MARGIN_TOP));

    // IMPORTANT: Always grab the active page's context AFTER ensureSpace() in case a new page was created!
    const drawCtx = this.ctx;

    this.drawTextLine(prefix, MARGIN_X, this.y, BODY_PT, 700, '#0F172A');
    for (const line of promptLines) {
      this.drawTextLine(line, MARGIN_X + indentPt, this.y, BODY_PT, 400, '#0F172A');
      this.y += BODY_LINE_H;
    }

    if (figureBox) {
      this.y += 3;
      const figX = MARGIN_X + indentPt + 4;
      const pad = 2;
      const prevSmooth = drawCtx.imageSmoothingEnabled;
      const prevQuality = drawCtx.imageSmoothingQuality;
      drawCtx.fillStyle = '#FFFFFF';
      drawCtx.fillRect(
        this.pt(figX - pad),
        this.pt(this.y - pad),
        this.pt(figureBox.wPt + pad * 2),
        this.pt(figureBox.hPt + pad * 2)
      );
      drawCtx.imageSmoothingEnabled = true;
      drawCtx.imageSmoothingQuality = 'high';
      drawCtx.drawImage(
        figureBox.img,
        this.pt(figX),
        this.pt(this.y),
        this.pt(figureBox.wPt),
        this.pt(figureBox.hPt)
      );
      drawCtx.imageSmoothingEnabled = prevSmooth;
      drawCtx.imageSmoothingQuality = prevQuality;
      drawCtx.strokeStyle = '#CBD5E1';
      drawCtx.lineWidth = this.pt(0.5);
      drawCtx.strokeRect(
        this.pt(figX - pad),
        this.pt(this.y - pad),
        this.pt(figureBox.wPt + pad * 2),
        this.pt(figureBox.hPt + pad * 2)
      );
      this.y += figureBox.hPt + 5;
    }

    if (mcqLayout) {
      this.y += 1;
      if (mcqLayout.mode === '1row' || mcqLayout.mode === '2row') {
        for (const row of mcqLayout.rows) {
          row.forEach((cell, cIdx) => {
            this.drawTextLine(
              cell,
              MARGIN_X + indentPt + cIdx * mcqLayout!.colWidthPt,
              this.y,
              BODY_PT,
              400,
              '#0F172A'
            );
          });
          this.y += BODY_LINE_H;
        }
      } else {
        setFontScaled(drawCtx, this.scale, BODY_PT, 400);
        for (const row of mcqLayout.rows) {
          const lines = wrapTextScaled(drawCtx, this.scale, row[0], CONTENT_W - indentPt);
          for (const line of lines) {
            this.drawTextLine(line, MARGIN_X + indentPt, this.y, BODY_PT, 400, '#0F172A');
            this.y += BODY_LINE_H;
          }
        }
      }
    }

    if (question.matchingTable && matchingMeasured) {
      this.y += 2;
      this.drawMatchingTableBlock(question.matchingTable, matchingMeasured, indentPt);
    }

    if (question.dataTable && dataTableMeasured) {
      this.y += 2.5;
      this.drawDataTableBlock(dataTableMeasured, indentPt);
    }

    if (question.subItems && question.subItems.length > 0) {
      this.y += 1.5;
      if (subItemTwoCol) {
        const halfW = (textW - 10) / 2;
        for (let i = 0; i < question.subItems.length; i += 2) {
          this.drawTextLine(
            question.subItems[i],
            MARGIN_X + indentPt + 4,
            this.y,
            BODY_PT,
            400,
            '#0F172A'
          );
          if (question.subItems[i + 1]) {
            this.drawTextLine(
              question.subItems[i + 1],
              MARGIN_X + indentPt + 4 + halfW + 6,
              this.y,
              BODY_PT,
              400,
              '#0F172A'
            );
          }
          this.y += BODY_LINE_H;
        }
      } else {
        for (const lines of wrappedSubItems) {
          for (const line of lines) {
            this.drawTextLine(line, MARGIN_X + indentPt + 6, this.y, BODY_PT, 400, '#0F172A');
            this.y += BODY_LINE_H;
          }
        }
      }
    }

    this.y += gapAfter;
  }

  private drawMatchingTableBlock(
    table: PaperMatchingTable,
    measured: MeasuredMatchingTable,
    indentPt: number
  ): void {
    const ctx = this.ctx;
    const x0 = MARGIN_X + indentPt;
    const totalW = measured.leftColW + measured.rightColW;
    const padX = 6;
    const padY = 3;

    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(this.pt(x0), this.pt(this.y), this.pt(totalW), this.pt(measured.headerH));
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = this.pt(0.65);
    ctx.strokeRect(
      this.pt(x0),
      this.pt(this.y),
      this.pt(measured.leftColW),
      this.pt(measured.headerH)
    );
    ctx.strokeRect(
      this.pt(x0 + measured.leftColW),
      this.pt(this.y),
      this.pt(measured.rightColW),
      this.pt(measured.headerH)
    );

    this.drawTextLine(
      table.leftHeader || 'વિભાગ – અ',
      x0 + measured.leftColW / 2,
      this.y + padY,
      BODY_PT,
      700,
      '#0F172A',
      'center'
    );
    this.drawTextLine(
      table.rightHeader || 'વિભાગ – બ',
      x0 + measured.leftColW + measured.rightColW / 2,
      this.y + padY,
      BODY_PT,
      700,
      '#0F172A',
      'center'
    );
    this.y += measured.headerH;

    for (let r = 0; r < measured.rowHeights.length; r++) {
      const rh = measured.rowHeights[r];
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = this.pt(0.55);
      ctx.strokeRect(this.pt(x0), this.pt(this.y), this.pt(measured.leftColW), this.pt(rh));
      ctx.strokeRect(
        this.pt(x0 + measured.leftColW),
        this.pt(this.y),
        this.pt(measured.rightColW),
        this.pt(rh)
      );

      let ly = this.y + padY;
      for (const line of measured.leftLines[r]) {
        if (line) this.drawTextLine(line, x0 + padX, ly, BODY_PT, 400, '#0F172A');
        ly += BODY_LINE_H - 0.8;
      }
      let ry = this.y + padY;
      for (const line of measured.rightLines[r]) {
        if (line) {
          this.drawTextLine(line, x0 + measured.leftColW + padX, ry, BODY_PT, 400, '#0F172A');
        }
        ry += BODY_LINE_H - 0.8;
      }
      this.y += rh;
    }
    this.y += 2;
  }

  private drawDataTableBlock(measured: MeasuredDataTable, indentPt: number): void {
    const ctx = this.ctx;
    const x0 = MARGIN_X + indentPt;
    const padX = 4;
    const padY = 3;

    measured.cellLines.forEach((rowCells, rIdx) => {
      const rh = measured.rowHeights[rIdx];
      let cx = x0;
      rowCells.forEach((lines, cIdx) => {
        const cw = measured.colWidths[cIdx];
        if (rIdx === 0 || cIdx === 0) {
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(this.pt(cx), this.pt(this.y), this.pt(cw), this.pt(rh));
        }
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = this.pt(0.55);
        ctx.strokeRect(this.pt(cx), this.pt(this.y), this.pt(cw), this.pt(rh));

        let ly = this.y + padY;
        const align: CanvasTextAlign = cIdx === 0 ? 'left' : 'center';
        const tx = cIdx === 0 ? cx + padX : cx + cw / 2;
        const weight = rIdx === 0 || cIdx === 0 ? 700 : 400;
        for (const line of lines) {
          this.drawTextLine(line, tx, ly, BODY_PT, weight, '#0F172A', align);
          ly += BODY_LINE_H - 1;
        }
        cx += cw;
      });
      this.y += rh;
    });
    this.y += 2;
  }

  stampFooters(blueprint: PaperBlueprint, metadata: PaperMetadata): void {
    const total = this.pages.length;
    const leftNote = `${metadata.schoolName.trim() || blueprint.standardLabel} • ${formatSubjectDisplayTitle(blueprint)}`;
    this.pages.forEach((canvas, idx) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = this.pt(0.5);
      ctx.beginPath();
      ctx.moveTo(this.pt(MARGIN_X), this.pt(FOOTER_Y - 4));
      ctx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X), this.pt(FOOTER_Y - 4));
      ctx.stroke();

      setFontScaled(ctx, this.scale, 9, 500);
      ctx.fillStyle = '#64748B';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillText(leftNote.slice(0, 68), this.pt(MARGIN_X), this.pt(FOOTER_Y));
      ctx.textAlign = 'right';
      ctx.fillText(
        `પૃષ્ઠ ${idx + 1} / ${total}`,
        this.pt(A4_WIDTH_PT - MARGIN_X),
        this.pt(FOOTER_Y)
      );
      ctx.textAlign = 'left';
    });
  }

  drawAnswerKeyHeader(
    blueprint: PaperBlueprint,
    metadata: PaperMetadata,
    resolvedMarks: number
  ): void {
    this.newPage();
    const ctx = this.ctx;
    const title = 'ઉત્તરવહી (ANSWER KEY)';
    const subLine = `${formatSubjectDisplayTitle(blueprint)}${metadata.examName.trim() ? ` • ${metadata.examName.trim()}` : ''} • કુલ ગુણ : ${resolvedMarks}`;

    const boxTop = this.y;
    const boxH = 42;
    ctx.fillStyle = '#ECFDF5';
    ctx.fillRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(CONTENT_W), this.pt(boxH));
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = this.pt(1.1);
    ctx.strokeRect(this.pt(MARGIN_X), this.pt(boxTop), this.pt(CONTENT_W), this.pt(boxH));

    this.drawTextLine(title, A4_WIDTH_PT / 2, boxTop + 6, 13, 700, '#065F46', 'center');
    this.drawTextLine(subLine, A4_WIDTH_PT / 2, boxTop + 23.5, BODY_PT, 600, '#0F172A', 'center');
    this.y = boxTop + boxH + 8;
  }

  drawAnswerKeySectionBanner(section: ResolvedRenderSection): void {
    const bannerH = 19;
    this.ensureSpace(bannerH + 30);
    const drawCtx = this.ctx;
    const top = this.y;
    drawCtx.fillStyle = '#F1F5F9';
    drawCtx.fillRect(this.pt(MARGIN_X), this.pt(top), this.pt(CONTENT_W), this.pt(bannerH));
    drawCtx.strokeStyle = '#334155';
    drawCtx.lineWidth = this.pt(0.75);
    drawCtx.beginPath();
    drawCtx.moveTo(this.pt(MARGIN_X), this.pt(top));
    drawCtx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X), this.pt(top));
    drawCtx.moveTo(this.pt(MARGIN_X), this.pt(top + bannerH));
    drawCtx.lineTo(this.pt(A4_WIDTH_PT - MARGIN_X), this.pt(top + bannerH));
    drawCtx.stroke();

    this.drawTextLine(
      `${section.title} — ઉત્તરો`,
      A4_WIDTH_PT / 2,
      top + 3.5,
      11.5,
      700,
      '#0F172A',
      'center'
    );
    this.drawTextLine(
      section.marksBadge,
      A4_WIDTH_PT - MARGIN_X - 6,
      top + 3.5,
      BODY_PT,
      700,
      '#0F172A',
      'right'
    );
    this.y = top + bannerH + 5;
  }

  drawAnswerItem(slot: PaperSlotSpec, question: PaperQuestionItem): void {
    const ctx = this.ctx;
    const prefix = formatSlotNumberLabel(slot);
    setFontScaled(ctx, this.scale, BODY_PT, 700);
    const prefixW = ctx.measureText(prefix).width / this.scale;
    const indentPt = Math.max(24, Math.ceil(prefixW + 6));
    const textW = CONTENT_W - indentPt;

    let rawAnswer = (question.answer ?? '').trim();
    if (!rawAnswer) {
      rawAnswer = '—';
    }

    // For matching tables, align numbered lines (1), (2)... to the slot's actual paper question numbers
    if (slot.format === 'matching_table' && slot.questionNumbers.length > 1) {
      const splitLines = rawAnswer.split('\n');
      rawAnswer = splitLines
        .map((ln, idx) => {
          const qn = slot.questionNumbers[idx];
          if (qn === undefined) return ln;
          return ln.replace(/^\(\d+\)\s*/, `(${qn}) `);
        })
        .join('\n');
    }

    setFontScaled(ctx, this.scale, BODY_PT, 400);
    const wrappedLines = wrapTextScaled(ctx, this.scale, rawAnswer, textW);

    // Ensure at least the prefix + first 2 lines stay together cleanly
    const minKeepH = Math.min(wrappedLines.length, 2) * BODY_LINE_H + 4;
    this.ensureSpace(minKeepH);

    this.drawTextLine(prefix, MARGIN_X, this.y, BODY_PT, 700, '#065F46');
    for (let i = 0; i < wrappedLines.length; i++) {
      if (i > 0 && this.y + BODY_LINE_H > MAX_CONTENT_Y) {
        this.newPage();
      }
      this.drawTextLine(wrappedLines[i], MARGIN_X + indentPt, this.y, BODY_PT, 400, '#0F172A');
      this.y += BODY_LINE_H;
    }

    this.y += slot.section === 'A' ? 2.4 : 4.5;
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
  const figureImages = await preloadPlanFigures(plan);

  const pager = new A4CanvasPager(scale);
  pager.drawHeader(blueprint, metadata, plan.totalMarks);
  pager.drawGeneralInstructions(plan.generalInstructions);

  for (const section of plan.sections) {
    const firstItem = section.items[0];
    let firstItemMinH = 42;
    if (firstItem?.question.figureUrl) {
      const fig = figureImages.get(firstItem.question.figureUrl);
      if (fig && fig.naturalWidth > 0 && fig.naturalHeight > 0) {
        const maxWPt = Math.min(CONTENT_W - 40, 265);
        const maxHPt = Math.min(Math.max(firstItem.question.figureMaxHeightPt ?? 112, 54), 190);
        const ratio = Math.min(maxWPt / fig.naturalWidth, maxHPt / fig.naturalHeight);
        firstItemMinH = Math.max(42, fig.naturalHeight * ratio + 68);
      }
    }
    pager.drawSectionHeader(section, firstItemMinH);
    let lastGroupHeading = '';

    for (const item of section.items) {
      if (item.subGroupHeading && item.subGroupHeading !== lastGroupHeading) {
        pager.drawGroupHeading(item.subGroupHeading);
        lastGroupHeading = item.subGroupHeading;
      }
      pager.drawSlotQuestion(
        item.slot,
        item.question,
        Boolean(metadata.showYearTags),
        figureImages
      );
    }
  }

  if (includeAnswers && plan.sections.length > 0) {
    pager.drawAnswerKeyHeader(blueprint, metadata, plan.totalMarks);
    for (const section of plan.sections) {
      pager.drawAnswerKeySectionBanner(section);
      for (const item of section.items) {
        pager.drawAnswerItem(item.slot, item.question);
      }
    }
  }

  pager.stampFooters(blueprint, metadata);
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
  });

  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const subjectSlug =
    blueprint.subjectId === 'maths'
      ? 'Std10_Maths_Basic_18'
      : blueprint.subjectId === 'science'
        ? 'Std10_Science_11'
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
