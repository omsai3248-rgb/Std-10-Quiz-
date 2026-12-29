import React, { useState } from 'react';
import { Plus, Receipt, Trash2 } from 'lucide-react';

export type ExpenseSubjectKey = 'maths' | 'science' | 'social_science';

export interface BookExpenseItem {
  id: string;
  title: string;
  amount: number;
  createdAt: string;
}

export const EXPENSES_STORAGE_PREFIX = 'book_hisab_expenses_v1_';

export function loadBookExpenses(scopeKey: string): BookExpenseItem[] {
  try {
    const raw = window.localStorage.getItem(`${EXPENSES_STORAGE_PREFIX}${scopeKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => ({
        id: typeof item.id === 'string' && item.id ? item.id : `exp_${Date.now()}_${Math.random()}`,
        title: typeof item.title === 'string' ? item.title.slice(0, 80) : 'ખર્ચ',
        amount:
          typeof item.amount === 'number' && Number.isFinite(item.amount) && item.amount > 0
            ? Math.round(item.amount * 100) / 100
            : 0,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      }))
      .filter((item) => item.amount > 0);
  } catch {
    return [];
  }
}

export function saveBookExpenses(scopeKey: string, items: BookExpenseItem[]): void {
  try {
    window.localStorage.setItem(`${EXPENSES_STORAGE_PREFIX}${scopeKey}`, JSON.stringify(items));
  } catch {
    // Ignore storage quota or privacy-mode errors safely
  }
}

function sanitizeDecimalInput(raw: string): string {
  const filtered = raw.replace(/[^0-9.]/g, '');
  const dotIdx = filtered.indexOf('.');
  if (dotIdx === -1) return filtered;
  const intPart = filtered.slice(0, dotIdx);
  const fracPart = filtered.slice(dotIdx + 1).replace(/\./g, '').slice(0, 2);
  return `${intPart}.${fracPart}`;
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

function formatPercent(pct: number): string {
  const rounded = Math.round(pct * 100) / 100;
  return `${rounded}%`;
}

function formatExpenseDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

interface SubjectExpenseMeta {
  key: ExpenseSubjectKey;
  shortLabel: string;
  accentText: string;
}

const EXPENSE_SUBJECTS: SubjectExpenseMeta[] = [
  { key: 'maths', shortLabel: 'ગણિત', accentText: 'text-[#1E3A8A] dark:text-[#93C5FD]' },
  { key: 'science', shortLabel: 'વિજ્ઞાન', accentText: 'text-[#047857] dark:text-[#6EE7B7]' },
  {
    key: 'social_science',
    shortLabel: 'સા.વિ.',
    accentText: 'text-[#B45309] dark:text-[#FCD34D]',
  },
];

interface BookHisabExpensesSectionProps {
  expenses: BookExpenseItem[];
  totalExpenses: number;
  pctBySubject: Record<ExpenseSubjectKey, number>;
  expenseBySubject: Record<ExpenseSubjectKey, number>;
  unallocatedExpense: number;
  hasAnyPercent: boolean;
  onAddExpense: (title: string, amount: number) => void;
  onDeleteExpense: (id: string) => void;
}

export const BookHisabExpensesSection: React.FC<BookHisabExpensesSectionProps> = ({
  expenses,
  totalExpenses,
  pctBySubject,
  expenseBySubject,
  unallocatedExpense,
  hasAnyPercent,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [titleInput, setTitleInput] = useState('');
  const [amountInput, setAmountInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(amountInput.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const clampedAmount = Math.min(10000000, Math.round(parsed * 100) / 100);
    const cleanTitle = titleInput.trim() || 'ખર્ચ';
    onAddExpense(cleanTitle, clampedAmount);
    setTitleInput('');
    setAmountInput('');
  };

  const canSubmit = Number.isFinite(Number(amountInput)) && Number(amountInput) > 0;

  return (
    <div
      data-testid="book_expenses_section"
      className="space-y-3 pt-3.5 border-t border-[#E2E8F0] dark:border-[#334155]"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <Receipt className="h-4 w-4 text-[#DC2626] dark:text-[#FCA5A5] shrink-0" />
          <p className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
            ૨. ખર્ચનું ટોટલ (કોમ્બો ટકા મુજબ કપાશે)
          </p>
        </div>

        <span
          data-testid="book_total_expenses_badge"
          className="rounded-full bg-[#FEF2F2] dark:bg-[#450A0A]/60 border border-[#FECACA] dark:border-[#991B1B]/60 px-2.5 py-0.5 text-[11px] font-extrabold text-[#DC2626] dark:text-[#FCA5A5] tabular-nums"
        >
          કુલ ખર્ચ: {formatInr(totalExpenses)}
        </span>
      </div>

      {/* Add Expense Form */}
      <form
        onSubmit={handleSubmit}
        data-testid="book_expense_add_form"
        className="rounded-xl bg-[#FEF2F2]/60 dark:bg-[#450A0A]/20 border border-[#FECACA]/80 dark:border-[#991B1B]/40 p-3 space-y-2.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px_auto] gap-2">
          <input
            type="text"
            data-testid="book_expense_title_input"
            maxLength={80}
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder="ખર્ચની વિગત (દા.ત. કુરિયર, પેકિંગ)"
            aria-label="ખર્ચની વિગત"
            className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] outline-none focus:border-[#DC2626]"
          />
          <input
            type="text"
            inputMode="decimal"
            data-testid="book_expense_amount_input"
            value={amountInput}
            onChange={(e) => {
              const cleaned = sanitizeDecimalInput(e.target.value);
              if (cleaned !== '' && Number(cleaned) > 10000000) return;
              setAmountInput(cleaned);
            }}
            placeholder="રકમ (₹)"
            aria-label="ખર્ચની રકમ"
            className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] tabular-nums outline-none focus:border-[#DC2626]"
          />
          <button
            type="submit"
            data-testid="book_expense_add_btn"
            disabled={!canSubmit}
            className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>ખર્ચ ઉમેરો</span>
          </button>
        </div>

        {/* Expense Deduction Breakdown by Combo % */}
        {totalExpenses > 0 && (
          <div className="pt-1 border-t border-[#FECACA]/70 dark:border-[#991B1B]/40 space-y-1">
            {hasAnyPercent ? (
              <>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold tabular-nums">
                  {EXPENSE_SUBJECTS.map((sub) => (
                    <span key={sub.key} className={sub.accentText}>
                      {sub.shortLabel} ({formatPercent(pctBySubject[sub.key])}): −
                      {formatInr(expenseBySubject[sub.key])}
                    </span>
                  ))}
                </div>
                {Math.abs(unallocatedExpense) > 0.01 && (
                  <p className="text-[10px] font-bold text-[#92400E] dark:text-[#FDE68A] tabular-nums">
                    {unallocatedExpense > 0
                      ? `ટકાવારી સિવાય બાકી ખર્ચ: ${formatInr(unallocatedExpense)}`
                      : `કોમ્બો ટકા 100% થી વધુ હોવાથી વધારાનો તફાવત: ${formatInr(Math.abs(unallocatedExpense))}`}
                  </p>
                )}
              </>
            ) : (
              <p className="text-[11px] font-bold text-[#92400E] dark:text-[#FDE68A]">
                ઉપર કોમ્બો નફાના ટકા (%) નાખો — આ ખર્ચ તે ટકા મુજબ ત્રણેય વિષયના નફામાંથી કપાશે.
              </p>
            )}
          </div>
        )}
      </form>

      {/* Saved Expenses List */}
      {expenses.length > 0 && (
        <div
          data-testid="book_expenses_list"
          className="max-h-52 overflow-y-auto space-y-1.5 pr-0.5"
        >
          {expenses.map((item) => (
            <div
              key={item.id}
              data-testid={`book_expense_item_${item.id}`}
              className="rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] pl-3 pr-1 py-1.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                  {item.title}
                </p>
                <p className="text-[10px] font-semibold text-[#94A3B8]">
                  {formatExpenseDate(item.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-sm font-extrabold text-[#DC2626] dark:text-[#FCA5A5] tabular-nums">
                  −{formatInr(item.amount)}
                </span>
                <button
                  type="button"
                  data-testid={`book_expense_delete_${item.id}`}
                  onClick={() => onDeleteExpense(item.id)}
                  className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 text-[#94A3B8] hover:text-[#DC2626] dark:hover:text-[#FCA5A5] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label={`${item.title} ખર્ચ કાઢો`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
