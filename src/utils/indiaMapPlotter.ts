/**
 * India Map Location Plotter (Fallback Renderer) for Std 10 Social Science Q.54 Answer Key.
 *
 * Calibrated directly to `/public/paper-figures/ss_india_map_book_blank.png` (1020 x 1065 px)
 * from Exam Ready Quick Social Science, using authentic book symbols (solid black circle,
 * bold plus, asterisk, filled triangle, filled square, sunburst, and hatched soil boxes)
 * with a clean bottom-right legend.
 */

export type BookMapSymbolKind =
  | 'circle'       // National Parks & Sanctuaries (●)
  | 'plus'         // Iron-Steel & Shipbuilding centers (+)
  | 'asterisk'     // Cotton textile (*)
  | 'triangle'     // Chemical fertilizer (▲)
  | 'square'       // Woolen textile (■)
  | 'sunburst'     // Jute textile
  | 'soil_hstripe' // Black soil (horizontal stripes)
  | 'soil_vstripe' // Mountain soil (vertical stripes)
  | 'soil_cross'   // Alluvial soil (diagonal cross-hatch)
  | 'soil_grid'    // Desert soil (square grid)
  | 'soil_grey';   // Red soil (solid light grey)

export interface MapMarkerSpec {
  /** Pixel x in 0..1020 book blank map space */
  x: number;
  /** Pixel y in 0..1065 book blank map space */
  y: number;
  /** Short Gujarati label shown beside the map marker */
  mapLabel: string;
  /** Legend label shown at bottom-right */
  legendLabel: string;
  /** Authentic Quick Social Science book symbol */
  symbol: BookMapSymbolKind;
  /** Optional shaded polygon/ellipse bounds for soil regions (in 1020x1065 space) */
  region?: {
    rx: number;
    ry: number;
    rotateDeg?: number;
  };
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
      x: 388,
      y: 642,
      mapLabel: '',
      legendLabel: 'કાળી જમીન',
      symbol: 'soil_hstripe',
      region: { rx: 95, ry: 112, rotateDeg: -8 },
    },
  },
  {
    keywords: ['રણ પ્રકારની જમીન', 'રણની જમીન'],
    spec: {
      x: 235,
      y: 446,
      mapLabel: '',
      legendLabel: 'રણ પ્રકારની જમીન',
      symbol: 'soil_grid',
      region: { rx: 64, ry: 72, rotateDeg: 18 },
    },
  },
  {
    keywords: ['રાતી', 'લાલ) જમીન', 'લાલ જમીન'],
    spec: {
      x: 560,
      y: 585,
      mapLabel: '',
      legendLabel: 'રાતી (લાલ) જમીન',
      symbol: 'soil_grey',
      region: { rx: 56, ry: 95, rotateDeg: 28 },
    },
  },
  {
    keywords: ['કાંપની જમીન'],
    spec: {
      x: 515,
      y: 455,
      mapLabel: '',
      legendLabel: 'કાંપની જમીન',
      symbol: 'soil_cross',
      region: { rx: 145, ry: 48, rotateDeg: 22 },
    },
  },
  {
    keywords: ['પર્વતીય જમીન'],
    spec: {
      x: 350,
      y: 205,
      mapLabel: '',
      legendLabel: 'પર્વતીય જમીન',
      symbol: 'soil_vstripe',
      region: { rx: 88, ry: 80, rotateDeg: 6 },
    },
  },

  // --- National Parks & Sanctuaries (અભયારણ્યો અને રાષ્ટ્રીય ઉદ્યાનો — exact map-72 coords) ---
  {
    keywords: ['દચિગામ'],
    spec: { x: 308, y: 192, mapLabel: 'દચિગામ', legendLabel: 'દચિગામ રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'right' },
  },
  {
    keywords: ['કૉર્બેટ', 'કોર્બેટ'],
    spec: { x: 416, y: 346, mapLabel: 'કોર્બેટ', legendLabel: 'કોર્બેટ રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'right' },
  },
  {
    keywords: ['સરીસ્કા'],
    spec: { x: 308, y: 432, mapLabel: 'સરીસ્કા', legendLabel: 'સરીસ્કા અભયારણ્ય', symbol: 'circle', labelDir: 'right' },
  },
  {
    keywords: ['રણથંભોર'],
    spec: { x: 226, y: 478, mapLabel: 'રણથંભોર', legendLabel: 'રણથંભોર રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'right' },
  },
  {
    keywords: ['વેળાવદર'],
    spec: { x: 205, y: 604, mapLabel: 'વેળાવદર', legendLabel: 'વેળાવદર રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'top' },
  },
  {
    keywords: ['ગીર રાષ્ટ્રીય', 'ગીર અભયારણ્ય', 'ગીર '],
    spec: { x: 180, y: 641, mapLabel: 'ગીર', legendLabel: 'ગીર રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'bottom' },
  },
  {
    keywords: ['કાન્હા'],
    spec: { x: 388, y: 590, mapLabel: 'કાન્હા', legendLabel: 'કાન્હા રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'right' },
  },
  {
    keywords: ['કાઝીરંગા'],
    spec: { x: 830, y: 472, mapLabel: 'કાઝીરંગા', legendLabel: 'કાઝીરંગા રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'right' },
  },
  {
    keywords: ['સુંદરવન'],
    spec: { x: 698, y: 604, mapLabel: 'સુંદરવન', legendLabel: 'સુંદરવન રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'right' },
  },
  {
    keywords: ['બાંદીપુર'],
    spec: { x: 356, y: 908, mapLabel: 'બાંદીપુર', legendLabel: 'બાંદીપુર રાષ્ટ્રીય ઉદ્યાન', symbol: 'circle', labelDir: 'top' },
  },
  {
    keywords: ['પેરિયાર'],
    spec: { x: 354, y: 980, mapLabel: 'પેરિયાર', legendLabel: 'પેરિયાર અભયારણ્ય', symbol: 'circle', labelDir: 'left' },
  },

  // --- Industries (ભારતના ઉદ્યોગો — exact map-70 & map-71 coords) ---
  {
    keywords: ['લુધિયાણા'],
    spec: { x: 325, y: 298, mapLabel: 'લુધિયાણા', legendLabel: 'ઊની કાપડ ઉદ્યોગનું કેન્દ્ર - લુધિયાણા', symbol: 'square', labelDir: 'bottom' },
  },
  {
    keywords: ['સિંદરી'],
    spec: { x: 642, y: 482, mapLabel: 'સિંદરી', legendLabel: 'રાસાયણિક ખાતર ઉદ્યોગનું કેન્દ્ર - સિંદરી', symbol: 'triangle', labelDir: 'bottom' },
  },
  {
    keywords: ['શણ ઉત્પાદન', 'શણના કાપડ', 'કોલકતા', 'કોલકત્તા'],
    spec: { x: 682, y: 558, mapLabel: 'કોલકતા', legendLabel: 'શણના કાપડ ઉદ્યોગનું કેન્દ્ર - કોલકત્તા', symbol: 'sunburst', labelDir: 'bottom' },
  },
  {
    keywords: ['મુંબઈ'],
    spec: { x: 256, y: 700, mapLabel: 'મુંબઈ', legendLabel: 'સુતરાઉ કાપડ ઉદ્યોગનું કેન્દ્ર - મુંબઈ', symbol: 'asterisk', labelDir: 'right' },
  },
  {
    keywords: ['વિશાખાપટ્ટનમ'],
    spec: { x: 556, y: 718, mapLabel: 'વિશાખાપટ્ટનમ', legendLabel: 'ઉદ્યોગનું કેન્દ્ર - વિશાખાપટ્ટનમ', symbol: 'plus', labelDir: 'right' },
  },
  {
    keywords: ['બોકારો'],
    spec: { x: 604, y: 500, mapLabel: 'બોકારો', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - બોકારો', symbol: 'plus', labelDir: 'right' },
  },
  {
    keywords: ['દુર્ગાપુર'],
    spec: { x: 690, y: 500, mapLabel: 'દુર્ગાપુર', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - દુર્ગાપુર', symbol: 'plus', labelDir: 'right' },
  },
  {
    keywords: ['જમશેદપુર'],
    spec: { x: 618, y: 560, mapLabel: 'જમશેદપુર', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - જમશેદપુર', symbol: 'plus', labelDir: 'right' },
  },
  {
    keywords: ['ભિલાઈ'],
    spec: { x: 538, y: 588, mapLabel: 'ભિલાઈ', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - ભિલાઈ', symbol: 'plus', labelDir: 'bottom' },
  },
  {
    keywords: ['રાઉરકેલા'],
    spec: { x: 588, y: 622, mapLabel: 'રાઉરકેલા', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - રાઉરકેલા', symbol: 'plus', labelDir: 'bottom' },
  },
  {
    keywords: ['વિજયનગર'],
    spec: { x: 356, y: 756, mapLabel: 'વિજયનગર', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - વિજયનગર', symbol: 'plus', labelDir: 'bottom' },
  },
  {
    keywords: ['ભદ્રાવતી'],
    spec: { x: 348, y: 855, mapLabel: 'ભદ્રાવતી', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - ભદ્રાવતી', symbol: 'plus', labelDir: 'bottom' },
  },
  {
    keywords: ['સેલમ'],
    spec: { x: 418, y: 916, mapLabel: 'સેલમ', legendLabel: 'લોખંડ-પોલાદ ઉદ્યોગનું કેન્દ્ર - સેલમ', symbol: 'plus', labelDir: 'bottom' },
  },
];

export interface PlottedMapPin {
  index: number;
  spec: MapMarkerSpec;
}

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

function drawBookSymbol(
  ctx: CanvasRenderingContext2D,
  kind: BookMapSymbolKind,
  cx: number,
  cy: number,
  r: number
): void {
  ctx.save();
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#0F172A';

  if (kind === 'circle') {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'plus') {
    const arm = r * 0.95;
    const thick = r * 0.56;
    ctx.fillRect(cx - thick / 2, cy - arm, thick, arm * 2);
    ctx.fillRect(cx - arm, cy - thick / 2, arm * 2, thick);
  } else if (kind === 'square') {
    const s = r * 1.55;
    ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
  } else if (kind === 'triangle') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.95);
    ctx.lineTo(cx + r * 0.95, cy + r * 0.85);
    ctx.lineTo(cx - r * 0.95, cy + r * 0.85);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'asterisk') {
    ctx.lineWidth = Math.max(1.5, r * 0.34);
    ctx.lineCap = 'butt';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
  } else if (kind === 'sunburst') {
    const spikes = 10;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i * Math.PI) / spikes;
      const rad = i % 2 === 0 ? r * 1.08 : r * 0.62;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  } else {
    // Soil pattern square box (legend)
    const s = r * 1.85;
    const x0 = cx - s / 2;
    const y0 = cy - s / 2;
    ctx.fillStyle = kind === 'soil_grey' ? '#BDBDBD' : '#FFFFFF';
    ctx.fillRect(x0, y0, s, s);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, s, s);
    ctx.clip();
    ctx.lineWidth = Math.max(1, r * 0.14);
    const step = Math.max(3, s / 5);
    if (kind === 'soil_hstripe' || kind === 'soil_grid') {
      for (let y = y0 + step; y < y0 + s; y += step) {
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x0 + s, y);
        ctx.stroke();
      }
    }
    if (kind === 'soil_vstripe' || kind === 'soil_grid') {
      for (let x = x0 + step; x < x0 + s; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y0 + s);
        ctx.stroke();
      }
    }
    if (kind === 'soil_cross') {
      for (let d = -s; d < s * 2; d += step) {
        ctx.beginPath();
        ctx.moveTo(x0 + d, y0);
        ctx.lineTo(x0 + d - s, y0 + s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x0 + d - s, y0);
        ctx.lineTo(x0 + d, y0 + s);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.lineWidth = Math.max(1.2, r * 0.16);
    ctx.strokeRect(x0, y0, s, s);
  }
  ctx.restore();
}

function drawBookSoilRegion(
  ctx: CanvasRenderingContext2D,
  kind: BookMapSymbolKind,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotateDeg = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (rotateDeg) ctx.rotate((rotateDeg * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);

  if (kind === 'soil_grey') {
    ctx.fillStyle = 'rgba(176, 176, 176, 0.72)';
    ctx.fill();
  } else {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = Math.max(1, Math.min(rx, ry) * 0.025);
    const step = Math.max(6, Math.min(rx, ry) * 0.16);
    const span = Math.max(rx, ry) * 1.4;
    if (kind === 'soil_hstripe' || kind === 'soil_grid') {
      for (let y = -span; y <= span; y += step) {
        ctx.beginPath();
        ctx.moveTo(-span, y);
        ctx.lineTo(span, y);
        ctx.stroke();
      }
    }
    if (kind === 'soil_vstripe' || kind === 'soil_grid') {
      for (let x = -span; x <= span; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, -span);
        ctx.lineTo(x, span);
        ctx.stroke();
      }
    }
    if (kind === 'soil_cross') {
      for (let d = -span * 2; d <= span * 2; d += step) {
        ctx.beginPath();
        ctx.moveTo(d, -span);
        ctx.lineTo(d - span * 2, span);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(d - span * 2, -span);
        ctx.lineTo(d, span);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = Math.max(1.2, Math.min(rx, ry) * 0.03);
  ctx.stroke();
  ctx.restore();
}

/**
 * Fallback annotated India map renderer calibrated to `ss_india_map_book_blank.png` (1020x1065).
 * Used only when a map question does not have a pre-composed book `answerFigureUrl`.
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

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x0, y0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(baseMapImg, x0, y0, w, h);

  const pins = resolveMapPinsForQuestion(subItems, answerText);
  const sx = w / 1020;
  const sy = h / 1065;

  // 1) Draw soil regions
  for (const pin of pins) {
    if (!pin.spec.region) continue;
    drawBookSoilRegion(
      ctx,
      pin.spec.symbol,
      x0 + pin.spec.x * sx,
      y0 + pin.spec.y * sy,
      pin.spec.region.rx * sx,
      pin.spec.region.ry * sy,
      pin.spec.region.rotateDeg
    );
  }

  // 2) Draw point markers & crisp Gujarati labels
  const pinR = Math.max(4 * scale, 10 * sx);
  const mapFontPx = Math.max(7.5 * scale, 22 * sx);
  ctx.font = `700 ${mapFontPx}px "Anek Gujarati", sans-serif`;

  for (const pin of pins) {
    if (pin.spec.region) continue;
    const cx = x0 + pin.spec.x * sx;
    const cy = y0 + pin.spec.y * sy;
    drawBookSymbol(ctx, pin.spec.symbol, cx, cy, pinR);

    if (pin.spec.mapLabel) {
      ctx.fillStyle = '#0F172A';
      ctx.textBaseline = 'middle';
      const dir = pin.spec.labelDir ?? 'right';
      if (dir === 'left') {
        ctx.textAlign = 'right';
        ctx.fillText(pin.spec.mapLabel, cx - pinR * 1.45, cy);
      } else if (dir === 'top') {
        ctx.textAlign = 'center';
        ctx.fillText(pin.spec.mapLabel, cx, cy - pinR * 2.1);
      } else if (dir === 'bottom') {
        ctx.textAlign = 'center';
        ctx.fillText(pin.spec.mapLabel, cx, cy + pinR * 2.2);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(pin.spec.mapLabel, cx + pinR * 1.45, cy);
      }
    }
  }

  // 3) Draw bottom-right Quick Social Science book-style legend
  if (pins.length > 0) {
    const legIcoX = x0 + 536 * sx;
    const legTxtX = x0 + 568 * sx;
    const legIcoR = Math.max(5.5 * scale, 14 * sx);
    const legFontPx = Math.max(8 * scale, 24 * sx);
    ctx.font = `700 ${legFontPx}px "Anek Gujarati", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    pins.forEach((pin, idx) => {
      const ly = y0 + (822 + idx * 48) * sy;
      drawBookSymbol(ctx, pin.spec.symbol, legIcoX, ly, legIcoR);
      ctx.fillStyle = '#0F172A';
      ctx.fillText(pin.spec.legendLabel, legTxtX, ly);
    });
  }

  ctx.restore();
}
