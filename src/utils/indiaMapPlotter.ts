/**
 * India Map Location Plotter for Std 10 Social Science Q.54 Answer Key.
 *
 * Uses the exact same coordinate system as `/public/paper-figures/ss_india_map_blank.svg`
 * (viewBox 0 0 600 660; x = 55 + (lon - 68) * 16.9, y = 55 + (37.5 - lat) * 18.0)
 * so every location pin and soil-region patch aligns cleanly with India's geography.
 */

export interface MapMarkerSpec {
  /** Normalized x in 0..600 SVG space */
  x: number;
  /** Normalized y in 0..660 SVG space */
  y: number;
  /** Short Gujarati label printed cleanly beside the numbered pin */
  shortLabel: string;
  /** Optional shaded region ellipse for soil / crop belts */
  region?: {
    rx: number;
    ry: number;
    rotateDeg?: number;
    fill: string;
    stroke: string;
  };
  /** Label placement direction to avoid collisions */
  labelDir?: 'right' | 'left' | 'top' | 'bottom';
}

interface LocationPattern {
  keywords: string[];
  spec: MapMarkerSpec;
}

const LOCATION_CATALOG: LocationPattern[] = [
  // --- Soil Regions (જમીનના પ્રકારો) ---
  {
    keywords: ['કાળી જમીન'],
    spec: {
      x: 204,
      y: 376,
      shortLabel: 'કાળી જમીન',
      labelDir: 'right',
      region: { rx: 46, ry: 34, rotateDeg: -14, fill: 'rgba(71,85,105,0.22)', stroke: '#334155' },
    },
  },
  {
    keywords: ['રણ પ્રકારની જમીન', 'રણની જમીન'],
    spec: {
      x: 132,
      y: 238,
      shortLabel: 'રણ જમીન',
      labelDir: 'left',
      region: { rx: 30, ry: 32, rotateDeg: 18, fill: 'rgba(245,158,11,0.24)', stroke: '#B45309' },
    },
  },
  {
    keywords: ['રાતી', 'લાલ) જમીન', 'લાલ જમીન'],
    spec: {
      x: 238,
      y: 518,
      shortLabel: 'રાતી જમીન',
      labelDir: 'right',
      region: { rx: 28, ry: 36, rotateDeg: 8, fill: 'rgba(220,38,38,0.20)', stroke: '#B91C1C' },
    },
  },
  {
    keywords: ['કાંપની જમીન'],
    spec: {
      x: 274,
      y: 238,
      shortLabel: 'કાંપની જમીન',
      labelDir: 'top',
      region: { rx: 64, ry: 22, rotateDeg: 12, fill: 'rgba(16,185,129,0.22)', stroke: '#047857' },
    },
  },
  {
    keywords: ['પર્વતીય જમીન'],
    spec: {
      x: 206,
      y: 126,
      shortLabel: 'પર્વતીય જમીન',
      labelDir: 'right',
      region: { rx: 44, ry: 24, rotateDeg: 18, fill: 'rgba(124,58,237,0.20)', stroke: '#6D28D9' },
    },
  },
  {
    keywords: ['પડખાઉ', 'લેટેરાઈટ'],
    spec: {
      x: 162,
      y: 472,
      shortLabel: 'પડખાઉ જમીન',
      labelDir: 'left',
      region: { rx: 18, ry: 32, rotateDeg: -12, fill: 'rgba(234,88,12,0.22)', stroke: '#C2410C' },
    },
  },

  // --- National Parks & Sanctuaries (રાષ્ટ્રીય ઉદ્યાનો અને અભયારણ્યો) ---
  {
    keywords: ['પેરિયાર'],
    spec: { x: 206, y: 558, shortLabel: 'પેરિયાર (કેરળ)', labelDir: 'left' },
  },
  {
    keywords: ['વેળાવદર'],
    spec: { x: 124, y: 334, shortLabel: 'વેળાવદર (ગુજરાત)', labelDir: 'left' },
  },
  {
    keywords: ['ગીર રાષ્ટ્રીય', 'ગીર અભયારણ્ય', 'ગીર '],
    spec: { x: 100, y: 344, shortLabel: 'ગીર (ગુજરાત)', labelDir: 'left' },
  },
  {
    keywords: ['કાઝીરંગા'],
    spec: { x: 482, y: 248, shortLabel: 'કાઝીરંગા (અસમ)', labelDir: 'bottom' },
  },
  {
    keywords: ['સુંદરવન'],
    spec: { x: 408, y: 326, shortLabel: 'સુંદરવન (પ.બંગાળ)', labelDir: 'right' },
  },
  {
    keywords: ['દચિગામ'],
    spec: { x: 170, y: 112, shortLabel: 'દચિગામ (જમ્મુ-કાશ્મીર)', labelDir: 'left' },
  },
  {
    keywords: ['કૉર્બેટ', 'કોર્બેટ'],
    spec: { x: 238, y: 196, shortLabel: 'કૉર્બેટ (ઉત્તરાખંડ)', labelDir: 'right' },
  },
  {
    keywords: ['રણથંભોર'],
    spec: { x: 196, y: 262, shortLabel: 'રણથંભોર (રાજસ્થાન)', labelDir: 'left' },
  },
  {
    keywords: ['બાંદીપુર'],
    spec: { x: 202, y: 514, shortLabel: 'બાંદીપુર (કર્ણાટક)', labelDir: 'left' },
  },
  {
    keywords: ['કાન્હા'],
    spec: { x: 268, y: 328, shortLabel: 'કાન્હા (મધ્યપ્રદેશ)', labelDir: 'right' },
  },

  // --- Crops & Agriculture Regions (પાક પ્રદેશો) ---
  {
    keywords: ['મગફળી'],
    spec: {
      x: 104,
      y: 336,
      shortLabel: 'મગફળી (ગુજરાત)',
      labelDir: 'left',
      region: { rx: 22, ry: 16, fill: 'rgba(217,119,6,0.22)', stroke: '#B45309' },
    },
  },
  {
    keywords: ['ચા પકવતો', 'ચા ઉત્પાદન', 'અસમ'],
    spec: {
      x: 472,
      y: 254,
      shortLabel: 'ચા (અસમ)',
      labelDir: 'bottom',
      region: { rx: 28, ry: 13, rotateDeg: -10, fill: 'rgba(22,163,74,0.24)', stroke: '#15803D' },
    },
  },
  {
    keywords: ['શણ ઉત્પાદન', 'શણના કાપડ', 'કોલકતા'],
    spec: { x: 398, y: 314, shortLabel: 'કોલકતા (પ.બંગાળ)', labelDir: 'right' },
  },
  {
    keywords: ['ઘઉં', 'પંજાબ'],
    spec: { x: 184, y: 168, shortLabel: 'પંજાબ', labelDir: 'left' },
  },
  {
    keywords: ['કપાસ'],
    spec: { x: 162, y: 356, shortLabel: 'કપાસ (મહારાષ્ટ્ર/ગુજરાત)', labelDir: 'left' },
  },

  // --- Industrial Centers & Ports (ઉદ્યોગ કેન્દ્રો) ---
  {
    keywords: ['વિશાખાપટ્ટનમ'],
    spec: { x: 314, y: 408, shortLabel: 'વિશાખાપટ્ટનમ', labelDir: 'right' },
  },
  {
    keywords: ['ભદ્રાવતી'],
    spec: { x: 184, y: 484, shortLabel: 'ભદ્રાવતી (કર્ણાટક)', labelDir: 'left' },
  },
  {
    keywords: ['મુંબઈ'],
    spec: { x: 138, y: 394, shortLabel: 'મુંબઈ', labelDir: 'left' },
  },
  {
    keywords: ['જમશેદપુર'],
    spec: { x: 362, y: 312, shortLabel: 'જમશેદપુર (ઝારખંડ)', labelDir: 'right' },
  },
  {
    keywords: ['લુધિયાણા'],
    spec: { x: 188, y: 174, shortLabel: 'લુધિયાણા (પંજાબ)', labelDir: 'left' },
  },
  {
    keywords: ['સિંદરી'],
    spec: { x: 366, y: 298, shortLabel: 'સિંદરી (ઝારખંડ)', labelDir: 'right' },
  },
  {
    keywords: ['ભિલાઈ'],
    spec: { x: 282, y: 348, shortLabel: 'ભિલાઈ (છત્તીસગઢ)', labelDir: 'left' },
  },
  {
    keywords: ['રાઉરકેલા'],
    spec: { x: 340, y: 326, shortLabel: 'રાઉરકેલા (ઓડિશા)', labelDir: 'right' },
  },
  {
    keywords: ['સેલમ'],
    spec: { x: 226, y: 522, shortLabel: 'સેલમ (તમિલનાડુ)', labelDir: 'right' },
  },
  {
    keywords: ['અમદાવાદ'],
    spec: { x: 132, y: 314, shortLabel: 'અમદાવાદ', labelDir: 'left' },
  },
  {
    keywords: ['સુરત'],
    spec: { x: 136, y: 346, shortLabel: 'સુરત', labelDir: 'left' },
  },
  {
    keywords: ['બોકારો'],
    spec: { x: 358, y: 294, shortLabel: 'બોકારો', labelDir: 'top' },
  },
  {
    keywords: ['દુર્ગાપુર'],
    spec: { x: 382, y: 304, shortLabel: 'દુર્ગાપુર', labelDir: 'right' },
  },
  {
    keywords: ['ચેન્નાઈ'],
    spec: { x: 262, y: 494, shortLabel: 'ચેન્નાઈ', labelDir: 'right' },
  },
  {
    keywords: ['બેંગલુરુ', 'બેંગ્લોર'],
    spec: { x: 216, y: 496, shortLabel: 'બેંગલુરુ', labelDir: 'right' },
  },
];

export interface PlottedMapPin {
  index: number; // 1..4
  spec: MapMarkerSpec;
}

const PIN_COLORS = ['#DC2626', '#2563EB', '#059669', '#7C3AED'];

export function resolveMapPinsForQuestion(
  subItems?: string[],
  answerText?: string
): PlottedMapPin[] {
  const sources =
    subItems && subItems.length > 0
      ? subItems
      : (answerText ?? '')
          .split('\n')
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

  const pins: PlottedMapPin[] = [];
  sources.slice(0, 4).forEach((item, idx) => {
    const clean = item.trim();
    const hit = LOCATION_CATALOG.find((entry) =>
      entry.keywords.some((kw) => clean.includes(kw))
    );
    if (hit) {
      pins.push({ index: idx + 1, spec: hit.spec });
    }
  });
  return pins;
}

/**
 * Draws the India outline map image and overlays crisp numbered pins (1..4),
 * shaded soil/crop patches, and non-overlapping Gujarati labels onto the PDF canvas.
 */
export function drawAnnotatedIndiaMapOnCanvas(
  ctx: CanvasRenderingContext2D,
  baseMapImg: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  scale: number,
  subItems?: string[],
  answerText?: string
): void {
  const px = (pt: number) => pt * scale;
  const x0 = px(boxX);
  const y0 = px(boxY);
  const w = px(boxW);
  const h = px(boxH);

  // Clean white card border
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x0, y0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(baseMapImg, x0, y0, w, h);

  const pins = resolveMapPinsForQuestion(subItems, answerText);
  const sx = w / 600;
  const sy = h / 660;

  // 1) Draw shaded soil/crop regions first (behind pins)
  for (const pin of pins) {
    const reg = pin.spec.region;
    if (!reg) continue;
    const cx = x0 + pin.spec.x * sx;
    const cy = y0 + pin.spec.y * sy;
    ctx.save();
    ctx.translate(cx, cy);
    if (reg.rotateDeg) ctx.rotate((reg.rotateDeg * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(0, 0, reg.rx * sx, reg.ry * sy, 0, 0, Math.PI * 2);
    ctx.fillStyle = reg.fill;
    ctx.fill();
    ctx.strokeStyle = reg.stroke;
    ctx.lineWidth = Math.max(1, 0.9 * scale);
    ctx.setLineDash([3 * scale, 2 * scale]);
    ctx.stroke();
    ctx.restore();
  }

  // 2) Draw numbered pins + crisp pill labels
  const pinR = Math.max(5.5 * scale, Math.min(7.5 * scale, w * 0.032));
  const labelFontPx = Math.max(6.8 * scale, Math.min(8.2 * scale, w * 0.036));

  for (const pin of pins) {
    const cx = x0 + pin.spec.x * sx;
    const cy = y0 + pin.spec.y * sy;
    const color = PIN_COLORS[(pin.index - 1) % PIN_COLORS.length];

    // Pin outer halo + filled circle
    ctx.beginPath();
    ctx.arc(cx, cy, pinR + 1.2 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, pinR, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    // Pin number (1..4)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(pinR * 1.25)}px "Anek Gujarati", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(pin.index), cx, cy + 0.5 * scale);

    // Compact Gujarati label chip beside pin
    const label = `${pin.index}. ${pin.spec.shortLabel}`;
    ctx.font = `700 ${labelFontPx}px "Anek Gujarati", sans-serif`;
    const textW = ctx.measureText(label).width;
    const padX = 3.2 * scale;
    const chipW = textW + padX * 2;
    const chipH = labelFontPx * 1.38;
    const dir = pin.spec.labelDir ?? 'right';

    let lx = cx + pinR + 3 * scale;
    let ly = cy - chipH / 2;
    if (dir === 'left') {
      lx = cx - pinR - 3 * scale - chipW;
    } else if (dir === 'top') {
      lx = cx - chipW / 2;
      ly = cy - pinR - chipH - 2.5 * scale;
    } else if (dir === 'bottom') {
      lx = cx - chipW / 2;
      ly = cy + pinR + 2.5 * scale;
    }

    // Clamp cleanly inside map card bounds
    const minX = x0 + 6 * scale;
    const maxX = x0 + w - chipW - 6 * scale;
    const minY = y0 + 22 * scale;
    const maxY = y0 + h - chipH - 6 * scale;
    lx = Math.max(minX, Math.min(maxX, lx));
    ly = Math.max(minY, Math.min(maxY, ly));

    ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.85 * scale;
    ctx.beginPath();
    ctx.rect(lx, ly, chipW, chipH);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + padX, ly + chipH / 2 + 0.4 * scale);
  }

  ctx.restore();
}
