import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, List, RotateCcw, TrendingUp } from 'lucide-react';
import type { BookOrder, BookStockInventory } from '../types/models';
import { formatBookOrderDate, getBookSubjectLabel } from '../utils/bookOrderExport';
import {
  BookHisabExpensesSection,
  loadBookExpenses,
  saveBookExpenses,
  type BookExpenseItem,
} from './BookHisabExpensesSection';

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

const SUBJECT_KEYS: SubjectKey[] = ['maths', 'science', 'social_science'];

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
    shortLabel: 'સા.વિ.',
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
  const isNegative = amount < -0.004;
  const abs = Math.abs(Math.round(amount * 100) / 100);
  const hasDecimals = Math.abs(abs - Math.round(abs)) > 0.001;
  const prefix = isNegative ? '-₹' : '₹';
  try {
    return `${prefix}${abs.toLocaleString('en-IN', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: hasDecimals ? 2 : 0,
    })}`;
  } catch {
    return `${prefix}${hasDecimals ? abs.toFixed(2) : Math.round(abs)}`;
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

interface OrderProfitBreakdown {
  order: BookOrder;
  qty: number;
  soldAmount: number;
  costAmount: number;
  netMargin: number;
  subjectProfits: Record<SubjectKey, number>;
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
  const [showOrderBreakdown, setShowOrderBreakdown] = useState(false);
  const [drafts, setDrafts] = useState<PricingDraftMap>(() => loadPricingDrafts(scopeKey));
  const [expenses, setExpenses] = useState<BookExpenseItem[]>(() => loadBookExpenses(scopeKey));

  // Reload saved pricing & expenses whenever admin scope switches
  useEffect(() => {
    setDrafts(loadPricingDrafts(scopeKey));
    setExpenses(loadBookExpenses(scopeKey));
  }, [scopeKey]);

  const handleAddExpense = (title: string, amount: number) => {
    const newItem: BookExpenseItem = {
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title,
      amount,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => {
      const next = [newItem, ...prev];
      saveBookExpenses(scopeKey, next);
      return next;
    });
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveBookExpenses(scopeKey, next);
      return next;
    });
  };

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

  const hasAnyCost =
    drafts.maths.costPrice !== '' ||
    drafts.science.costPrice !== '' ||
    drafts.social_science.costPrice !== '';

  const hasAnyPercent =
    drafts.maths.profitPercent !== '' ||
    drafts.science.profitPercent !== '' ||
    drafts.social_science.profitPercent !== '';

  const hasAnyInput = hasAnyCost || hasAnyPercent;

  const costBySubject = useMemo<Record<SubjectKey, number>>(
    () => ({
      maths: parseNonNegativeNumber(drafts.maths.costPrice, 100000),
      science: parseNonNegativeNumber(drafts.science.costPrice, 100000),
      social_science: parseNonNegativeNumber(drafts.social_science.costPrice, 100000),
    }),
    [drafts]
  );

  const pctBySubject = useMemo<Record<SubjectKey, number>>(
    () => ({
      maths: parseNonNegativeNumber(drafts.maths.profitPercent, 100),
      science: parseNonNegativeNumber(drafts.science.profitPercent, 100),
      social_science: parseNonNegativeNumber(drafts.social_science.profitPercent, 100),
    }),
    [drafts]
  );

  const comboUnitCost =
    costBySubject.maths + costBySubject.science + costBySubject.social_science;
  const totalPctSum =
    Math.round((pctBySubject.maths + pctBySubject.science + pctBySubject.social_science) * 100) /
    100;

  // Total expenses & combo-% share deducted from each subject's profit
  const expenseStats = useMemo(() => {
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
    const expenseBySubject: Record<SubjectKey, number> = {
      maths: totalExpenses * (pctBySubject.maths / 100),
      science: totalExpenses * (pctBySubject.science / 100),
      social_science: totalExpenses * (pctBySubject.social_science / 100),
    };
    const totalAllocatedExpense =
      expenseBySubject.maths + expenseBySubject.science + expenseBySubject.social_science;
    const unallocatedExpense = totalExpenses - totalAllocatedExpense;
    return { totalExpenses, expenseBySubject, totalAllocatedExpense, unallocatedExpense };
  }, [expenses, pctBySubject]);

  // Compute actual profit from the REAL sold orders list:
  // For each order:
  //   netMargin = soldAmount - actualCostPriceOfSoldBooks
  //   - For 'combo' orders: cost = qty * (costMaths + costScience + costSocial)
  //     and each subject's profit += netMargin * (subjectPct / 100)
  //   - For single-subject orders: cost = qty * cost[subject]
  //     and that subject's profit += FULL netMargin (100% of sold - cost)
  const salesProfit = useMemo(() => {
    const basisOrders =
      salesBasis === 'done' ? orders.filter((o) => o.paymentStatus === 'done') : orders;

    const directQty: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };
    const directSold: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };
    const directCost: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };
    const directNet: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };
    const directProfit: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };

    const comboProfit: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };
    const doneProfit: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };
    const pendingProfit: Record<SubjectKey, number> = { maths: 0, science: 0, social_science: 0 };

    let totalSoldRevenue = 0;
    let totalSoldCost = 0;
    let totalNetMargin = 0;
    let totalDoneNetMargin = 0;
    let totalPendingNetMargin = 0;

    let comboOrderCount = 0;
    let comboQty = 0;
    let comboSold = 0;
    let comboCost = 0;
    let comboNet = 0;

    const orderBreakdowns: OrderProfitBreakdown[] = [];

    for (const order of basisOrders) {
      const qty = Math.max(0, Math.round(Number(order.quantity) || 0));
      const unitPrice = Math.max(0, Math.round(Number(order.unitPrice) || 0));
      const soldAmount = Number.isFinite(order.totalAmount)
        ? Math.max(0, order.totalAmount)
        : unitPrice * qty;
      const isDone = order.paymentStatus === 'done';

      const subjectProfits: Record<SubjectKey, number> = {
        maths: 0,
        science: 0,
        social_science: 0,
      };
      let costAmount = 0;

      if (order.subject === 'combo') {
        costAmount = qty * comboUnitCost;
        const netMargin = soldAmount - costAmount;

        comboOrderCount += 1;
        comboQty += qty;
        comboSold += soldAmount;
        comboCost += costAmount;
        comboNet += netMargin;

        for (const k of SUBJECT_KEYS) {
          const share = netMargin * (pctBySubject[k] / 100);
          subjectProfits[k] = share;
          comboProfit[k] += share;
          if (isDone) doneProfit[k] += share;
          else pendingProfit[k] += share;
        }

        totalSoldRevenue += soldAmount;
        totalSoldCost += costAmount;
        totalNetMargin += netMargin;
        if (isDone) totalDoneNetMargin += netMargin;
        else totalPendingNetMargin += netMargin;

        orderBreakdowns.push({ order, qty, soldAmount, costAmount, netMargin, subjectProfits });
      } else {
        const key = order.subject;
        costAmount = qty * costBySubject[key];
        const netMargin = soldAmount - costAmount;
        // Single-subject sale: 100% of (soldAmount - costAmount) goes to that subject's profit
        const share = netMargin;

        directQty[key] += qty;
        directSold[key] += soldAmount;
        directCost[key] += costAmount;
        directNet[key] += netMargin;
        directProfit[key] += share;
        subjectProfits[key] = share;

        if (isDone) doneProfit[key] += share;
        else pendingProfit[key] += share;

        totalSoldRevenue += soldAmount;
        totalSoldCost += costAmount;
        totalNetMargin += netMargin;
        if (isDone) totalDoneNetMargin += netMargin;
        else totalPendingNetMargin += netMargin;

        orderBreakdowns.push({ order, qty, soldAmount, costAmount, netMargin, subjectProfits });
      }
    }

    const subjectRows = SUBJECTS.map((meta) => {
      const k = meta.key;
      const grossProfit = directProfit[k] + comboProfit[k];
      const expenseShare = expenseStats.expenseBySubject[k];
      const netProfit = grossProfit - expenseShare;
      return {
        meta,
        pct: pctBySubject[k],
        unitCost: costBySubject[k],
        directQty: directQty[k],
        comboQty,
        totalSoldQty: directQty[k] + comboQty,
        directSold: directSold[k],
        directCost: directCost[k],
        directNet: directNet[k],
        directProfit: directProfit[k],
        comboProfit: comboProfit[k],
        grossProfit,
        expenseShare,
        totalProfit: netProfit,
        doneProfit: doneProfit[k],
        pendingProfit: pendingProfit[k],
      };
    });

    const totalGrossAllocatedProfit = subjectRows.reduce((sum, r) => sum + r.grossProfit, 0);
    const totalAllocatedProfit = subjectRows.reduce((sum, r) => sum + r.totalProfit, 0);
    const totalDoneProfit = subjectRows.reduce((sum, r) => sum + r.doneProfit, 0);
    const totalPendingProfit = subjectRows.reduce((sum, r) => sum + r.pendingProfit, 0);
    const unallocatedNetMargin = totalNetMargin - totalGrossAllocatedProfit;
    const totalNetAfterAllExpenses = totalNetMargin - expenseStats.totalExpenses;

    return {
      basisOrderCount: basisOrders.length,
      totalSoldRevenue,
      totalSoldCost,
      totalNetMargin,
      totalNetAfterAllExpenses,
      totalDoneNetMargin,
      totalPendingNetMargin,
      comboOrderCount,
      comboQty,
      comboSold,
      comboCost,
      comboNet,
      subjectRows,
      totalGrossAllocatedProfit,
      totalAllocatedProfit,
      totalDoneProfit,
      totalPendingProfit,
      unallocatedNetMargin,
      orderBreakdowns,
    };
  }, [orders, salesBasis, costBySubject, pctBySubject, comboUnitCost, expenseStats]);

  // Stock cost price summary (total stock books * per-book cost price)
  const costRows = useMemo(() => {
    return SUBJECTS.map((meta) => {
      const totalBooks = Math.max(0, Math.round(stock[meta.key] || 0));
      const costPrice = costBySubject[meta.key];
      const profitPercent = pctBySubject[meta.key];
      const totalCostPrice = totalBooks * costPrice;
      const soldRow = salesProfit.subjectRows.find((r) => r.meta.key === meta.key);
      return {
        meta,
        totalBooks,
        costPrice,
        profitPercent,
        totalCostPrice,
        actualSoldProfit: soldRow?.totalProfit ?? 0,
        expenseShare: soldRow?.expenseShare ?? 0,
      };
    });
  }, [stock, costBySubject, pctBySubject, salesProfit.subjectRows]);

  const totalsCost = useMemo(() => {
    let totalBooks = 0;
    let totalCostPrice = 0;
    for (const r of costRows) {
      totalBooks += r.totalBooks;
      totalCostPrice += r.totalCostPrice;
    }
    return { totalBooks, totalCostPrice };
  }, [costRows]);

  const hasAnySingleOrder =
    salesProfit.subjectRows.some((r) => r.directQty > 0);
  const headerProfitPreview =
    hasAnyPercent || hasAnySingleOrder
      ? salesProfit.totalAllocatedProfit
      : salesProfit.totalNetAfterAllExpenses;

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
              {scopeLabel} · ખર્ચ{' '}
              <span className="text-[#DC2626] dark:text-[#FCA5A5]">
                {formatInr(expenseStats.totalExpenses)}
              </span>{' '}
              · ચોખ્ખો નફો{' '}
              <span
                className={
                  headerProfitPreview < 0
                    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                    : 'text-[#047857] dark:text-[#34D399]'
                }
              >
                {formatInr(headerProfitPreview)}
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
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs font-extrabold text-[#334155] dark:text-[#CBD5E1]">
                ૧. ત્રણેય બુકની પડતર કિંમત અને નફાના ટકા (%)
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
                        એક બુકનો પડતર ભાવ (₹)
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
                        કોમ્બો નફાના ટકા (%)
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
                        placeholder="દા.ત. 30"
                        className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] tabular-nums outline-none focus:border-[#047857]"
                      />
                    </div>
                  </div>

                  {/* Per-subject stock cost price & actual sold profit preview */}
                  <div className="grid grid-cols-2 gap-2 pt-0.5 text-[11px] tabular-nums">
                    <div className="rounded-lg bg-white/85 dark:bg-[#0F172A]/75 border border-[#E2E8F0]/80 dark:border-[#334155]/80 px-2.5 py-2">
                      <p className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                        કુલ સ્ટોક પડતર (કુલ × ભાવ)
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
                        {row.expenseShare > 0 ? 'ખર્ચ બાદ ચોખ્ખો નફો' : 'આ વિષયનો કુલ નફો'}
                      </p>
                      <p
                        data-testid={`book_est_profit_${row.meta.key}`}
                        className={`text-sm font-extrabold mt-0.5 ${
                          row.actualSoldProfit < 0
                            ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                            : 'text-[#047857] dark:text-[#34D399]'
                        }`}
                      >
                        {formatInr(row.actualSoldProfit)}
                      </p>
                      <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {row.expenseShare > 0
                          ? `ખર્ચ −${formatInr(row.expenseShare)} બાદ`
                          : `સિંગલ સંપૂર્ણ + કોમ્બો ${formatPercent(row.profitPercent)}`}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Combined Stock Cost Summary Row */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div
                data-testid="book_grand_cost_price"
                className="rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] px-3 py-2.5 text-center tabular-nums"
              >
                <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  કુલ સ્ટોક પડતર (3 વિષય)
                </p>
                <p className="text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                  {formatInr(totalsCost.totalCostPrice)}
                </p>
                <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  કુલ {formatQty(totalsCost.totalBooks)} બુક
                </p>
              </div>

              <div
                data-testid="book_combo_unit_cost"
                className="rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE] dark:border-[#1D4ED8]/50 px-3 py-2.5 text-center tabular-nums"
              >
                <p className="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD]">
                  1 કોમ્બોની પડતર કિંમત
                </p>
                <p className="text-base sm:text-lg font-extrabold text-[#1E3A8A] dark:text-[#BFDBFE] mt-0.5">
                  {formatInr(comboUnitCost)}
                </p>
                <p className="text-[10px] font-semibold text-[#1E3A8A]/80 dark:text-[#93C5FD]/80">
                  {formatInr(costBySubject.maths)} + {formatInr(costBySubject.science)} +{' '}
                  {formatInr(costBySubject.social_science)}
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Add Expenses (deducted per subject by combo %) */}
          <BookHisabExpensesSection
            expenses={expenses}
            totalExpenses={expenseStats.totalExpenses}
            pctBySubject={pctBySubject}
            expenseBySubject={expenseStats.expenseBySubject}
            unallocatedExpense={expenseStats.unallocatedExpense}
            hasAnyPercent={hasAnyPercent}
            onAddExpense={handleAddExpense}
            onDeleteExpense={handleDeleteExpense}
          />

          {/* Section 3: Real Sold Orders Profit (Selling Price − Cost Price → Subject % − Expense Share) */}
          <div
            data-testid="book_profit_summary_card"
            className="space-y-3 pt-3.5 border-t border-[#E2E8F0] dark:border-[#334155]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-[#047857] dark:text-[#34D399] shrink-0" />
                <p className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  ૩. વેચાણ લિસ્ટ પરથી નફો (ખર્ચ બાદ)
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

            {/* Formula Summary Strip: Total Sold − Total Sold Cost − Total Expenses = Net Profit */}
            <div
              data-testid="book_net_margin_strip"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums text-center"
            >
              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] px-2 py-2.5">
                <p className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  કુલ વેચાણ
                </p>
                <p className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] mt-0.5">
                  {formatInr(salesProfit.totalSoldRevenue)}
                </p>
                <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  {salesProfit.basisOrderCount} ઓર્ડર
                </p>
              </div>

              <div className="rounded-xl bg-[#FEF2F2] dark:bg-[#450A0A]/40 border border-[#FECACA] dark:border-[#991B1B]/50 px-2 py-2.5">
                <p className="text-[10px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                  પડતર બાદ
                </p>
                <p className="text-sm sm:text-base font-extrabold text-[#DC2626] dark:text-[#FCA5A5] mt-0.5">
                  -{formatInr(salesProfit.totalSoldCost)}
                </p>
                <p className="text-[10px] font-semibold text-[#B91C1C]/80 dark:text-[#FCA5A5]/80">
                  વેચાયેલ બુક
                </p>
              </div>

              <div
                data-testid="book_strip_total_expenses"
                className="rounded-xl bg-[#FFF7ED] dark:bg-[#431407]/40 border border-[#FED7AA] dark:border-[#9A3412]/50 px-2 py-2.5"
              >
                <p className="text-[10px] font-bold text-[#C2410C] dark:text-[#FDBA74]">
                  કુલ ખર્ચ
                </p>
                <p className="text-sm sm:text-base font-extrabold text-[#EA580C] dark:text-[#FB923C] mt-0.5">
                  -{formatInr(expenseStats.totalExpenses)}
                </p>
                <p className="text-[10px] font-semibold text-[#C2410C]/80 dark:text-[#FDBA74]/80">
                  {expenses.length} એન્ટ્રી
                </p>
              </div>

              <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-[#047857]/60 px-2 py-2.5">
                <p className="text-[10px] font-bold text-[#047857] dark:text-[#6EE7B7]">
                  ચોખ્ખો નફો
                </p>
                <p
                  data-testid="book_net_margin_value"
                  className={`text-sm sm:text-base font-extrabold mt-0.5 ${
                    salesProfit.totalNetAfterAllExpenses < 0
                      ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                      : 'text-[#047857] dark:text-[#34D399]'
                  }`}
                >
                  {formatInr(salesProfit.totalNetAfterAllExpenses)}
                </p>
                <p className="text-[10px] font-semibold text-[#047857]/80 dark:text-[#6EE7B7]/80">
                  વેચાણ−પડતર−ખર્ચ
                </p>
              </div>
            </div>

            {!hasAnyCost && (
              <p className="rounded-xl bg-[#FEF3C7]/80 dark:bg-[#451A03]/60 border border-[#F59E0B]/30 px-3 py-2 text-[11px] font-bold text-[#92400E] dark:text-[#FDE68A]">
                ઉપર ત્રણેય બુકની પડતર કિંમત (₹) નાખો — જેટલામાં બુક વેચાઈ છે તેમાંથી પડતર બાદ થઈને ચોખ્ખો નફો મળશે.
              </p>
            )}

            {hasAnyPercent && (
              <div
                className={`rounded-xl px-3 py-1.5 text-[11px] font-bold flex items-center justify-between gap-2 tabular-nums ${
                  totalPctSum > 100
                    ? 'bg-[#FEF3C7] dark:bg-[#451A03]/70 border border-[#F59E0B]/40 text-[#92400E] dark:text-[#FDE68A]'
                    : Math.abs(totalPctSum - 100) < 0.01
                      ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/40 border border-[#A7F3D0] dark:border-[#047857]/50 text-[#047857] dark:text-[#6EE7B7]'
                      : 'bg-[#F1F5F9] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                <span>કોમ્બોના ત્રણેય ટકાનો સરવાળો: {formatPercent(totalPctSum)}</span>
                {totalPctSum > 100 && <span>⚠ 100% થી વધુ</span>}
                {Math.abs(totalPctSum - 100) < 0.01 && <span>✓ પૂર્ણ 100%</span>}
                {totalPctSum < 100 && (
                  <span>બાકી: {formatPercent(100 - totalPctSum)}</span>
                )}
              </div>
            )}

            {/* Combo Margin Transparency Box */}
            {salesProfit.comboOrderCount > 0 && (
              <div
                data-testid="book_combo_margin_box"
                className="rounded-xl bg-[#EFF6FF]/70 dark:bg-[#1E3A8A]/20 border border-[#BFDBFE] dark:border-[#1D4ED8]/40 px-3 py-2 text-[11px] font-semibold text-[#1E3A8A] dark:text-[#BFDBFE] tabular-nums space-y-0.5"
              >
                <p className="font-extrabold">
                  કોમ્બો હિસાબ ({formatQty(salesProfit.comboOrderCount)} ઓર્ડર ·{' '}
                  {formatQty(salesProfit.comboQty)} કોમ્બો):
                </p>
                <p>
                  વેચાણ {formatInr(salesProfit.comboSold)} − પડતર{' '}
                  {formatInr(salesProfit.comboCost)} = વધેલી રકમ{' '}
                  <strong className="font-extrabold">{formatInr(salesProfit.comboNet)}</strong> → આ
                  રકમ પરથી ત્રણેય વિષયના ટકા મુજબ નફો ગણેલ છે.
                </p>
              </div>
            )}

            {/* Per-Subject Separate Actual Profit Cards */}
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

                    {sr.directQty > 0 && (
                      <p className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                        સિંગલ ({formatQty(sr.directQty)} બુક): {formatInr(sr.directSold)} −{' '}
                        {formatInr(sr.directCost)} ={' '}
                        <span className="text-[#047857] dark:text-[#34D399] font-bold">
                          {formatInr(sr.directProfit)}
                        </span>{' '}
                        <span className="text-[10px] text-[#94A3B8]">(સંપૂર્ણ નફો)</span>
                      </p>
                    )}

                    {salesProfit.comboQty > 0 && (
                      <p className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                        કોમ્બો ({formatQty(salesProfit.comboQty)}): {formatInr(salesProfit.comboNet)}{' '}
                        ના {formatPercent(sr.pct)} ={' '}
                        <span className="text-[#047857] dark:text-[#34D399] font-bold">
                          {formatInr(sr.comboProfit)}
                        </span>
                      </p>
                    )}

                    {sr.expenseShare > 0.004 && (
                      <p
                        data-testid={`book_sold_expense_share_${sr.meta.key}`}
                        className="text-[11px] font-bold text-[#DC2626] dark:text-[#FCA5A5] tabular-nums"
                      >
                        ખર્ચ બાદ ({formatPercent(sr.pct)}): −{formatInr(sr.expenseShare)}
                        <span className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                          {' '}
                          (નફો {formatInr(sr.grossProfit)} − {formatInr(sr.expenseShare)})
                        </span>
                      </p>
                    )}

                    {sr.directQty === 0 && salesProfit.comboQty === 0 && sr.expenseShare <= 0.004 && (
                      <p className="text-[11px] font-semibold text-[#94A3B8]">
                        આ ફિલ્ટરમાં કોઈ વેચાણ નથી
                      </p>
                    )}

                    {salesBasis === 'all' && Math.abs(sr.pendingProfit) > 0.009 && (
                      <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                        Done (ખર્ચ પહેલાં): {formatInr(sr.doneProfit)} · બાકી:{' '}
                        {formatInr(sr.pendingProfit)}
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                      {sr.expenseShare > 0.004 ? 'ચોખ્ખો નફો' : 'પ્રોફિટ'}
                    </p>
                    <p
                      data-testid={`book_sold_profit_value_${sr.meta.key}`}
                      className={`text-base sm:text-lg font-extrabold ${
                        sr.totalProfit < 0
                          ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                          : 'text-[#047857] dark:text-[#34D399]'
                      }`}
                    >
                      {formatInr(sr.totalProfit)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Actual Profit Highlight Banner */}
            <div
              data-testid="book_sold_total_profit_banner"
              className={`rounded-2xl text-white p-3.5 space-y-1.5 shadow-sm ${
                headerProfitPreview < 0
                  ? 'bg-gradient-to-r from-[#B91C1C] to-[#DC2626] dark:from-[#991B1B] dark:to-[#B91C1C]'
                  : 'bg-gradient-to-r from-[#047857] to-[#059669] dark:from-[#065F46] dark:to-[#047857]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 tabular-nums">
                  <p className="text-[11px] font-bold text-white/90">
                    {hasAnyPercent || hasAnySingleOrder
                      ? `ત્રણેય વિષયનો કુલ ચોખ્ખો નફો (${salesBasis === 'done' ? 'Done ઓર્ડર' : 'બધા વેચાણ'})`
                      : `કુલ ચોખ્ખો નફો (${salesBasis === 'done' ? 'Done ઓર્ડર' : 'બધા વેચાણ'})`}
                  </p>
                  <p className="text-xs font-semibold text-white/90 mt-0.5">
                    વેચાણ {formatInr(salesProfit.totalSoldRevenue)} − પડતર{' '}
                    {formatInr(salesProfit.totalSoldCost)}
                    {expenseStats.totalExpenses > 0
                      ? ` − ખર્ચ ${formatInr(expenseStats.totalExpenses)}`
                      : ''}{' '}
                    = {formatInr(salesProfit.totalNetAfterAllExpenses)}
                  </p>
                </div>
                <p
                  data-testid="book_sold_total_profit_value"
                  className="text-xl sm:text-2xl font-extrabold tabular-nums shrink-0"
                >
                  {formatInr(
                    hasAnyPercent || hasAnySingleOrder
                      ? salesProfit.totalAllocatedProfit
                      : salesProfit.totalNetAfterAllExpenses
                  )}
                </p>
              </div>

              {(hasAnyPercent || hasAnySingleOrder) &&
                Math.abs(salesProfit.unallocatedNetMargin) > 0.01 && (
                <div className="pt-1.5 border-t border-white/20 flex items-center justify-between gap-2 text-[11px] font-bold text-white/95 tabular-nums">
                  <span>
                    {salesProfit.unallocatedNetMargin > 0
                      ? 'કોમ્બોમાંથી બાકી રહેલો નફો (ટકાવારી સિવાય):'
                      : 'કોમ્બો ટકાવારી 100% થી વધુ હોવાથી તફાવત:'}
                  </span>
                  <span>{formatInr(salesProfit.unallocatedNetMargin)}</span>
                </div>
              )}

              {expenseStats.totalExpenses > 0 &&
                hasAnyPercent &&
                Math.abs(expenseStats.unallocatedExpense) > 0.01 && (
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-white/95 tabular-nums">
                  <span>
                    {expenseStats.unallocatedExpense > 0
                      ? 'ટકાવારી સિવાય બાકી ખર્ચ:'
                      : 'કોમ્બો ટકા 100% થી વધુ હોવાથી ખર્ચ તફાવત:'}
                  </span>
                  <span>−{formatInr(expenseStats.unallocatedExpense)}</span>
                </div>
              )}

              {salesBasis === 'all' && Math.abs(salesProfit.totalPendingNetMargin) > 0.009 && (
                <p className="text-[10px] font-semibold text-white/85 tabular-nums">
                  Done (ખર્ચ પહેલાં):{' '}
                  {formatInr(
                    hasAnyPercent || hasAnySingleOrder
                      ? salesProfit.totalDoneProfit
                      : salesProfit.totalDoneNetMargin
                  )}{' '}
                  · બાકી:{' '}
                  {formatInr(
                    hasAnyPercent || hasAnySingleOrder
                      ? salesProfit.totalPendingProfit
                      : salesProfit.totalPendingNetMargin
                  )}
                </p>
              )}
            </div>

            {/* Expandable Per-Order Calculation Verification List */}
            {salesProfit.orderBreakdowns.length > 0 && (
              <div className="space-y-2">
                <button
                  type="button"
                  data-testid="book_order_profit_breakdown_toggle"
                  onClick={() => setShowOrderBreakdown((v) => !v)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F1F5F9] dark:bg-[#0F172A] hover:bg-[#E2E8F0]/70 dark:hover:bg-slate-800 border border-[#E2E8F0] dark:border-[#334155] text-xs font-extrabold text-[#334155] dark:text-[#CBD5E1] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <List className="h-3.5 w-3.5" />
                    <span>
                      દરેક ઓર્ડર મુજબ ગણતરી જુઓ ({salesProfit.orderBreakdowns.length} ઓર્ડર)
                    </span>
                  </span>
                  {showOrderBreakdown ? (
                    <ChevronUp className="h-4 w-4 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" />
                  )}
                </button>

                {showOrderBreakdown && (
                  <div
                    data-testid="book_order_profit_breakdown_list"
                    className="max-h-72 overflow-y-auto space-y-1.5 pr-0.5"
                  >
                    {salesProfit.orderBreakdowns.map((b) => (
                      <div
                        key={b.order.id}
                        className="rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] px-3 py-2 text-[11px] tabular-nums space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                            {b.order.customerName}
                            <span className="font-bold text-[#64748B] dark:text-[#94A3B8]">
                              {' '}
                              · {getBookSubjectLabel(b.order.subject)} × {formatQty(b.qty)}
                            </span>
                          </span>
                          <span className="text-[10px] font-semibold text-[#94A3B8] shrink-0">
                            {formatBookOrderDate(b.order)}
                          </span>
                        </div>
                        <p className="font-semibold text-[#475569] dark:text-[#CBD5E1]">
                          વેચાણ {formatInr(b.soldAmount)} − પડતર {formatInr(b.costAmount)} ={' '}
                          <strong
                            className={
                              b.netMargin < 0
                                ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                                : 'text-[#047857] dark:text-[#34D399]'
                            }
                          >
                            {formatInr(b.netMargin)}
                          </strong>
                        </p>
                        <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] font-bold">
                          {b.order.subject === 'combo' ? (
                            hasAnyPercent ? (
                              SUBJECTS.map((meta) => (
                                <span key={meta.key} className={meta.accentText}>
                                  {meta.shortLabel} ({formatPercent(pctBySubject[meta.key])}):{' '}
                                  {formatInr(b.subjectProfits[meta.key])}
                                </span>
                              ))
                            ) : (
                              <span className="text-[#64748B] dark:text-[#94A3B8]">
                                કોમ્બો ટકા (%) નાખો તો વિષય મુજબ વહેંચાશે
                              </span>
                            )
                          ) : (
                            <span
                              className={
                                SUBJECTS.find((s) => s.key === b.order.subject)?.accentText ?? ''
                              }
                            >
                              {getBookSubjectLabel(b.order.subject)} (સંપૂર્ણ નફો):{' '}
                              {formatInr(b.subjectProfits[b.order.subject])}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
