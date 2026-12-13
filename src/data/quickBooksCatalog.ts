export type QuickBookId = 'maths' | 'science' | 'social_science';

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
  accentHex: string;
  accentBgClass: string;
}

export const QUICK_BOOKS_WHATSAPP_NUMBER = '919099592283';

export const QUICK_BOOK_PRICES = {
  singleBook: 120,
  vyakaranBooklet: 60,
  comboPack: 320,
} as const;

export const QUICK_BOOKS_CATALOG: QuickDemoBookInfo[] = [
  {
    id: 'maths',
    titleGu: 'Quick Maths (બેઝિક ગણિત)',
    titleEn: 'Quick Maths (Basic Maths)',
    subtitleGu: 'ધોરણ 10 • બોર્ડ બ્લુપ્રિન્ટ મુજબ 400+ હેતુલક્ષી પ્રશ્નો',
    subtitleEn: 'Std 10 • 400+ Blueprint Objective Questions & Solutions',
    badgeText: 'Quick Maths 2027',
    coverUrl: '/quick-books/cover_maths.png',
    pdfUrl: '/quick-books/quick_maths_demo.pdf',
    fileName: 'Quick_Maths_Demo_Book.pdf',
    accentHex: '#15803D',
    accentBgClass: 'from-emerald-900 to-teal-950',
  },
  {
    id: 'science',
    titleGu: 'Quick Science (વિજ્ઞાન)',
    titleEn: 'Quick Science',
    subtitleGu: 'ધોરણ 10 • આકૃતિ સહિત 400+ સચોટ પ્રશ્નો અને જવાબો',
    subtitleEn: 'Std 10 • 400+ Illustrated Questions & Board Solutions',
    badgeText: 'Quick Science 2027',
    coverUrl: '/quick-books/cover_science.png',
    pdfUrl: '/quick-books/quick_science_demo.pdf',
    fileName: 'Quick_Science_Demo_Book.pdf',
    accentHex: '#1D4ED8',
    accentBgClass: 'from-blue-900 to-slate-950',
  },
  {
    id: 'social_science',
    titleGu: 'Quick Social Science (સામાજિક વિજ્ઞાન)',
    titleEn: 'Quick Social Science',
    subtitleGu: 'ધોરણ 10 • નકશા, તારીખો અને 400+ હેતુલક્ષી પ્રશ્નો',
    subtitleEn: 'Std 10 • Maps, Timelines & 400+ Blueprint Objective Q&A',
    badgeText: 'Quick SS 2027',
    coverUrl: '/quick-books/cover_social_science.png',
    pdfUrl: '/quick-books/quick_social_science_demo.pdf',
    fileName: 'Quick_Social_Science_Demo_Book.pdf',
    accentHex: '#B45309',
    accentBgClass: 'from-amber-900 to-stone-950',
  },
];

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
  autoComboSavings: number;
}

function clampQty(value: number): number {
  const n = Math.round(Number(value) || 0);
  return Math.max(0, Math.min(99, n));
}

/**
 * Automatically groups Maths + Science + SS sets into Combos (1 + 1 + 1 = 1 Combo)
 * alongside any explicitly added Combo packs, plus Gujarati Vyakaran Booklet.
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
    (remainingMaths + remainingScience + remainingSs) * QUICK_BOOK_PRICES.singleBook;
  const vyakaranSubtotal = gujaratiVyakaranQty * QUICK_BOOK_PRICES.vyakaranBooklet;
  const totalAmount = comboSubtotal + singlesSubtotal + vyakaranSubtotal;

  const totalBookUnits =
    mathsQty + scienceQty + ssQty + gujaratiVyakaranQty + comboQty * 3;
  const autoComboSavings =
    autoComboCount * (QUICK_BOOK_PRICES.singleBook * 3 - QUICK_BOOK_PRICES.comboPack);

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
    autoComboSavings,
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
      ? `• ગુજરાતી વ્યાકરણ બુકલેટ: ${calc.gujaratiVyakaranQty} (₹${calc.vyakaranSubtotal})`
      : '',
    calc.comboQty > 0 ? `• ડાયરેક્ટ કોમ્બો (Direct Combo): ${calc.comboQty}` : '',
    '',
    '*ઓટો કોમ્બો ગણતરી (Maths + Science + SS = 1 Combo):*',
    calc.autoComboCount > 0
      ? `• ઓટો કોમ્બો બન્યા: ${calc.autoComboCount}`
      : '',
    calc.totalCombos > 0
      ? `• કુલ કોમ્બો (Maths+Sci+SS): ${calc.totalCombos} × ₹${QUICK_BOOK_PRICES.comboPack} = ₹${calc.comboSubtotal}`
      : '',
    calc.remainingMaths > 0
      ? `• વધારાની ગણિત બુક: ${calc.remainingMaths} × ₹${QUICK_BOOK_PRICES.singleBook} = ₹${calc.remainingMaths * QUICK_BOOK_PRICES.singleBook}`
      : '',
    calc.remainingScience > 0
      ? `• વધારાની વિજ્ઞાન બુક: ${calc.remainingScience} × ₹${QUICK_BOOK_PRICES.singleBook} = ₹${calc.remainingScience * QUICK_BOOK_PRICES.singleBook}`
      : '',
    calc.remainingSs > 0
      ? `• વધારાની સા.વિ. બુક: ${calc.remainingSs} × ₹${QUICK_BOOK_PRICES.singleBook} = ₹${calc.remainingSs * QUICK_BOOK_PRICES.singleBook}`
      : '',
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
