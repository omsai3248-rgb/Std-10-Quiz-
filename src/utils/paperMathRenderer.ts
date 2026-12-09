// Canvas 2D Rich Text & Textbook Equation Renderer for A4 Paper & Answer Key PDFs
// Supports inline \frac{num}{den}, \sqrt{expr}, ^{sup}, _{sub} mixed seamlessly with Anek Gujarati text.

export const GUJARATI_FONT_FAMILY = '"Anek Gujarati", "Noto Sans Gujarati", sans-serif';
export const MATH_FONT_FAMILY = '"Cambria Math", "STIX Two Math", "Georgia", "Anek Gujarati", serif';

export type RichNode =
  | { type: 'text'; value: string }
  | { type: 'frac'; num: RichNode[]; den: RichNode[] }
  | { type: 'sqrt'; inner: RichNode[] }
  | { type: 'sup'; inner: RichNode[] }
  | { type: 'sub'; inner: RichNode[] }
  | { type: 'underline'; inner: RichNode[] };

export interface RichRunMetrics {
  widthPt: number;
  ascentPt: number;
  descentPt: number;
}

export interface MeasuredRichLine {
  nodes: RichNode[];
  widthPt: number;
  ascentPt: number;
  descentPt: number;
  heightPt: number;
}

function readBracedGroup(src: string, startIdx: number): { content: string; nextIdx: number } {
  if (src[startIdx] !== '{') {
    const ch = src[startIdx] ?? '';
    return { content: ch, nextIdx: Math.min(src.length, startIdx + 1) };
  }
  let depth = 0;
  let i = startIdx;
  while (i < src.length) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(startIdx + 1, i), nextIdx: i + 1 };
      }
    }
    i++;
  }
  return { content: src.slice(startIdx + 1), nextIdx: src.length };
}

function preprocessEquationMarkup(raw: string): string {
  return raw
    .replace(/\[\[u\]\]/g, '<u>')
    .replace(/\[\[\/u\]\]/g, '</u>')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\pm/g, '±')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\cdot/g, '·');
}

export function parseRichNodes(raw: string): RichNode[] {
  const src = preprocessEquationMarkup(raw);
  const nodes: RichNode[] = [];
  let buf = '';
  let i = 0;

  const flush = () => {
    if (buf.length > 0) {
      nodes.push({ type: 'text', value: buf });
      buf = '';
    }
  };

  while (i < src.length) {
    if (src.startsWith('\\frac{', i)) {
      flush();
      const numGrp = readBracedGroup(src, i + 5);
      const denGrp = readBracedGroup(src, numGrp.nextIdx);
      nodes.push({
        type: 'frac',
        num: parseRichNodes(numGrp.content),
        den: parseRichNodes(denGrp.content),
      });
      i = denGrp.nextIdx;
      continue;
    }

    if (src.startsWith('<u>', i)) {
      const closeIdx = src.indexOf('</u>', i + 3);
      if (closeIdx !== -1) {
        flush();
        nodes.push({
          type: 'underline',
          inner: parseRichNodes(src.slice(i + 3, closeIdx)),
        });
        i = closeIdx + 4;
        continue;
      }
    }

    if (src.startsWith('\\sqrt{', i)) {
      flush();
      const grp = readBracedGroup(src, i + 5);
      nodes.push({
        type: 'sqrt',
        inner: parseRichNodes(grp.content),
      });
      i = grp.nextIdx;
      continue;
    }

    if (src[i] === '^' && i + 1 < src.length) {
      flush();
      const grp = readBracedGroup(src, i + 1);
      nodes.push({
        type: 'sup',
        inner: parseRichNodes(grp.content),
      });
      i = grp.nextIdx;
      continue;
    }

    if (src[i] === '_' && i + 1 < src.length && (src[i + 1] === '{' || /[a-zA-Z0-9n]/.test(src[i + 1]))) {
      flush();
      const grp = readBracedGroup(src, i + 1);
      nodes.push({
        type: 'sub',
        inner: parseRichNodes(grp.content),
      });
      i = grp.nextIdx;
      continue;
    }

    buf += src[i];
    i++;
  }

  flush();
  return nodes;
}

const GUJARATI_RE = /[\u0A80-\u0AFF]/;
const PURE_MATH_SEGMENT_RE = /^[0-9a-zA-Z.+\-−×÷±=<>≤≥≠≈∴∵⇒→⇌()[\]{}.,:;°%πθΣαβ∆∠∥⊥√·/'" ]+$/;
const MATH_OPERATOR_RE = /[=−×÷±<>≤≥≠≈∴∵⇒→⇌πθΣαβ∆∠∥⊥√°]/;
const ENGLISH_WORD_RE = /[a-zA-Z]{2,}/;

function isPureMathText(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (GUJARATI_RE.test(trimmed)) return false;
  if (!PURE_MATH_SEGMENT_RE.test(trimmed)) return false;
  // Ordinary English prose should render in Anek Gujarati (clean sans-serif), not math serif
  if (ENGLISH_WORD_RE.test(trimmed) && !MATH_OPERATOR_RE.test(trimmed)) {
    return false;
  }
  return true;
}

function setCanvasFont(
  ctx: CanvasRenderingContext2D,
  scale: number,
  sizePt: number,
  weight: 400 | 500 | 600 | 700 | 800,
  isMath: boolean
): void {
  const family = isMath ? MATH_FONT_FAMILY : GUJARATI_FONT_FAMILY;
  ctx.font = `${weight} ${sizePt * scale}px ${family}`;
}

// Split a plain text string into Gujarati vs pure-math/number runs for crisp equation typography
function splitScriptRuns(value: string): Array<{ text: string; isMath: boolean }> {
  if (!GUJARATI_RE.test(value)) {
    return [{ text: value, isMath: isPureMathText(value) }];
  }
  const runs: Array<{ text: string; isMath: boolean }> = [];
  // Match equation-like tokens (numbers, math expressions with operators/symbols) inside Gujarati prose
  const tokenRe =
    /([0-9]+(?:[.,][0-9]+)?(?:\s*[+\-−×÷±=<>≤≥≠°%]\s*[0-9a-zA-Zπθ]+)*|[=+\-−×÷±≤≥≠≈∴∵⇒→⇌√πθΣ∆∠∥⊥]+|\b(?:sin|cos|tan|cot|sec|cosec)\b)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(value)) !== null) {
    if (match.index > lastIdx) {
      runs.push({ text: value.slice(lastIdx, match.index), isMath: false });
    }
    runs.push({ text: match[0], isMath: true });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < value.length) {
    runs.push({ text: value.slice(lastIdx), isMath: false });
  }
  return runs;
}

export function measureRichNodes(
  ctx: CanvasRenderingContext2D,
  scale: number,
  nodes: RichNode[],
  sizePt: number,
  weight: 400 | 500 | 600 | 700 | 800 = 400
): RichRunMetrics {
  let widthPt = 0;
  let ascentPt = sizePt * 0.84;
  let descentPt = sizePt * 0.30;

  for (const node of nodes) {
    if (node.type === 'text') {
      const runs = splitScriptRuns(node.value);
      for (const run of runs) {
        setCanvasFont(ctx, scale, sizePt, weight, run.isMath);
        widthPt += ctx.measureText(run.text).width / scale;
      }
      continue;
    }

    if (node.type === 'underline') {
      const boldW = weight < 700 ? 700 : weight;
      const m = measureRichNodes(ctx, scale, node.inner, sizePt, boldW);
      widthPt += m.widthPt;
      ascentPt = Math.max(ascentPt, m.ascentPt);
      descentPt = Math.max(descentPt, m.descentPt + 2.2);
      continue;
    }

    if (node.type === 'sup') {
      const subSize = Math.max(6.2, sizePt * 0.70);
      const m = measureRichNodes(ctx, scale, node.inner, subSize, weight);
      widthPt += m.widthPt + 0.4;
      ascentPt = Math.max(ascentPt, sizePt * 0.36 + m.ascentPt);
      continue;
    }

    if (node.type === 'sub') {
      const subSize = Math.max(6.2, sizePt * 0.70);
      const m = measureRichNodes(ctx, scale, node.inner, subSize, weight);
      widthPt += m.widthPt + 0.4;
      descentPt = Math.max(descentPt, sizePt * 0.16 + m.descentPt + 0.8);
      continue;
    }

    if (node.type === 'sqrt') {
      const innerSize = Math.max(7.2, sizePt * 0.94);
      const m = measureRichNodes(ctx, scale, node.inner, innerSize, weight);
      const hookW = Math.max(5.5, sizePt * 0.54);
      widthPt += hookW + m.widthPt + 2.2;
      ascentPt = Math.max(ascentPt, m.ascentPt + 2.2);
      descentPt = Math.max(descentPt, m.descentPt + 0.5);
      continue;
    }

    if (node.type === 'frac') {
      const fracSize = Math.max(6.8, sizePt * 0.78);
      const numM = measureRichNodes(ctx, scale, node.num, fracSize, weight);
      const denM = measureRichNodes(ctx, scale, node.den, fracSize, weight);
      const barPad = 2.6;
      const fracW = Math.max(numM.widthPt, denM.widthPt) + barPad * 2;
      const axisLift = sizePt * 0.28; // Horizontal fraction bar sits cleanly at math x-height axis
      const gap = 1.6;
      const numH = numM.ascentPt + numM.descentPt;
      const denH = denM.ascentPt + denM.descentPt;
      widthPt += fracW + 2.4; // subtle side breathing room
      ascentPt = Math.max(ascentPt, axisLift + gap + numH);
      descentPt = Math.max(descentPt, Math.max(0, gap + denH - axisLift));
      continue;
    }
  }

  return { widthPt, ascentPt, descentPt };
}

export function drawRichNodes(
  ctx: CanvasRenderingContext2D,
  scale: number,
  nodes: RichNode[],
  xPt: number,
  baselineYPt: number,
  sizePt: number,
  weight: 400 | 500 | 600 | 700 | 800 = 400,
  color = '#0F172A'
): number {
  const prevBaseline = ctx.textBaseline;
  const prevAlign = ctx.textAlign;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  let curX = xPt;

  for (const node of nodes) {
    if (node.type === 'text') {
      const runs = splitScriptRuns(node.value);
      for (const run of runs) {
        setCanvasFont(ctx, scale, sizePt, weight, run.isMath);
        ctx.fillStyle = color;
        ctx.fillText(run.text, curX * scale, baselineYPt * scale);
        curX += ctx.measureText(run.text).width / scale;
      }
      continue;
    }

    if (node.type === 'underline') {
      const boldW = weight < 700 ? 700 : weight;
      const startX = curX;
      const endX = drawRichNodes(ctx, scale, node.inner, curX, baselineYPt, sizePt, boldW, color);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.85, sizePt * 0.085) * scale;
      ctx.beginPath();
      const ulY = (baselineYPt + 2.3) * scale;
      ctx.moveTo(startX * scale, ulY);
      ctx.lineTo(endX * scale, ulY);
      ctx.stroke();
      ctx.restore();
      curX = endX;
      continue;
    }

    if (node.type === 'sup') {
      const subSize = Math.max(6.2, sizePt * 0.70);
      const endX = drawRichNodes(
        ctx,
        scale,
        node.inner,
        curX,
        baselineYPt - sizePt * 0.36,
        subSize,
        weight,
        color
      );
      curX = endX + 0.4;
      continue;
    }

    if (node.type === 'sub') {
      const subSize = Math.max(6.2, sizePt * 0.70);
      const endX = drawRichNodes(
        ctx,
        scale,
        node.inner,
        curX,
        baselineYPt + sizePt * 0.24,
        subSize,
        weight,
        color
      );
      curX = endX + 0.4;
      continue;
    }

    if (node.type === 'sqrt') {
      const innerSize = Math.max(7.2, sizePt * 0.94);
      const m = measureRichNodes(ctx, scale, node.inner, innerSize, weight);
      const hookW = Math.max(5.5, sizePt * 0.54);
      const topY = baselineYPt - m.ascentPt - 1.6;
      const botY = baselineYPt + Math.min(m.descentPt, 1.5);
      const midY = baselineYPt - m.ascentPt * 0.42;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.65, sizePt * 0.068) * scale;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo((curX + 0.4) * scale, midY * scale);
      ctx.lineTo((curX + hookW * 0.32) * scale, midY * scale);
      ctx.lineTo((curX + hookW * 0.62) * scale, botY * scale);
      ctx.lineTo((curX + hookW) * scale, topY * scale);
      ctx.lineTo((curX + hookW + m.widthPt + 1.4) * scale, topY * scale);
      ctx.stroke();
      ctx.restore();

      drawRichNodes(ctx, scale, node.inner, curX + hookW + 0.7, baselineYPt, innerSize, weight, color);
      curX += hookW + m.widthPt + 2.2;
      continue;
    }

    if (node.type === 'frac') {
      const fracSize = Math.max(6.8, sizePt * 0.78);
      const numM = measureRichNodes(ctx, scale, node.num, fracSize, weight);
      const denM = measureRichNodes(ctx, scale, node.den, fracSize, weight);
      const barPad = 2.6;
      const fracW = Math.max(numM.widthPt, denM.widthPt) + barPad * 2;
      const startX = curX + 1.2;
      const axisY = baselineYPt - sizePt * 0.28;
      const gap = 1.6;

      // Draw numerator centered above the bar
      const numX = startX + (fracW - numM.widthPt) / 2;
      const numBaselineY = axisY - gap - numM.descentPt;
      drawRichNodes(ctx, scale, node.num, numX, numBaselineY, fracSize, weight, color);

      // Draw crisp horizontal fraction bar
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.65, sizePt * 0.065) * scale;
      ctx.beginPath();
      ctx.moveTo(startX * scale, axisY * scale);
      ctx.lineTo((startX + fracW) * scale, axisY * scale);
      ctx.stroke();
      ctx.restore();

      // Draw denominator centered below the bar
      const denX = startX + (fracW - denM.widthPt) / 2;
      const denBaselineY = axisY + gap + denM.ascentPt;
      drawRichNodes(ctx, scale, node.den, denX, denBaselineY, fracSize, weight, color);

      curX = startX + fracW + 1.2;
      continue;
    }
  }

  ctx.textBaseline = prevBaseline;
  ctx.textAlign = prevAlign;
  return curX;
}

// Split raw paragraph into atomic whitespace-separated word tokens WITHOUT breaking inside {...}
// Also expands multi-word <u>...</u> spans into per-word <u>w</u> tokens so underlined phrases wrap cleanly across lines
function splitEquationSafeWords(para: string): string[] {
  const expanded = para
    .replace(/\[\[u\]\]/g, '<u>')
    .replace(/\[\[\/u\]\]/g, '</u>')
    .replace(/<u>([\s\S]*?)<\/u>/g, (_m, inner: string) =>
      inner
        .split(/(\s+)/)
        .map((part) => (/^\s+$/.test(part) || !part ? part : `<u>${part}</u>`))
        .join('')
    );
  const words: string[] = [];
  let cur = '';
  let depth = 0;

  for (let i = 0; i < expanded.length; i++) {
    const ch = expanded[i];
    if (ch === '{') depth++;
    else if (ch === '}' && depth > 0) depth--;

    if (/\s/.test(ch) && depth === 0) {
      if (cur.length > 0) {
        words.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0) words.push(cur);
  return words;
}

export function wrapRichParagraph(
  ctx: CanvasRenderingContext2D,
  scale: number,
  rawParagraph: string,
  firstLineMaxWPt: number,
  contLineMaxWPt: number,
  sizePt: number,
  baseLineHPt: number,
  weight: 400 | 500 | 600 | 700 | 800 = 400
): MeasuredRichLine[] {
  const trimmed = rawParagraph.trim();
  if (!trimmed) {
    return [
      {
        nodes: [],
        widthPt: 0,
        ascentPt: sizePt * 0.84,
        descentPt: sizePt * 0.30,
        heightPt: baseLineHPt * 0.55,
      },
    ];
  }

  const words = splitEquationSafeWords(trimmed);
  const lines: MeasuredRichLine[] = [];
  let currentStr = '';

  const pushLine = (str: string) => {
    const nodes = parseRichNodes(str);
    const m = measureRichNodes(ctx, scale, nodes, sizePt, weight);
    const naturalH = m.ascentPt + m.descentPt + 2.8;
    lines.push({
      nodes,
      widthPt: m.widthPt,
      ascentPt: m.ascentPt,
      descentPt: m.descentPt,
      heightPt: Math.max(baseLineHPt, naturalH),
    });
  };

  for (const word of words) {
    const maxW = lines.length === 0 ? firstLineMaxWPt : contLineMaxWPt;
    const candidate = currentStr ? `${currentStr} ${word}` : word;
    const candNodes = parseRichNodes(candidate);
    const candW = measureRichNodes(ctx, scale, candNodes, sizePt, weight).widthPt;

    if (candW <= maxW || !currentStr) {
      if (candW <= maxW) {
        currentStr = candidate;
      } else if (!word.includes('\\frac') && !word.includes('\\sqrt') && !word.includes('{')) {
        // Hard-break very long plain word without breaking math constructs
        let chunk = '';
        for (const ch of Array.from(word)) {
          const test = chunk + ch;
          const tw = measureRichNodes(ctx, scale, parseRichNodes(test), sizePt, weight).widthPt;
          if (tw <= maxW || !chunk) {
            chunk = test;
          } else {
            pushLine(chunk);
            chunk = ch;
          }
        }
        currentStr = chunk;
      } else {
        // Keep atomic math token intact on its own line
        pushLine(word);
        currentStr = '';
      }
    } else {
      pushLine(currentStr);
      currentStr = word;
    }
  }

  if (currentStr) {
    pushLine(currentStr);
  }

  return lines.length > 0
    ? lines
    : [
        {
          nodes: [],
          widthPt: 0,
          ascentPt: sizePt * 0.84,
          descentPt: sizePt * 0.30,
          heightPt: baseLineHPt,
        },
      ];
}

export function drawMeasuredRichLine(
  ctx: CanvasRenderingContext2D,
  scale: number,
  line: MeasuredRichLine,
  xPt: number,
  topYPt: number,
  sizePt: number,
  weight: 400 | 500 | 600 | 700 | 800 = 400,
  color = '#0F172A',
  align: 'left' | 'center' | 'right' = 'left'
): void {
  if (line.nodes.length === 0) return;
  let startX = xPt;
  if (align === 'center') startX = xPt - line.widthPt / 2;
  else if (align === 'right') startX = xPt - line.widthPt;

  const extraPad = Math.max(0, (line.heightPt - (line.ascentPt + line.descentPt)) * 0.45);
  const baselineYPt = topYPt + extraPad + line.ascentPt;
  drawRichNodes(ctx, scale, line.nodes, startX, baselineYPt, sizePt, weight, color);
}
