import { jsPDF } from 'jspdf';
import type {
  PaperBlueprint,
  PaperDataTable,
  PaperMatchingTable,
  PaperMetadata,
  PaperQuestionItem,
  PaperSectionSpec,
  PaperSlotSpec,
  SubjectPaperBank,
} from '../data/paperBank/types';

// A4 geometry in PostScript points (1pt = 1/72 inch; A4 = 210mm x 297mm)
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const SCALE = 2.5; // 180 DPI canvas: razor-sharp Gujarati printing & compact PDF size
const CANVAS_W = Math.round(A4_WIDTH_PT * SCALE);
const CANVAS_H = Math.round(A4_HEIGHT_PT * SCALE);

const MARGIN_X = 28;
const MARGIN_TOP = 24;
const MARGIN_BOTTOM = 26;
const CONTENT_W = A4_WIDTH_PT - MARGIN_X * 2; // ~539.28pt
const FOOTER_Y = A4_HEIGHT_PT - 14;
const MAX_CONTENT_Y = A4_HEIGHT_PT - MARGIN_BOTTOM - 8;

const FONT_FAMILY = '"Anek Gujarati", "Noto Sans Gujarati", sans-serif';
const BODY_PT = 11; // Strict user spec: 11pt Anek Gujarati
const BODY_LINE_H = 14.8; // Balanced Gujarati matra spacing (compact, neither cramped nor sparse)

export interface GeneratedPaperPdfResult {
  fileName: string;
  pageCount: number;
  dataUrl: string;
  blob: Blob;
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

function pt(val: number): number {
  return val * SCALE;
}

function setFont(
  ctx: CanvasRenderingContext2D,
  sizePt: number,
  weight: 400 | 500 | 600 | 700 | 800 = 400
): void {
  ctx.font = `${weight} ${sizePt * SCALE}px ${FONT_FAMILY}`;
}

async function ensureAnekGujaratiFontLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.all([
      document.fonts.load(`400 ${BODY_PT * SCALE}px "Anek Gujarati"`),
      document.fonts.load(`600 ${BODY_PT * SCALE}px "Anek Gujarati"`),
      document.fonts.load(`700 ${BODY_PT * SCALE}px "Anek Gujarati"`),
    ]);
    await document.fonts.ready;
  } catch {
    // Proceed with whatever font weights are available
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidthPt: number
): string[] {
  const maxWidthPx = pt(maxWidthPt);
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
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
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
  options: string[],
  indentPt: number
): McqLayout {
  setFont(ctx, BODY_PT, 400);
  const labels = ['(A)', '(B)', '(C)', '(D)'];
  const formatted = options.slice(0, 4).map((opt, idx) => `${labels[idx] ?? `(${idx + 1})`} ${opt}`);
  const availW = CONTENT_W - indentPt;

  if (formatted.length === 4) {
    const col4 = (availW - 18) / 4;
    const fits4 = formatted.every((f) => ctx.measureText(f).width <= pt(col4));
    if (fits4) {
      return {
        mode: '1row',
        rows: [formatted],
        colWidthPt: availW / 4,
        heightPt: BODY_LINE_H,
      };
    }

    const col2 = (availW - 12) / 2;
    const fits2 = formatted.every((f) => ctx.measureText(f).width <= pt(col2));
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
    totalLines += wrapText(ctx, item, availW).length;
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

  setFont(ctx, BODY_PT, 400);
  const leftLines: string[][] = [];
  const rightLines: string[][] = [];
  const rowHeights: number[] = [];

  for (let i = 0; i < rowCount; i++) {
    const lRaw = table.leftItems[i] ?? '';
    const lText = formatLeftMatchCell(lRaw, slot.questionNumbers[i]);
    const rObj = table.rightItems[i];
    const rText = rObj ? `${rObj.label} ${rObj.text}`.trim() : '';
    const lWrapped = lText ? wrapText(ctx, lText, leftColW - padX * 2) : [''];
    const rWrapped = rText ? wrapText(ctx, rText, rightColW - padX * 2) : [''];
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
    setFont(ctx, BODY_PT, rIdx === 0 ? 700 : 400);
    const wrappedRow: string[][] = [];
    let maxLines = 1;
    for (let c = 0; c < numCols; c++) {
      const txt = row[c] ?? '';
      const lines = wrapText(ctx, txt, Math.max(24, colWidths[c] - padX * 2));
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
  pages: HTMLCanvasElement[] = [];
  ctx!: CanvasRenderingContext2D;
  y = MARGIN_TOP;

  constructor() {
    this.newPage();
  }

  newPage(): void {
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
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
    setFont(ctx, sizePt, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, pt(xPt), pt(yPt));
    ctx.textAlign = 'left';
  }

  drawHeader(blueprint: PaperBlueprint, metadata: PaperMetadata): void {
    const ctx = this.ctx;
    const schoolName =
      metadata.schoolName.trim() ||
      'ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ, ગાંધીનગર';
    const examName =
      metadata.examName.trim() || `વાર્ષિક / પ્રિલિમ પરીક્ષા — ${blueprint.standardLabel}`;
    const subjectLine = `વિષય : ${formatSubjectDisplayTitle(blueprint)}`;
    const dateLine = `તારીખ : ${formatDateDisplay(metadata.examDate)}`;
    const timeLine = `સમય : ${metadata.examTime.trim() || blueprint.defaultTime}`;
    const marksLine = `કુલ ગુણ : ${metadata.totalMarks.trim() || blueprint.totalMarks}`;

    setFont(ctx, 13, 700);
    const schoolLines = wrapText(ctx, schoolName, CONTENT_W - 20);
    setFont(ctx, 11.5, 700);
    const examLines = wrapText(ctx, examName, CONTENT_W - 20);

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
    ctx.fillRect(pt(MARGIN_X), pt(boxTop), pt(CONTENT_W), pt(headerContentH));
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = pt(1.1);
    ctx.strokeRect(pt(MARGIN_X), pt(boxTop), pt(CONTENT_W), pt(headerContentH));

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
    ctx.moveTo(pt(MARGIN_X + 6), pt(cy));
    ctx.lineTo(pt(A4_WIDTH_PT - MARGIN_X - 6), pt(cy));
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = pt(0.6);
    ctx.stroke();
    cy += 4;

    this.drawTextLine(subjectLine, MARGIN_X + 8, cy, BODY_PT, 700, '#0F172A', 'left');
    this.drawTextLine(marksLine, A4_WIDTH_PT - MARGIN_X - 8, cy, BODY_PT, 700, '#0F172A', 'right');
    cy += BODY_LINE_H;

    this.drawTextLine(dateLine, MARGIN_X + 8, cy, BODY_PT, 600, '#0F172A', 'left');
    this.drawTextLine(timeLine, A4_WIDTH_PT - MARGIN_X - 8, cy, BODY_PT, 600, '#0F172A', 'right');

    this.y = boxTop + headerContentH + 6;
  }

  drawGeneralInstructions(instructions: string[]): void {
    if (instructions.length === 0) return;
    const ctx = this.ctx;
    setFont(ctx, BODY_PT, 400);

    const wrappedBullets = instructions.map((inst) => wrapText(ctx, inst, CONTENT_W - 14));
    const totalLines = wrappedBullets.reduce((acc, lines) => acc + lines.length, 0);
    const boxH = 5 + BODY_LINE_H + totalLines * (BODY_LINE_H - 0.6) + 5;

    this.ensureSpace(boxH);
    const boxTop = this.y;

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(pt(MARGIN_X), pt(boxTop), pt(CONTENT_W), pt(boxH));
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = pt(0.6);
    ctx.strokeRect(pt(MARGIN_X), pt(boxTop), pt(CONTENT_W), pt(boxH));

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

  drawSectionHeader(section: PaperSectionSpec): void {
    const ctx = this.ctx;
    setFont(ctx, BODY_PT, 600);
    const instLines = wrapText(ctx, section.instruction, CONTENT_W - 4);
    const bannerH = 19;
    const totalNeeded = bannerH + 4 + instLines.length * BODY_LINE_H + 38;
    this.ensureSpace(totalNeeded);

    const top = this.y;
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(pt(MARGIN_X), pt(top), pt(CONTENT_W), pt(bannerH));
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = pt(0.8);
    ctx.beginPath();
    ctx.moveTo(pt(MARGIN_X), pt(top));
    ctx.lineTo(pt(A4_WIDTH_PT - MARGIN_X), pt(top));
    ctx.moveTo(pt(MARGIN_X), pt(top + bannerH));
    ctx.lineTo(pt(A4_WIDTH_PT - MARGIN_X), pt(top + bannerH));
    ctx.stroke();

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
    setFont(ctx, BODY_PT, 700);
    const lines = wrapText(ctx, heading, CONTENT_W - 4);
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
    showYearTags: boolean
  ): void {
    const ctx = this.ctx;
    const prefix = formatSlotNumberLabel(slot);
    setFont(ctx, BODY_PT, 700);
    const prefixW = ctx.measureText(prefix).width / SCALE;
    const indentPt = Math.max(22, Math.ceil(prefixW + 5));
    const textW = CONTENT_W - indentPt;

    const promptText = formatQuestionPrompt(slot, question, showYearTags);

    setFont(ctx, BODY_PT, 400);
    const promptLines = wrapText(ctx, promptText, textW);
    let blockH = promptLines.length * BODY_LINE_H;

    let mcqLayout: McqLayout | null = null;
    if (question.options && question.options.length > 0 && slot.format === 'mcq') {
      mcqLayout = measureMcqLayout(ctx, question.options, indentPt);
      blockH += mcqLayout.heightPt + 1.5;
    }

    let matchingMeasured: MeasuredMatchingTable | null = null;
    if (question.matchingTable) {
      matchingMeasured = measureMatchingTable(ctx, slot, question.matchingTable, indentPt);
      blockH += matchingMeasured.totalH + 2;
    }

    let dataTableMeasured: MeasuredDataTable | null = null;
    if (question.dataTable && question.dataTable.rows.length > 0) {
      dataTableMeasured = measureDataTable(ctx, question.dataTable, indentPt);
      blockH += dataTableMeasured.totalH + 3;
    }

    let subItemTwoCol = false;
    let wrappedSubItems: string[][] = [];
    if (question.subItems && question.subItems.length > 0) {
      setFont(ctx, BODY_PT, 400);
      const halfW = (textW - 12) / 2;
      const canTwoCol =
        question.subItems.length >= 2 &&
        question.subItems.length <= 6 &&
        question.subItems.every((s) => ctx.measureText(s).width <= pt(halfW));
      if (canTwoCol) {
        subItemTwoCol = true;
        const rowsCount = Math.ceil(question.subItems.length / 2);
        blockH += rowsCount * BODY_LINE_H + 1.5;
      } else {
        wrappedSubItems = question.subItems.map((s) => wrapText(ctx, s, textW - 8));
        blockH +=
          wrappedSubItems.reduce((acc, ls) => acc + ls.length, 0) * BODY_LINE_H + 1.5;
      }
    }

    const gapAfter = slot.format === 'matching_table' || question.dataTable ? 5 : 3.2;

    this.ensureSpace(Math.min(blockH + gapAfter, MAX_CONTENT_Y - MARGIN_TOP));

    this.drawTextLine(prefix, MARGIN_X, this.y, BODY_PT, 700, '#0F172A');
    for (const line of promptLines) {
      this.drawTextLine(line, MARGIN_X + indentPt, this.y, BODY_PT, 400, '#0F172A');
      this.y += BODY_LINE_H;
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
        setFont(ctx, BODY_PT, 400);
        for (const row of mcqLayout.rows) {
          const lines = wrapText(ctx, row[0], CONTENT_W - indentPt);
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
    ctx.fillRect(pt(x0), pt(this.y), pt(totalW), pt(measured.headerH));
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = pt(0.65);
    ctx.strokeRect(pt(x0), pt(this.y), pt(measured.leftColW), pt(measured.headerH));
    ctx.strokeRect(
      pt(x0 + measured.leftColW),
      pt(this.y),
      pt(measured.rightColW),
      pt(measured.headerH)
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
      ctx.lineWidth = pt(0.55);
      ctx.strokeRect(pt(x0), pt(this.y), pt(measured.leftColW), pt(rh));
      ctx.strokeRect(pt(x0 + measured.leftColW), pt(this.y), pt(measured.rightColW), pt(rh));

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
          ctx.fillRect(pt(cx), pt(this.y), pt(cw), pt(rh));
        }
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = pt(0.55);
        ctx.strokeRect(pt(cx), pt(this.y), pt(cw), pt(rh));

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
      ctx.lineWidth = pt(0.5);
      ctx.beginPath();
      ctx.moveTo(pt(MARGIN_X), pt(FOOTER_Y - 4));
      ctx.lineTo(pt(A4_WIDTH_PT - MARGIN_X), pt(FOOTER_Y - 4));
      ctx.stroke();

      setFont(ctx, 9, 500);
      ctx.fillStyle = '#64748B';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillText(leftNote.slice(0, 68), pt(MARGIN_X), pt(FOOTER_Y));
      ctx.textAlign = 'right';
      ctx.fillText(`પૃષ્ઠ ${idx + 1} / ${total}`, pt(A4_WIDTH_PT - MARGIN_X), pt(FOOTER_Y));
      ctx.textAlign = 'left';
    });
  }
}

export async function generatePaperPdfDocument(
  blueprint: PaperBlueprint,
  bank: SubjectPaperBank,
  selections: Record<string, string>,
  metadata: PaperMetadata
): Promise<GeneratedPaperPdfResult> {
  await ensureAnekGujaratiFontLoaded();

  const pager = new A4CanvasPager();
  pager.drawHeader(blueprint, metadata);
  pager.drawGeneralInstructions(blueprint.generalInstructions);

  for (const section of blueprint.sections) {
    pager.drawSectionHeader(section);
    let lastGroupHeading = '';

    for (const slot of section.slots) {
      if (slot.subGroupHeading && slot.subGroupHeading !== lastGroupHeading) {
        pager.drawGroupHeading(slot.subGroupHeading);
        lastGroupHeading = slot.subGroupHeading;
      }

      const pool = bank.pools[slot.poolId] ?? [];
      const selectedId = selections[slot.slotKey];
      const question = pool.find((q) => q.id === selectedId) ?? pool[0];
      if (!question) continue;

      pager.drawSlotQuestion(slot, question, Boolean(metadata.showYearTags));
    }
  }

  pager.stampFooters(blueprint, metadata);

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
  const examSlug = sanitizeFileName(metadata.examName || 'Paper');
  const fileName = `${subjectSlug}_${examSlug || 'Paper'}_${stamp}.pdf`;

  const dataUrl = pdf.output('datauristring');
  const blob = pdf.output('blob');

  return {
    fileName,
    pageCount: pager.pages.length,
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
  selections: Record<string, string>,
  metadata: PaperMetadata
): Promise<{ fileName: string; pageCount: number }> {
  const res = await generatePaperPdfDocument(blueprint, bank, selections, metadata);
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
  selections: Record<string, string>,
  metadata: PaperMetadata
): Promise<{ fileName: string; pageCount: number }> {
  const res = await generatePaperPdfDocument(blueprint, bank, selections, metadata);
  const subjectTitle = formatSubjectDisplayTitle(blueprint);
  const message = [
    metadata.schoolName.trim() || 'ધોરણ 10 બોર્ડ પેપર',
    `${subjectTitle}${metadata.examName.trim() ? ` — ${metadata.examName.trim()}` : ''}`,
    `કુલ ગુણ : ${metadata.totalMarks.trim() || blueprint.totalMarks} | સમય : ${metadata.examTime.trim() || blueprint.defaultTime}`,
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
  selections: Record<string, string>,
  metadata: PaperMetadata
): Promise<{ fileName: string; pageCount: number }> {
  const res = await generatePaperPdfDocument(blueprint, bank, selections, metadata);
  const jobName = `${formatSubjectDisplayTitle(blueprint)} - ${metadata.examName.trim() || 'Paper'}`;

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
