import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Loader2,
  Minus,
  Package,
  Plus,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  QUICK_BOOKS_CATALOG,
  QUICK_BOOK_PRICES,
  QUICK_GUJARATI_GRAMMAR_BOOKLET,
  buildCustomerOrderWhatsAppHref,
  calculateCustomerBookOrder,
  type QuickBookQuantities,
  type QuickDemoBookInfo,
} from '../data/quickBooksCatalog';
import {
  isValidIndianMobile10,
  normalizeIndianMobile10,
  type CreateCustomerBookOrderInput,
} from '../types/models';
import { launchExternalUrl } from '../utils/imageUtils';
import { QuickBookMockup } from '../components/QuickBookMockup';
import { QuickBookPdfModal } from '../components/QuickBookPdfModal';
import { useAndroidBackHandler } from '../utils/androidBack';

interface QuickBookDemoScreenProps {
  studentName: string;
  studentMobile: string;
  initialView?: 'demos' | 'order';
  onBack: () => void;
  onSubmitOrder: (input: CreateCustomerBookOrderInput) => Promise<string>;
  onNotify?: (message: string, isError?: boolean) => void;
}

const EMPTY_QUANTITIES: QuickBookQuantities = {
  mathsQty: 0,
  scienceQty: 0,
  ssQty: 0,
  gujaratiVyakaranQty: 0,
  comboQty: 0,
};

async function fetchPdfAsDataUrl(pdfUrl: string): Promise<{ blob: Blob; dataUrl: string }> {
  const response = await fetch(pdfUrl);
  if (!response.ok) {
    throw new Error('PDF ફાઇલ લોડ થઈ શકી નથી.');
  }
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('PDF વાંચવામાં ભૂલ આવી.'));
    reader.readAsDataURL(blob);
  });
  return { blob, dataUrl };
}

export const QuickBookDemoScreen: React.FC<QuickBookDemoScreenProps> = ({
  studentName,
  studentMobile,
  initialView = 'demos',
  onBack,
  onSubmitOrder,
  onNotify,
}) => {
  const [activeView, setActiveView] = useState<'demos' | 'order'>(initialView);
  const [checkoutStep, setCheckoutStep] = useState<'quantities' | 'details' | 'submitted'>(
    'quantities'
  );
  const [quantities, setQuantities] = useState<QuickBookQuantities>(EMPTY_QUANTITIES);

  const [customerName, setCustomerName] = useState(() => studentName.trim());
  const [mobileNumber, setMobileNumber] = useState(() => normalizeIndianMobile10(studentMobile));
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [previewBook, setPreviewBook] = useState<QuickDemoBookInfo | null>(null);
  const [sharingBookId, setSharingBookId] = useState<string | null>(null);

  const [submittedSummary, setSubmittedSummary] = useState<{
    orderId: string;
    whatsappHref: string;
    totalAmount: number;
    totalBookUnits: number;
  } | null>(null);

  useAndroidBackHandler(true, () => {
    if (previewBook) {
      setPreviewBook(null);
      return true;
    }
    if (activeView === 'order' && checkoutStep === 'details') {
      setCheckoutStep('quantities');
      return true;
    }
    if (activeView === 'order' && initialView === 'demos') {
      setActiveView('demos');
      return true;
    }
    return false;
  });

  const calc = useMemo(() => calculateCustomerBookOrder(quantities), [quantities]);

  const updateQty = (key: keyof QuickBookQuantities, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(99, prev[key] + delta)),
    }));
  };

  const handleOpenOrderForBook = (book?: QuickDemoBookInfo) => {
    setPreviewBook(null);
    setActiveView('order');
    setCheckoutStep('quantities');
    setSubmittedSummary(null);
    if (book) {
      setQuantities((prev) => {
        const key: keyof QuickBookQuantities =
          book.id === 'maths'
            ? 'mathsQty'
            : book.id === 'science'
              ? 'scienceQty'
              : book.id === 'gujarati_grammar'
                ? 'gujaratiVyakaranQty'
                : 'ssQty';
        return {
          ...prev,
          [key]: prev[key] > 0 ? prev[key] : 1,
        };
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShareDemoPdf = async (book: QuickDemoBookInfo) => {
    setSharingBookId(book.id);
    try {
      const shareText = `📚 ${book.titleGu}\n${book.subtitleGu}\nQuick Book Series (Std 10 Demo PDF)\nઓર્ડર કરવા માટે: https://wa.me/919099592283`;
      const { blob, dataUrl } = await fetchPdfAsDataUrl(book.pdfUrl);

      if (typeof window !== 'undefined' && window.AndroidBridge?.sharePdfOnWhatsApp) {
        window.AndroidBridge.sharePdfOnWhatsApp(book.fileName, shareText, dataUrl);
        onNotify?.(`${book.titleGu} PDF શેર માટે તૈયાર છે.`);
        return;
      }

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        const file = new File([blob], book.fileName, { type: 'application/pdf' });
        const canShareFiles =
          typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
        if (canShareFiles) {
          await navigator.share({
            title: book.titleGu,
            text: shareText,
            files: [file],
          });
          return;
        }
      }

      // Browser fallback: download PDF cleanly
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = book.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      onNotify?.(`${book.fileName} ડાઉનલોડ થયું છે.`);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      onNotify?.(err instanceof Error ? err.message : 'PDF શેર કરવામાં ભૂલ આવી.', true);
    } finally {
      setSharingBookId(null);
    }
  };

  const handleProceedToDetails = () => {
    if (calc.totalBookUnits <= 0) {
      onNotify?.('કૃપા કરીને ઓછામાં ઓછી 1 બુક પસંદ કરો.', true);
      return;
    }
    setFormError(null);
    setCheckoutStep('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitCustomerOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = customerName.trim();
    const cleanMob = normalizeIndianMobile10(mobileNumber);
    const cleanAddr = address.trim();
    const cleanPin = pincode.replace(/\D/g, '').slice(0, 6);

    if (cleanName.length < 2) {
      setFormError('કૃપા કરીને પૂરું નામ દાખલ કરો.');
      return;
    }
    if (!isValidIndianMobile10(cleanMob)) {
      setFormError('કૃપા કરીને સાચો 10 અંકનો મોબાઇલ નંબર દાખલ કરો.');
      return;
    }
    if (cleanAddr.length < 6) {
      setFormError('કૃપા કરીને પૂરું સરનામું દાખલ કરો.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setFormError('કૃપા કરીને 6 અંકનો સાચો પિનકોડ દાખલ કરો.');
      return;
    }

    setIsSubmitting(true);
    try {
      const orderId = await onSubmitOrder({
        customerName: cleanName,
        mobileNumber: cleanMob,
        address: cleanAddr,
        pincode: cleanPin,
        mathsQty: calc.mathsQty,
        scienceQty: calc.scienceQty,
        ssQty: calc.ssQty,
        gujaratiVyakaranQty: calc.gujaratiVyakaranQty,
        comboQty: calc.comboQty,
        totalAmount: calc.totalAmount,
      });

      const whatsappHref = buildCustomerOrderWhatsAppHref({
        orderId,
        customerName: cleanName,
        mobileNumber: cleanMob,
        address: cleanAddr,
        pincode: cleanPin,
        calc,
      });

      setSubmittedSummary({
        orderId,
        whatsappHref,
        totalAmount: calc.totalAmount,
        totalBookUnits: calc.totalBookUnits,
      });
      setCheckoutStep('submitted');
      setQuantities(EMPTY_QUANTITIES);
      onNotify?.('તમારો ઓર્ડર સેવ થઈ ગયો છે! WhatsApp ખુલી રહ્યું છે...');
      launchExternalUrl(whatsappHref);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'ઓર્ડર સબમિટ કરવામાં ભૂલ આવી.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const quantityRows: Array<{
    key: keyof QuickBookQuantities;
    title: string;
    subtitle: string;
    priceLabel: string;
    coverUrls: string[];
    badge?: string;
    accentCls: string;
  }> = [
    {
      key: 'mathsQty',
      title: 'ગણિત (Quick Maths)',
      subtitle: 'ધોરણ 10 • બેઝિક ગણિત બુક',
      priceLabel: `₹${QUICK_BOOK_PRICES.maths}`,
      coverUrls: ['/quick-books/cover_maths.jpg'],
      accentCls: 'border-emerald-200 dark:border-emerald-900/60',
    },
    {
      key: 'scienceQty',
      title: 'વિજ્ઞાન (Quick Science)',
      subtitle: 'ધોરણ 10 • આકૃતિ અને 600+ પ્રશ્નો',
      priceLabel: `₹${QUICK_BOOK_PRICES.science}`,
      coverUrls: ['/quick-books/cover_science.jpg'],
      accentCls: 'border-blue-200 dark:border-blue-900/60',
    },
    {
      key: 'ssQty',
      title: 'સામાજિક વિજ્ઞાન (Quick SS)',
      subtitle: 'ધોરણ 10 • નકશા અને 400+ પ્રશ્નો',
      priceLabel: `₹${QUICK_BOOK_PRICES.social_science}`,
      coverUrls: ['/quick-books/cover_social_science.jpg'],
      accentCls: 'border-amber-200 dark:border-amber-900/60',
    },
    {
      key: 'gujaratiVyakaranQty',
      title: 'ગુજરાતી વ્યાકરણ બુકલેટ (Booklet)',
      subtitle: 'કોમ્બો સાથે ફ્રી મળે છે • અલગથી કિંમત ₹30',
      priceLabel: `₹${QUICK_BOOK_PRICES.vyakaranBooklet}`,
      coverUrls: [QUICK_GUJARATI_GRAMMAR_BOOKLET.coverUrl],
      accentCls: 'border-rose-200 dark:border-rose-900/60',
    },
    {
      key: 'comboQty',
      title: 'કોમ્બો સેટ (Maths + Science + SS Combo)',
      subtitle: 'ફ્રી કુરિયર + ફ્રી ગુજરાતી બુકલેટ + ફ્રી એપ એક્સેસ',
      priceLabel: `₹${QUICK_BOOK_PRICES.comboPack}`,
      coverUrls: [
        '/quick-books/cover_maths.jpg',
        '/quick-books/cover_science.jpg',
        '/quick-books/cover_social_science.jpg',
        QUICK_GUJARATI_GRAMMAR_BOOKLET.coverUrl,
      ],
      badge: 'બેસ્ટ ઓફર',
      accentCls: 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20',
    },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#FAF9F5] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur border-b border-[#E2E8F0] dark:border-[#334155]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              data-testid="quick_book_back_btn"
              onClick={onBack}
              aria-label="પાછા જાઓ"
              className="min-h-[44px] min-w-[44px] sm:min-h-[48px] sm:min-w-[48px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-extrabold truncate leading-tight">
                Quick Book Series
              </h1>
              <p className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] truncate">
                {QUICK_BOOKS_CATALOG.length} ફ્રી ડેમો PDF • સરળ ઓર્ડર
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-[#EFF4FA] dark:bg-[#0F172A] p-1 rounded-xl border border-[#E2E8F0] dark:border-[#334155] shrink-0">
            <button
              type="button"
              data-testid="quick_book_tab_demos"
              onClick={() => setActiveView('demos')}
              className={`min-h-[38px] px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 cursor-pointer transition-colors ${
                activeView === 'demos'
                  ? 'bg-[#1E3A8A] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>ડેમો ({QUICK_BOOKS_CATALOG.length})</span>
            </button>
            <button
              type="button"
              data-testid="quick_book_tab_order"
              onClick={() => {
                setActiveView('order');
                if (checkoutStep === 'submitted') setCheckoutStep('quantities');
              }}
              className={`min-h-[38px] px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 cursor-pointer transition-colors ${
                activeView === 'order'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span>ઓર્ડર</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-5 py-5 pb-16 space-y-5">
        {activeView === 'demos' ? (
          <>
            {/* Intro Banner */}
            <section className="rounded-3xl bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#0F766E] text-white p-4 sm:p-5 shadow-md flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-extrabold">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span>ધોરણ 10 • 2027 નવી આવૃત્તિ ડેમો</span>
                </div>
                <h2 className="text-base sm:text-xl font-extrabold">
                  ચારેય બુક્સની ફ્રી ડેમો PDF જુઓ અને શેર કરો
                </h2>
                <p className="text-xs sm:text-sm text-blue-100">
                  દરેક બુકની નીચે Preview (ફુલ સ્ક્રીન), Share અને Order વિકલ્પ છે. કોમ્બો માત્ર ₹{QUICK_BOOK_PRICES.comboPack} માં — <strong>ફ્રી કુરિયર + ગુજરાતી બુકલેટ ફ્રી + એપ એક્સેસ ફ્રી!</strong>
                </p>
              </div>
              <button
                type="button"
                data-testid="quick_book_hero_order_btn"
                onClick={() => handleOpenOrderForBook()}
                className="min-h-[48px] px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold inline-flex items-center gap-2 shadow cursor-pointer"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                <span>બુક્સ ઓર્ડર કરો</span>
              </button>
            </section>

            {/* 4 Demo Books Grid */}
            <section
              data-testid="quick_book_demos_grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
            >
              {QUICK_BOOKS_CATALOG.map((book) => {
                const isSharingThis = sharingBookId === book.id;
                return (
                  <article
                    key={book.id}
                    data-testid={`quick_book_card_${book.id}`}
                    className="group rounded-3xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 sm:p-5 shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col items-center text-center gap-4">
                      <div className="w-full rounded-2xl bg-gradient-to-b from-slate-100 to-slate-50 dark:from-[#0F172A] dark:to-[#1E293B]/60 py-5 flex items-center justify-center border border-slate-200/70 dark:border-slate-700/70">
                        <QuickBookMockup
                          coverUrl={book.coverUrl}
                          title={book.titleGu}
                          accentHex={book.accentHex}
                          size="card"
                        />
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                          {book.titleGu}
                        </h3>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                          {book.subtitleGu}
                        </p>
                        <p className="text-xs font-extrabold text-[#047857] dark:text-[#6EE7B7] pt-0.5">
                          {book.id === 'gujarati_grammar'
                            ? `બુક કિંમત: ₹${book.priceInr} (કોમ્બો સાથે ફ્રી) • ડેમો PDF ફ્રી`
                            : `બુક કિંમત: ₹${book.priceInr} • ડેમો PDF ફ્રી`}
                        </p>
                      </div>
                    </div>

                    {/* Preview / Share / Order Buttons below each book */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        type="button"
                        data-testid={`quick_book_preview_${book.id}`}
                        onClick={() => setPreviewBook(book)}
                        className="min-h-[48px] px-2 rounded-2xl border border-[#CBD5E1] dark:border-[#475569] bg-[#F8FAFC] dark:bg-[#0F172A] hover:bg-blue-50 dark:hover:bg-blue-950/50 text-[#1E3A8A] dark:text-[#93C5FD] text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Preview</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSharingThis}
                        data-testid={`quick_book_share_${book.id}`}
                        onClick={() => void handleShareDemoPdf(book)}
                        className="min-h-[48px] px-2 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-[#047857] dark:text-[#6EE7B7] text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 disabled:opacity-60 cursor-pointer"
                      >
                        {isSharingThis ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Share2 className="h-4 w-4" />
                        )}
                        <span>Share</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`quick_book_order_${book.id}`}
                        onClick={() => handleOpenOrderForBook(book)}
                        className="min-h-[48px] px-2 rounded-2xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-sm cursor-pointer"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>Order</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        ) : (
          <section className="max-w-2xl mx-auto space-y-4">
            {/* Stepper Indicator */}
            {checkoutStep !== 'submitted' && (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3">
                <div
                  className={`flex-1 flex items-center gap-2 text-xs font-extrabold ${
                    checkoutStep === 'quantities'
                      ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                      : 'text-[#047857] dark:text-[#6EE7B7]'
                  }`}
                >
                  <span className="h-6 w-6 rounded-full bg-current/15 flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>બુક્સ અને જથ્થો</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                <div
                  className={`flex-1 flex items-center justify-end gap-2 text-xs font-extrabold ${
                    checkoutStep === 'details'
                      ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <span className="h-6 w-6 rounded-full bg-current/15 flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>સરનામું અને ઓર્ડર</span>
                </div>
              </div>
            )}

            {/* STEP 1: QUANTITIES & AUTO COMBO */}
            {checkoutStep === 'quantities' && (
              <div className="space-y-4" data-testid="quick_book_checkout_step1">
                <div className="rounded-3xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 sm:p-5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold">બુક્સની સંખ્યા (Quantity) પસંદ કરો</h2>
                    {calc.totalBookUnits > 0 && (
                      <button
                        type="button"
                        onClick={() => setQuantities(EMPTY_QUANTITIES)}
                        className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        રીસેટ કરો
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {quantityRows.map((row) => {
                      const val = quantities[row.key];
                      const isMultiCover = row.coverUrls.length > 1;
                      return (
                        <div
                          key={row.key}
                          className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${row.accentCls}`}
                        >
                          <div
                            className={`flex ${
                              isMultiCover ? 'flex-col sm:flex-row sm:items-center' : 'items-center'
                            } gap-3 min-w-0 flex-1`}
                          >
                            <div className="flex items-center justify-between gap-2 shrink-0">
                              <div
                                className={`flex items-center shrink-0 ${
                                  isMultiCover ? '-space-x-3 sm:-space-x-4' : ''
                                }`}
                              >
                                {row.coverUrls.map((url, idx) => (
                                  <img
                                    key={`${row.key}_cov_${idx}`}
                                    src={url}
                                    alt={row.title}
                                    className="w-11 h-[62px] rounded-md object-cover border border-slate-300 dark:border-slate-600 shadow-sm bg-white"
                                  />
                                ))}
                              </div>
                              {isMultiCover && row.badge && (
                                <span className="sm:hidden shrink-0 rounded-full bg-indigo-600 text-white px-2.5 py-1 text-[11px] font-extrabold shadow-sm">
                                  {row.badge}
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-sm font-extrabold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                                  {row.title}
                                </p>
                                {row.badge && (
                                  <span
                                    className={`${
                                      isMultiCover ? 'hidden sm:inline-flex' : 'inline-flex'
                                    } shrink-0 rounded-full bg-indigo-600 text-white px-2 py-0.5 text-[10px] font-extrabold`}
                                  >
                                    {row.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                                {row.subtitle}
                                <span className="hidden sm:inline">
                                  {' • '}
                                  <strong className="text-[#0F172A] dark:text-white">
                                    {row.priceLabel}
                                  </strong>
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t border-slate-200/80 dark:border-slate-700/70 sm:border-t-0 shrink-0">
                            <div className="sm:hidden flex items-baseline gap-1.5">
                              <span className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                                {row.priceLabel}
                              </span>
                              <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                                {isMultiCover ? 'કોમ્બો કિંમત' : 'પ્રતિ નંગ'}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={val <= 0}
                                data-testid={`qty_minus_${row.key}`}
                                onClick={() => updateQty(row.key, -1)}
                                aria-label={`${row.title} ઘટાડો`}
                                className="h-11 w-11 rounded-xl border border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span
                                data-testid={`qty_value_${row.key}`}
                                className="w-9 text-center text-base font-extrabold tabular-nums"
                              >
                                {val}
                              </span>
                              <button
                                type="button"
                                disabled={val >= 99}
                                data-testid={`qty_plus_${row.key}`}
                                onClick={() => updateQty(row.key, 1)}
                                aria-label={`${row.title} વધારો`}
                                className="h-11 w-11 rounded-xl bg-[#1E3A8A] hover:bg-[#172554] text-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Auto-Combo Calculation Box */}
                <div
                  data-testid="quick_book_auto_combo_box"
                  className="rounded-3xl bg-[#EFF4FA] dark:bg-[#1E293B] border border-blue-200 dark:border-blue-900/70 p-4 sm:p-5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <span className="flex items-start gap-1.5 min-w-0 text-xs font-extrabold leading-snug text-[#1E3A8A] dark:text-[#93C5FD]">
                      <Package className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>ઓટો કોમ્બો ગણતરી (Maths + Science + SS = 1 Combo)</span>
                    </span>
                    <span className="shrink-0 text-lg font-extrabold text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                      ₹{calc.totalAmount}
                    </span>
                  </div>

                  {calc.totalBookUnits === 0 ? (
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      જ્યારે તમે ગણિત (₹130), વિજ્ઞાન (₹120) અને સા.વિ. (₹100) ત્રણેય બુક લેશો ત્યારે તે આપમેળે 1 કોમ્બો (₹{QUICK_BOOK_PRICES.comboPack}) બની જશે — જેમાં ફ્રી કુરિયર + ગુજરાતી બુકલેટ ફ્રી + એપ એક્સેસ ફ્રી મળશે!
                    </p>
                  ) : (
                    <div className="text-xs space-y-1 text-[#334155] dark:text-[#CBD5E1]">
                      {calc.autoComboCount > 0 && (
                        <p className="font-bold text-[#047857] dark:text-[#6EE7B7]">
                          ✓ {calc.autoComboCount} ઓટો કોમ્બો બન્યા (ગણિત + વિજ્ઞાન + સા.વિ.)
                        </p>
                      )}
                      {calc.totalCombos > 0 && (
                        <>
                          <p>
                            • કુલ કોમ્બો સેટ: {calc.totalCombos} × ₹{QUICK_BOOK_PRICES.comboPack} = ₹{calc.comboSubtotal}
                          </p>
                          <div className="mt-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7] space-y-0.5">
                            <p>🎁 કોમ્બો સાથે ફ્રી લાભ સામેલ:</p>
                            <p>• ફ્રી કુરિયર ડિલિવરી (FREE Courier)</p>
                            <p>• ફ્રી ગુજરાતી વ્યાકરણ બુકલેટ ({calc.freeGujaratiBookletCount} નંગ • ₹{calc.comboPerksValueSavings} ની બચત)</p>
                            <p>• ફ્રી એપ એક્સેસ (FREE App Access)</p>
                          </div>
                        </>
                      )}
                      {calc.remainingMaths > 0 && (
                        <p>
                          • ગણિત બુક: {calc.remainingMaths} × ₹{QUICK_BOOK_PRICES.maths} = ₹{calc.remainingMaths * QUICK_BOOK_PRICES.maths}
                        </p>
                      )}
                      {calc.remainingScience > 0 && (
                        <p>
                          • વિજ્ઞાન બુક: {calc.remainingScience} × ₹{QUICK_BOOK_PRICES.science} = ₹{calc.remainingScience * QUICK_BOOK_PRICES.science}
                        </p>
                      )}
                      {calc.remainingSs > 0 && (
                        <p>
                          • સા.વિ. બુક: {calc.remainingSs} × ₹{QUICK_BOOK_PRICES.social_science} = ₹{calc.remainingSs * QUICK_BOOK_PRICES.social_science}
                        </p>
                      )}
                      {calc.gujaratiVyakaranQty > 0 && (
                        <p>
                          • ગુજરાતી વ્યાકરણ બુકલેટ (અલગ): {calc.gujaratiVyakaranQty} × ₹{QUICK_BOOK_PRICES.vyakaranBooklet} = ₹{calc.vyakaranSubtotal}
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    data-testid="quick_book_next_btn"
                    disabled={calc.totalBookUnits <= 0}
                    onClick={handleProceedToDetails}
                    className="w-full min-h-[50px] rounded-2xl bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-45 shadow cursor-pointer mt-2"
                  >
                    <span>આગળ વધો (Next) • ₹{calc.totalAmount}</span>
                    <ArrowRight className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: DELIVERY FORM & SUBMIT */}
            {checkoutStep === 'details' && (
              <form
                onSubmit={(e) => void handleSubmitCustomerOrder(e)}
                data-testid="quick_book_checkout_step2"
                className="rounded-3xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 sm:p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold">ડિલિવરી વિગતો દાખલ કરો</h2>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('quantities')}
                    className="text-xs font-extrabold text-[#1E3A8A] dark:text-[#93C5FD] hover:underline cursor-pointer"
                  >
                    ← જથ્થો બદલો
                  </button>
                </div>

                {/* Compact Order Summary Strip */}
                <div className="rounded-2xl bg-[#EFF4FA] dark:bg-[#0F172A] p-3 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="font-extrabold">
                        કુલ {calc.totalBookUnits} બુક્સ
                        {calc.totalCombos > 0 ? ` (${calc.totalCombos} કોમ્બો)` : ''}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {[
                          calc.mathsQty > 0 ? `ગણિત: ${calc.mathsQty}` : '',
                          calc.scienceQty > 0 ? `વિજ્ઞાન: ${calc.scienceQty}` : '',
                          calc.ssQty > 0 ? `સા.વિ.: ${calc.ssQty}` : '',
                          calc.gujaratiVyakaranQty > 0 ? `વ્યાકરણ બુકલેટ: ${calc.gujaratiVyakaranQty}` : '',
                          calc.comboQty > 0 ? `કોમ્બો: ${calc.comboQty}` : '',
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    </div>
                    <span className="text-base font-extrabold text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                      ₹{calc.totalAmount}
                    </span>
                  </div>
                  {calc.totalCombos > 0 && (
                    <p className="text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7]">
                      🎁 ફ્રી કુરિયર + {calc.freeGujaratiBookletCount} ફ્રી ગુજરાતી બુકલેટ + ફ્રી એપ એક્સેસ સામેલ
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="order-customer-name"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      નામ (Full Name) *
                    </label>
                    <input
                      id="order-customer-name"
                      data-testid="order_input_name"
                      type="text"
                      required
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="તમારું પૂરું નામ લખો"
                      className="w-full h-12 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3.5 text-sm font-semibold outline-none focus:border-[#1E3A8A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-mobile-number"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      મોબાઇલ નંબર (10 અંક) *
                    </label>
                    <div className="flex items-center rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] overflow-hidden focus-within:border-[#1E3A8A]">
                      <span className="px-3 text-sm font-extrabold text-slate-500 border-r border-[#CBD5E1] dark:border-[#334155]">
                        +91
                      </span>
                      <input
                        id="order-mobile-number"
                        data-testid="order_input_mobile"
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={13}
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(normalizeIndianMobile10(e.target.value))}
                        placeholder="9099592283"
                        className="flex-1 h-12 bg-transparent px-3 text-sm font-semibold outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-address"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      સંપૂર્ણ સરનામું (Address) *
                    </label>
                    <textarea
                      id="order-address"
                      data-testid="order_input_address"
                      required
                      rows={3}
                      maxLength={350}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="ઘર નં., શેરી/સોસાયટી, ગામ/શહેર, તાલુકો, જિલ્લો"
                      className="w-full rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] p-3 text-sm font-semibold outline-none focus:border-[#1E3A8A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-pincode"
                      className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      પિનકોડ (Pincode - 6 અંક) *
                    </label>
                    <input
                      id="order-pincode"
                      data-testid="order_input_pincode"
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="360001"
                      className="w-full h-12 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] px-3.5 text-sm font-semibold outline-none focus:border-[#1E3A8A] tabular-nums"
                    />
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 p-3 text-xs font-bold text-red-700 dark:text-red-300"
                  >
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="quick_book_submit_order_btn"
                  className="w-full min-h-[52px] rounded-2xl bg-[#047857] hover:bg-[#065F46] text-white text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 disabled:opacity-60 shadow-md cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                  <span>{isSubmitting ? 'ઓર્ડર સેવ થઈ રહ્યો છે...' : `ઓર્ડર કરો (WhatsApp) • ₹${calc.totalAmount}`}</span>
                </button>
              </form>
            )}

            {/* STEP 3: ORDER CONFIRMATION */}
            {checkoutStep === 'submitted' && submittedSummary && (
              <div
                data-testid="quick_book_order_success_card"
                className="rounded-3xl bg-white dark:bg-[#1E293B] border border-emerald-300 dark:border-emerald-800 p-5 sm:p-6 text-center space-y-4 shadow-md"
              >
                <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-[#047857] dark:text-[#6EE7B7] flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                    તમારો ઓર્ડર નોંધાઈ ગયો છે!
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    ઓર્ડર ID: <strong className="font-mono">{submittedSummary.orderId}</strong> • કુલ રકમ:{' '}
                    <strong>₹{submittedSummary.totalAmount}</strong>
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1] pt-1">
                    નીચેનું બટન દબાવીને WhatsApp માં Send પર ક્લિક કરો જેથી તમારો ઓર્ડર મેસેજ તરત મળી જાય.
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    data-testid="quick_book_whatsapp_retry_btn"
                    onClick={() => launchExternalUrl(submittedSummary.whatsappHref)}
                    className="w-full min-h-[50px] rounded-2xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="h-4.5 w-4.5" />
                    <span>WhatsApp પર મેસેજ મોકલો</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedSummary(null);
                      setCheckoutStep('quantities');
                      setActiveView('demos');
                    }}
                    className="w-full min-h-[46px] rounded-2xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-extrabold cursor-pointer"
                  >
                    ડેમો બુક્સ પર પાછા જાઓ
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <QuickBookPdfModal
        book={previewBook}
        isSharing={Boolean(previewBook && sharingBookId === previewBook.id)}
        onClose={() => setPreviewBook(null)}
        onShare={(b) => void handleShareDemoPdf(b)}
        onOrderBook={(b) => handleOpenOrderForBook(b)}
      />
    </div>
  );
};
