import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  Search,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminFocusedTarget,
  CustomerBookOrder,
  CustomerBookOrderStatus,
} from '../types/models';
import { formatTimestampLabel, launchExternalUrl } from '../utils/imageUtils';

interface AdminCustomerOrdersTabProps {
  orders: CustomerBookOrder[];
  focusedTarget?: AdminFocusedTarget | null;
  onClearFocusedTarget?: () => void;
  isBusy: boolean;
  onToggleOrderStatus: (orderId: string, nextStatus: CustomerBookOrderStatus) => Promise<void> | void;
  onDeleteOrder: (order: CustomerBookOrder) => void;
  onNotify?: (message: string, isError?: boolean) => void;
}

function getOrderTimestampSeconds(order: CustomerBookOrder): number {
  const createdSec = Number((order.createdAt as { seconds?: unknown } | null)?.seconds ?? 0);
  if (Number.isFinite(createdSec) && createdSec > 0) return createdSec;
  const updatedSec = Number((order.updatedAt as { seconds?: unknown } | null)?.seconds ?? 0);
  if (Number.isFinite(updatedSec) && updatedSec > 0) return updatedSec;
  return 0;
}

export const AdminCustomerOrdersTab: React.FC<AdminCustomerOrdersTabProps> = ({
  orders,
  focusedTarget = null,
  onClearFocusedTarget,
  isBusy,
  onToggleOrderStatus,
  onDeleteOrder,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === 'pending').length,
    [orders]
  );
  const completedCount = useMemo(
    () => orders.filter((o) => o.status === 'completed').length,
    [orders]
  );
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.mobileNumber.toLowerCase().includes(q) ||
        o.pincode.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      const ta = getOrderTimestampSeconds(a);
      const tb = getOrderTimestampSeconds(b);
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
    return list;
  }, [orders, searchQuery, sortOrder, statusFilter]);

  const handleToggle = async (order: CustomerBookOrder) => {
    const nextStatus: CustomerBookOrderStatus =
      order.status === 'completed' ? 'pending' : 'completed';
    setUpdatingOrderId(order.id);
    try {
      await onToggleOrderStatus(order.id, nextStatus);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="p-3 sm:p-4 space-y-4" data-testid="admin_customer_orders_tab">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3">
          <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">કુલ નવા ઓર્ડર્સ</p>
          <p className="text-xl font-extrabold mt-0.5 tabular-nums">{orders.length}</p>
        </div>
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-3">
          <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300">બાકી (Pending)</p>
          <p className="text-xl font-extrabold text-amber-900 dark:text-amber-200 mt-0.5 tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-3">
          <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">પૂર્ણ (Completed)</p>
          <p className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-0.5 tabular-nums">
            {completedCount}
          </p>
        </div>
        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 p-3">
          <p className="text-[11px] font-bold text-blue-800 dark:text-blue-300">કુલ રકમ</p>
          <p className="text-xl font-extrabold text-[#1E3A8A] dark:text-[#93C5FD] mt-0.5 tabular-nums">
            ₹{totalRevenue}
          </p>
        </div>
      </div>

      {/* Focused Notification Banner */}
      {focusedTarget?.referenceId && (
        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-300 dark:border-blue-800 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#1E3A8A] dark:text-[#93C5FD] truncate">
            નોટિફિકેશનમાંથી ઓર્ડર હાઇલાઇટ: {focusedTarget.actorName || focusedTarget.referenceId}
          </span>
          {onClearFocusedTarget && (
            <button
              type="button"
              onClick={onClearFocusedTarget}
              className="p-1 rounded-lg hover:bg-blue-200/60 dark:hover:bg-blue-900 cursor-pointer"
              aria-label="Clear highlight"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Filter, Date Sort & Search Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `બધા (${orders.length})` },
                { id: 'pending', label: `બાકી (${pendingCount})` },
                { id: 'completed', label: `પૂર્ણ (${completedCount})` },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                data-testid={`customer_orders_filter_${pill.id}`}
                onClick={() => setStatusFilter(pill.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                  statusFilter === pill.id
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-[#EFF4FA] dark:bg-[#0F172A] text-slate-600 dark:text-slate-300'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="customer_orders_sort_toggle"
            onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
            className="min-h-[38px] px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>{sortOrder === 'newest' ? 'તારીખ: નવા પહેલા' : 'તારીખ: જૂના પહેલા'}</span>
          </button>
        </div>

        <div className="relative flex items-center">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="નામ, મોબાઇલ, પિનકોડ અથવા સરનામું શોધો..."
            className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FAF9F5] dark:bg-[#0F172A] pl-9 pr-3 text-xs sm:text-sm font-semibold outline-none focus:border-[#1E3A8A]"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-8 text-center space-y-2">
          <ShoppingBag className="h-9 w-9 mx-auto text-slate-400" />
          <p className="text-sm font-extrabold text-slate-600 dark:text-slate-300">
            કોઈ બુક ઓર્ડર મળ્યા નથી
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            જ્યારે કોઈ યુઝર App અથવા Website પરથી ઓર્ડર કરશે ત્યારે અહીં તારીખ મુજબ તરત દેખાશે.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const isHighlighted = focusedTarget?.referenceId === order.id;
            const isCompleted = order.status === 'completed';
            const isUpdating = updatingOrderId === order.id;
            const cleanDigits = order.mobileNumber.replace(/\D/g, '').slice(-10);
            const waMsg = [
              `નમસ્તે ${order.customerName},`,
              `તમારો Quick Book Series ઓર્ડર (ID: ${order.id}, કુલ ₹${order.totalAmount}) અમને મળી ગયો છે.`,
              isCompleted
                ? 'તમારો ઓર્ડર Complete / Dispatch કરી દેવામાં આવ્યો છે ✅'
                : 'તમારો ઓર્ડર જલ્દીથી મોકલવાની પ્રક્રિયામાં છે.',
            ].join('\n');

            return (
              <article
                key={order.id}
                data-testid={`customer_order_card_${order.id}`}
                className={`rounded-2xl bg-white dark:bg-[#1E293B] border p-4 space-y-3 shadow-sm transition-all ${
                  isHighlighted
                    ? 'border-[#1D4ED8] ring-2 ring-blue-500/30'
                    : isCompleted
                      ? 'border-emerald-200 dark:border-emerald-900/70'
                      : 'border-amber-300 dark:border-amber-800/80'
                }`}
              >
                {/* Header Row: Customer, Date & Status */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-extrabold">{order.customerName}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          isCompleted
                            ? 'bg-[#D1FAE5] text-[#064E3B] dark:bg-[#064E3B] dark:text-[#D1FAE5]'
                            : 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A]'
                        }`}
                      >
                        {isCompleted ? 'Completed ✓' : 'Pending'}
                      </span>
                      {(order.source === 'website' || order.id.startsWith('webord_')) && (
                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                          Website
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTimestampLabel(order.createdAt, 'gu')}
                      </span>
                      <span>•</span>
                      <span className="font-mono">ID: {order.id}</span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-lg font-extrabold text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                      ₹{order.totalAmount}
                    </p>
                    <p className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                      કુલ {order.totalBookUnits} બુક્સ
                    </p>
                  </div>
                </div>

                {/* Quantities & Auto-Combo Breakdown */}
                <div className="rounded-xl bg-[#EFF4FA] dark:bg-[#0F172A] p-3 text-xs space-y-1.5">
                  <div className="flex flex-wrap gap-1.5 font-extrabold">
                    {order.mathsQty > 0 && (
                      <span className="rounded-lg bg-white dark:bg-[#1E293B] px-2 py-1 border border-slate-200 dark:border-slate-700">
                        ગણિત: {order.mathsQty}
                      </span>
                    )}
                    {order.scienceQty > 0 && (
                      <span className="rounded-lg bg-white dark:bg-[#1E293B] px-2 py-1 border border-slate-200 dark:border-slate-700">
                        વિજ્ઞાન: {order.scienceQty}
                      </span>
                    )}
                    {order.ssQty > 0 && (
                      <span className="rounded-lg bg-white dark:bg-[#1E293B] px-2 py-1 border border-slate-200 dark:border-slate-700">
                        સા.વિ.: {order.ssQty}
                      </span>
                    )}
                    {order.gujaratiVyakaranQty > 0 && (
                      <span className="rounded-lg bg-white dark:bg-[#1E293B] px-2 py-1 border border-slate-200 dark:border-slate-700">
                        ગુજ. વ્યાકરણ બુકલેટ: {order.gujaratiVyakaranQty}
                      </span>
                    )}
                    {order.comboQty > 0 && (
                      <span className="rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 px-2 py-1">
                        કોમ્બો: {order.comboQty}
                      </span>
                    )}
                  </div>

                  {order.totalCombos > 0 && (
                    <div className="space-y-0.5">
                      <p className="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          કુલ કોમ્બો: {order.totalCombos}
                          {order.autoComboCount > 0
                            ? ` (${order.autoComboCount} ઓટો કોમ્બો: ગણિત+વિજ્ઞાન+સા.વિ.)`
                            : ''}
                          {order.remainingMaths > 0 ? ` • +${order.remainingMaths} ગણિત` : ''}
                          {order.remainingScience > 0 ? ` • +${order.remainingScience} વિજ્ઞાન` : ''}
                          {order.remainingSs > 0 ? ` • +${order.remainingSs} સા.વિ.` : ''}
                        </span>
                      </p>
                      <p className="text-[11px] font-bold text-[#047857] dark:text-[#6EE7B7]">
                        🎁 ફ્રી કુરિયર + {order.totalCombos} ફ્રી ગુજ. વ્યાકરણ બુકલેટ + ફ્રી એપ એક્સેસ
                      </p>
                    </div>
                  )}
                </div>

                {/* Delivery Address & Contact */}
                <div className="text-xs space-y-1 text-[#334155] dark:text-[#CBD5E1]">
                  <p className="font-bold flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#047857] shrink-0" />
                    <span className="tabular-nums">+91 {order.mobileNumber}</span>
                  </p>
                  <p className="flex items-start gap-1.5 leading-snug">
                    <MapPin className="h-3.5 w-3.5 text-[#1E3A8A] dark:text-[#93C5FD] shrink-0 mt-0.5" />
                    <span>
                      {order.address} — <strong>Pincode: {order.pincode}</strong>
                    </span>
                  </p>
                </div>

                {/* Actions Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isBusy || isUpdating}
                    data-testid={`customer_order_toggle_${order.id}`}
                    onClick={() => void handleToggle(order)}
                    className={`min-h-[44px] flex-1 px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      isCompleted
                        ? 'border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                        : 'bg-[#047857] hover:bg-[#065F46] text-white'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="h-4 w-4" />
                        <span>Pending માં ફેરવો</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Mark Complete</span>
                      </>
                    )}
                  </button>

                  {cleanDigits.length === 10 && (
                    <>
                      <a
                        href={`tel:+91${cleanDigits}`}
                        className="min-h-[44px] px-3 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-extrabold inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>Call</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          launchExternalUrl(
                            `https://wa.me/91${cleanDigits}?text=${encodeURIComponent(waMsg)}`
                          )
                        }
                        className="min-h-[44px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#047857] dark:text-[#6EE7B7] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    data-testid={`customer_order_delete_${order.id}`}
                    onClick={() => onDeleteOrder(order)}
                    aria-label="ઓર્ડર કાઢી નાખો"
                    className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
