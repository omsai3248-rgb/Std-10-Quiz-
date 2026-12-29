import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, RotateCcw, TrendingUp } from 'lucide-react';
import type { BookOrder, BookStockInventory } from '../types/models';

type SubjectKey = 'maths' | 'science' | 'social_science';
type SalesBasis = 'all' | 'done';

interface SubjectPricingDraft {
  costPrice: string;
  profitPercent: string;
}

type PricingDraftMap = Record<SubjectKey, SubjectPricingDraft>;

interface SubjectMeta {
  key: SubjectKey;
  label: string;
  shortLabel: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  badgeBg: string;
}

const SUBJECTS: SubjectMeta[] = [
  {
    key: 'maths',
    label: 'ગણિત',
    shortLabel: 'ગણિત',
    accentText: 'text-[#1E3A8A] dark:text-[#93C5FD]',
    accentBg: 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20',
    accentBorder: 'border-[#BFDBFE] dark:border-[#1D4ED8]/40',
    badgeBg: 'bg-[#DBEAFE] dark:bg-[#1E3A8A]/45 text-[#1E3A8A] dark:text-[#BFDBFE]',
  },
  {
    key: 'science',
    label: 'વિજ્ઞાન',
    shortLabel: 'વિજ્ઞાન',
    accentText: 'text-[#047857] dark:text-[#6EE7B7]',
    accentBg: 'bg-[#ECFDF5] dark:bg-[#064E3B]/25',
    accentBorder: 'border-[#A7F3D0] dark:border-[#047857]/40',
    badgeBg: 'bg-[#D1FAE5] dark:bg-[#064E3B]/55 text-[#047857] dark:text-[#A7F3D0]',
  },
  {
    key: 'social_science',
    label: 'સામાજિક વિજ્ઞાન',
    shortLabel: 'સામાજિક વિજ્ઞાન',
    accentText: 'text-[#B45309] dark:text-[#FCD34D]',
    accentBg: 'bg-[#FFFBEB] dark:bg-[#78350F]/25',
    accentBorder: 'border-[#FDE68A] dark:border-[#B45309]/40',
    badgeBg: 'bg-[#FEF3C7] dark:bg-[#78350F]/55 text-[#92400E] dark:text-[#FDE68A]',
  },
];

const EMPTY_DRAFTS: PricingDraftMap = {
  maths: { costPrice: '', profitPercent: '' },
  science: { costPrice: '', profitPercent: '' },
  social_science: { costPrice: '', profitPercent: '' },
};

const STORAGE_PREFIX = 'book_hisab_pricing_v1_';

function parseNonNegativeNumber(raw: string, max: number): number {
  const cleaned = raw.trim();
  if (!cleaned) return 0;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(max, num);
}

function sanitizeDecimalInput(raw: string): string {
  // Keep digits and at most one decimal point, max 2 decimal places
  const filtered = raw.replace(/[^0-9.]/g, '');
  const dotIdx = filtered.indexOf('.');
  if (dotIdx === -1) return filtered;
  const intPart = filtered.slice(0, dotIdx);
  const fracPart = filtered.slice(dotIdx + 1).replace(/\./g, '').slice(0, 2);
  return `${intPart}.${fracPart}`;
}

function loadPricingDrafts(scopeKey: string): PricingDraftMap {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${scopeKey}`);
    if (!raw) return { ...EMPTY_DRAFTS };
    const parsed = JSON.parse(raw) as Partial<PricingDraftMap>;
    const pick = (key: SubjectKey): SubjectPricingDraft => ({
      costPrice: typeof parsed?.[key]?.costPrice === 'string' ? parsed[key]!.costPrice : '',
      profitPercent:
        typeof parsed?.[key]?.profitPercent === 'string' ? parsed[key]!.profitPercent : '',
    });
    return {
      maths: pick('maths'),
      science: pick('science'),
      social_science: pick('social_science'),
    };
  } catch {
    return { ...EMPTY_DRAFTS };
  }
}

function savePricingDrafts(scopeKey: string, drafts: PricingDraftMap): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${scopeKey}`, JSON.stringify(drafts));
  } catch {
    // Ignore storage quota or privacy-mode errors safely
  }
}

function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  const rounded = Math.round(amount * 100) / 100;
  const hasDecimals = Math.abs(rounded - Math.round(rounded)) > 0.001;
  try {
    return `₹${rounded.toLocaleString('en-IN', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    })}`;
  } catch {
    return `₹${hasDecimals ? rounded.toFixed(2) : Math.round(rounded)}`;
  }
}

function formatQty(qty: number): string {
  try {
    return Math.round(qty).toLocaleString('en-IN');
  } catch {
    return String(Math.round(qty));
  }
}

function formatPercent(pct: number): string {
  const rounded = Math.round(pct * 100) / 100;
  return `${rounded}%`;
}

interface BookHisabProfitCardProps {
  orders: BookOrder[];
  stock: BookStockInventory;
  scopeKey: string;
  scopeLabel: string;
}

export const BookHisabProfitCard: React.FC<BookHisabProfitCardProps> = ({
  orders,
  stock,
  scopeKey,
  scopeLabel,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [salesBasis, setSalesBasis] = useState<SalesBasis>('all');
  const [drafts, setDrafts] = useState<PricingDraftMap>(() => loadPricingDrafts(scopeKey));

  // Reload saved pricing whenever admin scope switches
  useEffect(() => {
    setDrafts(loadPricingDrafts(scopeKey));
  }, [scopeKey]);

  const handleFieldChange = (
    subject: SubjectKey,
    field: keyof SubjectPricingDraft,
    rawValue: string
  ) => {
    let cleaned = sanitizeDecimalInput(rawValue);
    if (field === 'profitPercent' && cleaned !== '' && Number(cleaned) > 100) {
      cleaned = '100';
    }
    if (field === 'costPrice' && cleaned !== '' && Number(cleaned) > 100000) {
      cleaned = '100000';
    }
    setDrafts((prev) => {
      const next: PricingDraftMap = {
        ...prev,
        [subject]: {
          ...prev[subject],
          [field]: cleaned,
        },
      };
      savePricingDrafts(scopeKey, next);
      return next;
    });
  };

  const handleReset = () => {
    const reset: PricingDraftMap = {
      maths: { costPrice: '', profitPercent: '' },
      science: { costPrice: '', profitPercent: '' },
      social_science: { costPrice: '', profitPercent: '' },
    };
    setDrafts(reset);
    savePricingDrafts(scopeKey, reset);
  };

  const hasAnyInput =
    drafts.maths.costPrice !== '' ||
    drafts.maths.profitPercent !== '' ||
    drafts.science.costPrice !== '' ||
    drafts.science.profitPercent !== '' ||
    drafts.social_science.costPrice !== '' ||
    drafts.social_science.profitPercent !== '';

  // Compute stock cost price + per-book profit estimates
  const costRows = useMemo(() => {
    return SUBJECTS.map((meta) => {
      const totalBooks = Math.max(0, Math.round(stock[meta.key] || 0));
      const costPrice = parseNonNegativeNumber(drafts[meta.key].costPrice, 100000);
      const profitPercent = parseNonNegativeNumber(drafts[meta.key].profitPercent, 100);
      const totalCostPrice = totalBooks * costPrice;
      const profitPerBook = costPrice * (profitPercent / 100);
      const estimatedStockProfit = totalBooks * profitPerBook;
      return {
        meta,
        totalBooks,
        costPrice,
        profitPercent,
        totalCostPrice,
        profitPerBook,
        estimatedStockProfit,
      };
    });
  }, [drafts, stock]);

  const totalsCost = useMemo(() => {
    let totalBooks = 0;
    let totalCostPrice = 0;
    let estimatedStockProfit = 0;
    for (const r of costRows) {
      totalBooks += r.totalBooks;
      totalCostPrice += r.totalCostPrice;
      estimatedStockProfit += r.estimatedStockProfit;
    }
    return { totalBooks, totalCostPrice, estimatedStockProfit };
  }, [costRows]);

  // Compute actual sold revenue & profit per subject from real orders
  const salesProfit = useMemo(() => {
    const basisOrders =
      salesBasis === 'done' ? orders.filter((o) => o.paymentStatus === 'done') : orders;

    const directQty: Record<SubjectKey, number> = {
      maths: 0,
      science: 0,
      social_science: 0,
    };
    const directRev: Record<SubjectKey, number> = {
      maths: 0,
      science: 0,
      social_science: 0,
    };
    const doneRev: Record<SubjectKey, number> = {
      maths: 0,
      science: 0,
      social_science: 0,
    };
    const pendingRev: Record<SubjectKey, number> = {
      maths: 0,
      science: 0,
      social_science: 0,
    };

    let comboQty = 0;
    let comboOrderCount = 0;
    let comboRev = 0;

    for (const order of basisOrders) {
      const qty = Math.max(0, Math.round(Number(order.quantity) || 0));
      const unitPrice = Math.max(0, Math.round(Number(order.unitPrice) || 0));
      const amount = Number.isFinite(order.totalAmount)
        ? Math.max(0, order.totalAmount)
        : unitPrice * qty;
      const isDone = order.paymentStatus === 'done';

      if (order.subject === 'combo') {
        comboOrderCount += 1;
        comboQty += qty;
        comboRev += amount;
        const share = amount / 3;
        (['maths', 'science', 'social_science'] as SubjectKey[]).forEach((k) => {
          if (isDone) doneRev[k] += share;
          else pendingRev[k] += share;
        });
      } else {
        const key = order.subject;
        directQty[key] += qty;
        directRev[key] += amount;
        if (isDone) doneRev[key] += amount;
        else pendingRev[key] += amount;
      }
    }

    const comboSharePerSubject = comboRev / 3;

    const subjectRows = SUBJECTS.map((meta) => {
      const pct = parseNonNegativeNumber(drafts[meta.key].profitPercent, 100);
      const totalSoldQty = directQty[meta.key] + comboQty;
      const totalRevenue = directRev[meta.key] + comboSharePerSubject;
      const profit = totalRevenue * (pct / 100);
      const doneProfit = doneRev[meta.key] * (pct / 100);
      const pendingProfit = pendingRev[meta.key] * (pct / 100);
      return {
        meta,
        pct,
        directQty: directQty[meta.key],
        comboQty,
        totalSoldQty,
        directRev: directRev[meta.key],
        comboShareRev: comboSharePerSubject,
        totalRevenue,
        profit,
        doneProfit,
        pendingProfit,
      };
    });

    const totalRevenue = subjectRows.reduce((sum, r) => sum + r.totalRevenue, 0);
    const totalProfit = subjectRows.reduce((sum, r) => sum + r.profit, 0);
    const totalDoneProfit = subjectRows.reduce((sum, r) => sum + r.doneProfit, 0);
    const totalPendingProfit = subjectRows.reduce((sum, r) => sum + r.pendingProfit, 0);

    return {
      basisOrderCount: basisOrders.length,
      comboOrderCount,
      comboQty,
      comboRev,
      subjectRows,
      totalRevenue,
      totalProfit,
      totalDoneProfit,
      totalPendingProfit,
    };
  }, [orders, salesBasis, drafts]);

  return (
    <div
      data-testid="book_profit_card"
      className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 shadow-xs space-y-4"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          data-testid="book_profit_toggle_btn"
          onClick={() => setIsExpanded((v) => !v)}
          className="flex-1 min-h-[44px] flex items-center gap-2 text-left cursor-pointer min-w-0"
          aria-expanded={isExpanded}
        >
          <span className="h-9 w-9 rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#047857]/50 flex items-center justify-center shrink-0">
            <Calculator className="h-4 w-4 text-[#047857] dark:text-[#6EE7B7]" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
              પડતર કિંમત અને નફાનો હિસાબ
            </h3>
            <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8] truncate tabular-nums">
              {scopeLabel} · કુલ પડતર {formatInr(totalsCost.totalCostPrice)} · નફો{' '}
              <span className="text-[#047857] dark:text-[#34D399]">
                {formatInr(salesProfit.totalProfit)}
              </span>
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasAnyInput && isExpanded && (
            <button
              type="button"
              data-testid="book_profit_reset_btn"
              onClick={handleReset}
              className="min-h-[40px] px-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 border border-[#E2E8F0] dark:border-[#334155] text-[11px] font-extrabold text-[#64748B] dark:text-[#94A3B8] inline-flex items-center gap-1 cursor-pointer"
              aria-label="ભાવ અને ટકાવારી રીસેટ કરો"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>રીસેટ</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-slate-800 flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] cursor-pointer"
            aria-label={isExpanded ? 'બંધ કરો' : 'ખોલો'}
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-4 pt-3 border-t border-[#F1F5F9] dark:border-[#334155]">
          {/* Section 1: Cost Price & Profit % Inputs for all 3 books */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#334155] dark:text-[#CBD5E1]">
                ૧. ત્રણેય બુકનો ભાવ (પડતર) અને નફાની ટકાવારી (%)
              </p>
              <span className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                ઓટો સેવ થાય છે
              </span>
            </div>

            <div className="space-y-2.5">
              {costRows.map((row) => (
                <div
                  key={row.meta.key}
                  data-testid={`book_cost_row_${row.meta.key}`}
                  className={`rounded-xl border ${row.meta.accentBorder} ${row.meta.accentBg} p-3 space-y-2.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-extrabold ${row.meta.accentText}`}>
                      {row.meta.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums ${row.meta.badgeBg}`}
                    >
                      કુલ બુક: {formatQty(row.totalBooks)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor={`book-cost-${row.meta.key}`}
                        className="block text-[11px] font-bold text-[#475569] dark:text-[#CBD5E1] mb-1"
                      >
                        એક બુકનો ભાવ (₹)
                      </label>
                      <input
                        id={`book-cost-${row.meta.key}`}
                        data-testid={`book_cost_input_${row.meta.key}`}
                        type="text"
                        inputMode="decimal"
                        value={drafts[row.meta.key].costPrice}
                        onChange={(e) =>
                          handleFieldChange(row.meta.key, 'costPrice', e.target.value)
                        }
                        placeholder="દા.ત. 60"
                        className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] tabular-nums outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`book-pct-${row.meta.key}`}
                        className="block text-[11px] font-bold text-[#475569] dark:text-[#CBD5E1] mb-1"
                      >
                        નફાની ટકાવારી (%)
                      </label>
                      <input
                        id={`book-pct-${row.meta.key}`}
                        data-testid={`book_profit_pct_${row.meta.key}`}
                        type="text"
                        inputMode="decimal"
                        value={drafts[row.meta.key].profitPercent}
                        onChange={(e) =>
                          handleFieldChange(row.meta.key, 'profitPercent', e.target.value)
                        }
                        placeholder="દા.ત. 15"
                        className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] tabular-nums outline-none focus:border-[#047857]"
                      />
                    </div>
                  </div>

                  {/* Per-subject calculated cost price & per-book profit */}
                  <div className="grid grid-cols-2 gap-2 pt-0.5 text-[11px] tabular-nums">
                    <div className="rounded-lg bg-white/85 dark:bg-[#0F172A]/75 border border-[#E2E8F0]/80 dark:border-[#334155]/80 px-2.5 py-2">
                      <p className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                        પડતર કિંમત (કુલ × ભાવ)
                      </p>
                      <p
                        data-testid={`book_total_cost_${row.meta.key}`}
                        className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5"
                      >
                        {formatInr(row.totalCostPrice)}
                      </p>
                      <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {formatQty(row.totalBooks)} × {formatInr(row.costPrice)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-white/85 dark:bg-[#0F172A]/75 border border-[#E2E8F0]/80 dark:border-[#334155]/80 px-2.5 py-2">
                      <p className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                        ભાવ મુજબ નફો ({formatPercent(row.profitPercent)})
                      </p>
                      <p
                        data-testid={`book_est_profit_${row.meta.key}`}
                        className="text-sm font-extrabold text-[#047857] dark:text-[#34D399] mt-0.5"
                      >
                        {formatInr(row.estimatedStockProfit)}
                      </p>
                      <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        1 બુક: {formatInr(row.profitPerBook)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Combined Cost Summary Row */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div
                data-testid="book_grand_cost_price"
                className="rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] px-3 py-2.5 text-center tabular-nums"
              >
                <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  કુલ પડતર કિંમત (3 વિષય)
                </p>
                <p className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                  {formatInr(totalsCost.totalCostPrice)}
                </p>
                <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  કુલ {formatQty(totalsCost.totalBooks)} બુક
                </p>
              </div>

              <div
                data-testid="book_grand_est_profit"
                className="rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/35 border border-[#A7F3D0] dark:border-[#047857]/50 px-3 py-2.5 text-center tabular-nums"
              >
                <p className="text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7]">
                  અંદાજિત કુલ નફો (સ્ટોક)
                </p>
                <p className="text-base sm:text-lg font-extrabold text-[#047857] dark:text-[#34D399] mt-0.5">
                  {formatInr(totalsCost.estimatedStockProfit)}
                </p>
                <p className="text-[10px] font-semibold text-[#047857]/80 dark:text-[#6EE7B7]/80">
                  પડતર ભાવ × ટકાવારી
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Actual Sales Profit per Subject */}
          <div
            data-testid="book_profit_summary_card"
            className="space-y-3 pt-3.5 border-t border-[#E2E8F0] dark:border-[#334155]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-[#047857] dark:text-[#34D399] shrink-0" />
                <p className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  ૨. વેચાણમાંથી વિષય મુજબ અલગ પ્રોફિટ
                </p>
              </div>

              <div className="inline-flex rounded-full bg-[#F1F5F9] dark:bg-[#0F172A] p-0.5 border border-[#E2E8F0] dark:border-[#334155] self-start sm:self-auto">
                <button
                  type="button"
                  data-testid="book_profit_basis_all"
                  onClick={() => setSalesBasis('all')}
                  className={`min-h-[34px] px-3 rounded-full text-[11px] font-extrabold transition-colors cursor-pointer ${
                    salesBasis === 'all'
                      ? 'bg-[#1E3A8A] text-white shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  બધા ઓર્ડર
                </button>
                <button
                  type="button"
                  data-testid="book_profit_basis_done"
                  onClick={() => setSalesBasis('done')}
                  className={`min-h-[34px] px-3 rounded-full text-[11px] font-extrabold transition-colors cursor-pointer ${
                    salesBasis === 'done'
                      ? 'bg-[#047857] text-white shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  Done (મળી ગયા)
                </button>
              </div>
            </div>

            {!hasAnyInput && (
              <p className="rounded-xl bg-[#FEF3C7]/80 dark:bg-[#451A03]/60 border border-[#F59E0B]/30 px-3 py-2 text-[11px] font-bold text-[#92400E] dark:text-[#FDE68A]">
                ઉપર દરેક વિષયનો ભાવ (₹) અને નફાની ટકાવારી (%) નાખો — નીચે વેચાણ રકમમાંથી વિષય મુજબ અલગ પ્રોફિટ તરત દેખાશે.
              </p>
            )}

            <div className="space-y-2">
              {salesProfit.subjectRows.map((sr) => (
                <div
                  key={sr.meta.key}
                  data-testid={`book_sold_profit_row_${sr.meta.key}`}
                  className="rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-3 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-sm font-extrabold ${sr.meta.accentText}`}>
                        {sr.meta.label}
                      </span>
                      <span className="rounded-full bg-[#E2E8F0] dark:bg-[#334155] px-2 py-0.5 text-[10px] font-extrabold text-[#334155] dark:text-[#CBD5E1] tabular-nums">
                        {formatPercent(sr.pct)}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                      વેચાણ: {formatQty(sr.totalSoldQty)} બુક
                      {sr.comboQty > 0 ? ` (${formatQty(sr.directQty)} + ${formatQty(sr.comboQty)} કોમ્બો)` : ''}
                    </p>
                    <p className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1] tabular-nums">
                      વેચાણ રકમ: {formatInr(sr.totalRevenue)}
                      {salesBasis === 'all' && sr.pendingProfit > 0.009 && (
                        <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                          {' '}
                          · Done {formatInr(sr.doneProfit)} / બાકી {formatInr(sr.pendingProfit)}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                      પ્રોફિટ
                    </p>
                    <p
                      data-testid={`book_sold_profit_value_${sr.meta.key}`}
                      className="text-base sm:text-lg font-extrabold text-[#047857] dark:text-[#34D399]"
                    >
                      {formatInr(sr.profit)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {salesProfit.comboOrderCount > 0 && (
              <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8] leading-relaxed px-1">
                * નોંધ: કોમ્બો ઓર્ડર ({formatQty(salesProfit.comboOrderCount)} ઓર્ડર,{' '}
                {formatInr(salesProfit.comboRev)}) ની રકમ ત્રણેય વિષયમાં સરખે ભાગે (1/3) ઉમેરેલ છે, જેથી કુલ વેચાણ પૂરેપૂરું મેળ ખાય.
              </p>
            )}

            {/* Total Actual Profit Highlight Banner */}
            <div
              data-testid="book_sold_total_profit_banner"
              className="rounded-2xl bg-gradient-to-r from-[#047857] to-[#059669] dark:from-[#065F46] dark:to-[#047857] text-white p-3.5 flex items-center justify-between gap-3 shadow-sm"
            >
              <div className="min-w-0 tabular-nums">
                <p className="text-[11px] font-bold text-emerald-100">
                  કુલ પ્રોફિટ ({salesBasis === 'done' ? 'Done ઓર્ડર' : 'બધા વેચાણ'})
                </p>
                <p className="text-xs font-semibold text-emerald-50/90 mt-0.5">
                  કુલ વેચાણ: {formatInr(salesProfit.totalRevenue)} ({salesProfit.basisOrderCount}{' '}
                  ઓર્ડર)
                </p>
                {salesBasis === 'all' && salesProfit.totalPendingProfit > 0.009 && (
                  <p className="text-[10px] font-semibold text-emerald-100/90 mt-0.5">
                    Done નફો: {formatInr(salesProfit.totalDoneProfit)} · બાકી નફો:{' '}
                    {formatInr(salesProfit.totalPendingProfit)}
                  </p>
                )}
              </div>
              <p
                data-testid="book_sold_total_profit_value"
                className="text-xl sm:text-2xl font-extrabold tabular-nums shrink-0"
              >
                {formatInr(salesProfit.totalProfit)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
