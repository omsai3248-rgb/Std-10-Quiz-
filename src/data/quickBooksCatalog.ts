export type QuickBookId = 'maths' | 'science' | 'social_science' | 'gujarati_grammar';

export interface QuickDemoBookInfo {
  id: QuickBookId;
  titleGu: string;
  titleEn: string;
  subtitleGu: string;
  subtitleEn: string;
  badgeText: string;
  coverUrl: string;
  pdfUrl: string;
  fileName: string;
  priceInr: number;
  accentHex: string;
  accentBgClass: string;
}

export const QUICK_BOOKS_WHATSAPP_NUMBER = '919099592283';

export const QUICK_BOOK_PRICES = {
  maths: 130,
  science: 120,
  social_science: 100,
  vyakaranBooklet: 30,
  comboPack: 350,
} as const;

export const QUICK_GUJARATI_GRAMMAR_BOOKLET = {
  id: 'gujarati_grammar',
  titleGu: 'ગુજરાતી વ્યાકરણ બુકલેટ (Quick Gujarati Grammar)',
  subtitleGu: 'ધોરણ 10 • 600+ હેતુલક્ષી પ્રશ્નો (કોમ્બો સાથે ફ્રી મળે છે)',
  coverUrl: '/quick-books/cover_gujarati_grammar.jpg',
  priceInr: QUICK_BOOK_PRICES.vyakaranBooklet,
  accentHex: '#111827',
} as const;

export const QUICK_BOOKS_CATALOG: QuickDemoBookInfo[] = [
  {
    id: 'maths',
    titleGu: 'Quick Maths (બેઝિક ગણિત)',
    titleEn: 'Quick Maths (Basic Maths)',
    subtitleGu: 'ધોરણ 10 • બોર્ડ બ્લુપ્રિન્ટ મુજબ 400+ હેતુલક્ષી પ્રશ્નો',
    subtitleEn: 'Std 10 • 400+ Blueprint Objective Questions & Solutions',
    badgeText: 'Quick Maths 2027',
    coverUrl: '/quick-books/cover_maths.jpg',
    pdfUrl: '/quick-books/quick_maths_demo.pdf',
    fileName: 'Quick_Maths_Demo_Book.pdf',
    priceInr: QUICK_BOOK_PRICES.maths,
    accentHex: '#0F766E',
    accentBgClass: 'from-slate-900 to-teal-950',
  },
  {
    id: 'science',
    titleGu: 'Quick Science (વિજ્ઞાન)',
    titleEn: 'Quick Science',
    subtitleGu: 'ધોરણ 10 • બોર્ડ બ્લુપ્રિન્ટ મુજબ 600+ હેતુલક્ષી પ્રશ્નો',
    subtitleEn: 'Std 10 • 600+ Illustrated Questions & Board Solutions',
    badgeText: 'Quick Science 2027',
    coverUrl: '/quick-books/cover_science.jpg',
    pdfUrl: '/quick-books/quick_science_demo.pdf',
    fileName: 'Quick_Science_Demo_Book.pdf',
    priceInr: QUICK_BOOK_PRICES.science,
    accentHex: '#0F294A',
    accentBgClass: 'from-blue-950 to-slate-950',
  },
  {
    id: 'social_science',
    titleGu: 'Quick Social Science (સામાજિક વિજ્ઞાન)',
    titleEn: 'Quick Social Science',
    subtitleGu: 'ધોરણ 10 • નકશા અને 400+ હેતુલક્ષી પ્રશ્નો',
    subtitleEn: 'Std 10 • Maps, Timelines & 400+ Blueprint Objective Q&A',
    badgeText: 'Quick SS 2027',
    coverUrl: '/quick-books/cover_social_science.jpg',
    pdfUrl: '/quick-books/quick_social_science_demo.pdf',
    fileName: 'Quick_Social_Science_Demo_Book.pdf',
    priceInr: QUICK_BOOK_PRICES.social_science,
    accentHex: '#78350F',
    accentBgClass: 'from-amber-950 to-stone-950',
  },
  {
    id: 'gujarati_grammar',
    titleGu: 'Quick Gujarati Grammar (ગુજરાતી વ્યાકરણ)',
    titleEn: 'Quick Gujarati Grammar',
    subtitleGu: 'ધોરણ 10 • 600+ હેતુલક્ષી પ્રશ્નો (કોમ્બો સાથે ફ્રી)',
    subtitleEn: 'Std 10 • 600+ Objective Grammar Questions (Free with Combo)',
    badgeText: 'Quick Grammar 2027',
    coverUrl: '/quick-books/cover_gujarati_grammar.jpg',
    pdfUrl: '/quick-books/quick_gujarati_grammar_demo.pdf',
    fileName: 'Quick_Gujarati_Grammar_Demo_Book.pdf',
    priceInr: QUICK_BOOK_PRICES.vyakaranBooklet,
    accentHex: '#111827',
    accentBgClass: 'from-slate-900 to-zinc-900',
  },
];

export const QUICK_BOOK_ALL_COVERS = QUICK_BOOKS_CATALOG.map((book) => ({
  id: book.id,
  titleGu: book.titleGu,
  coverUrl: book.coverUrl,
  accentHex: book.accentHex,
}));

export interface QuickBookQuantities {
  mathsQty: number;
  scienceQty: number;
  ssQty: number;
  gujaratiVyakaranQty: number;
  comboQty: number;
}

export interface QuickBookOrderCalculation extends QuickBookQuantities {
  autoComboCount: number;
  totalCombos: number;
  remainingMaths: number;
  remainingScience: number;
  remainingSs: number;
  totalBookUnits: number;
  comboSubtotal: number;
  singlesSubtotal: number;
  vyakaranSubtotal: number;
  totalAmount: number;
  freeGujaratiBookletCount: number;
  freeCourier: boolean;
  freeAppAccess: boolean;
  comboPerksValueSavings: number;
}

function clampQty(value: number): number {
  const n = Math.round(Number(value) || 0);
  return Math.max(0, Math.min(99, n));
}

/**
 * Automatically groups Maths + Science + SS sets into Combos (1 + 1 + 1 = 1 Combo @ ₹350)
 * alongside any explicitly added Combo packs, plus Gujarati Vyakaran Booklet (₹30).
 * Every Combo includes Free Courier + Free Gujarati Vyakaran Booklet + Free App Access.
 */
export function calculateCustomerBookOrder(
  raw: QuickBookQuantities
): QuickBookOrderCalculation {
  const mathsQty = clampQty(raw.mathsQty);
  const scienceQty = clampQty(raw.scienceQty);
  const ssQty = clampQty(raw.ssQty);
  const gujaratiVyakaranQty = clampQty(raw.gujaratiVyakaranQty);
  const comboQty = clampQty(raw.comboQty);

  const autoComboCount = Math.min(mathsQty, scienceQty, ssQty);
  const remainingMaths = mathsQty - autoComboCount;
  const remainingScience = scienceQty - autoComboCount;
  const remainingSs = ssQty - autoComboCount;
  const totalCombos = autoComboCount + comboQty;

  const comboSubtotal = totalCombos * QUICK_BOOK_PRICES.comboPack;
  const singlesSubtotal =
    remainingMaths * QUICK_BOOK_PRICES.maths +
    remainingScience * QUICK_BOOK_PRICES.science +
    remainingSs * QUICK_BOOK_PRICES.social_science;
  const vyakaranSubtotal = gujaratiVyakaranQty * QUICK_BOOK_PRICES.vyakaranBooklet;
  const totalAmount = comboSubtotal + singlesSubtotal + vyakaranSubtotal;

  const totalBookUnits =
    mathsQty + scienceQty + ssQty + gujaratiVyakaranQty + comboQty * 3;
  const freeGujaratiBookletCount = totalCombos;
  const freeCourier = totalCombos > 0;
  const freeAppAccess = totalCombos > 0;
  const comboPerksValueSavings = totalCombos * QUICK_BOOK_PRICES.vyakaranBooklet;

  return {
    mathsQty,
    scienceQty,
    ssQty,
    gujaratiVyakaranQty,
    comboQty,
    autoComboCount,
    totalCombos,
    remainingMaths,
    remainingScience,
    remainingSs,
    totalBookUnits,
    comboSubtotal,
    singlesSubtotal,
    vyakaranSubtotal,
    totalAmount,
    freeGujaratiBookletCount,
    freeCourier,
    freeAppAccess,
    comboPerksValueSavings,
  };
}

export function buildCustomerOrderWhatsAppHref(params: {
  orderId?: string;
  customerName: string;
  mobileNumber: string;
  address: string;
  pincode: string;
  calc: QuickBookOrderCalculation;
}): string {
  const { orderId, customerName, mobileNumber, address, pincode, calc } = params;
  const lines: string[] = [
    '📚 *Quick Book Series — નવો બુક ઓર્ડર*',
    orderId ? `🆔 ઓર્ડર ID: ${orderId}` : '',
    '',
    '*પસંદ કરેલી બુક્સ (Entered Qty):*',
    calc.mathsQty > 0 ? `• ગણિત (Maths): ${calc.mathsQty}` : '',
    calc.scienceQty > 0 ? `• વિજ્ઞાન (Science): ${calc.scienceQty}` : '',
    calc.ssQty > 0 ? `• સામાજિક વિજ્ઞાન (SS): ${calc.ssQty}` : '',
    calc.gujaratiVyakaranQty > 0
      ? `• ગુજરાતી વ્યાકરણ બુકલેટ (અલગ): ${calc.gujaratiVyakaranQty} × ₹${QUICK_BOOK_PRICES.vyakaranBooklet} = ₹${calc.vyakaranSubtotal}`
      : '',
    calc.comboQty > 0 ? `• ડાયરેક્ટ કોમ્બો (Direct Combo): ${calc.comboQty}` : '',
    '',
    '*ઓટો કોમ્બો અને કિંમત ગણતરી (Maths + Science + SS = 1 Combo):*',
    calc.autoComboCount > 0
      ? `• ઓટો કોમ્બો બન્યા: ${calc.autoComboCount}`
      : '',
    calc.totalCombos > 0
      ? `• કુલ કોમ્બો (Maths+Sci+SS): ${calc.totalCombos} × ₹${QUICK_BOOK_PRICES.comboPack} = ₹${calc.comboSubtotal}`
      : '',
    calc.remainingMaths > 0
      ? `• ગણિત બુક: ${calc.remainingMaths} × ₹${QUICK_BOOK_PRICES.maths} = ₹${calc.remainingMaths * QUICK_BOOK_PRICES.maths}`
      : '',
    calc.remainingScience > 0
      ? `• વિજ્ઞાન બુક: ${calc.remainingScience} × ₹${QUICK_BOOK_PRICES.science} = ₹${calc.remainingScience * QUICK_BOOK_PRICES.science}`
      : '',
    calc.remainingSs > 0
      ? `• સામાજિક વિજ્ઞાન બુક: ${calc.remainingSs} × ₹${QUICK_BOOK_PRICES.social_science} = ₹${calc.remainingSs * QUICK_BOOK_PRICES.social_science}`
      : '',
    ...(calc.totalCombos > 0
      ? [
          '',
          '*🎁 કોમ્બો સાથે ફ્રી ઓફર્સ:*',
          '• ફ્રી કુરિયર ડિલિવરી (FREE Courier)',
          `• ફ્રી ગુજરાતી વ્યાકરણ બુકલેટ (${calc.freeGujaratiBookletCount} નંગ)`,
          '• ફ્રી એપ એક્સેસ (FREE App Access)',
        ]
      : []),
    `💰 *કુલ રકમ: ₹${calc.totalAmount}*`,
    '',
    '*ગ્રાહકની ડિલિવરી વિગતો:*',
    `👤 નામ: ${customerName}`,
    `📱 મોબાઇલ: +91 ${mobileNumber}`,
    `🏠 સરનામું: ${address}`,
    `📮 પિનકોડ: ${pincode}`,
  ].filter((line, idx, arr) => {
    if (line !== '') return true;
    return idx > 0 && arr[idx - 1] !== '';
  });

  return `https://wa.me/${QUICK_BOOKS_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}
