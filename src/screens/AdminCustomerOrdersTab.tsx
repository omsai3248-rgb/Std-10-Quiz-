import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  Save,
  Search,
  Send,
  ShoppingBag,
  Trash2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AdminFocusedTarget,
  CustomerBookOrder,
  CustomerBookOrderStatus,
  CustomerBookOrderTrackingInput,
} from '../types/models';
import {
  copyTextToClipboard,
  formatTimestampLabel,
  launchExternalUrl,
  sanitizeTrackingUrl,
} from '../utils/imageUtils';

interface AdminCustomerOrdersTabProps {
  orders: CustomerBookOrder[];
  focusedTarget?: AdminFocusedTarget | null;
  onClearFocusedTarget?: () => void;
  isBusy: boolean;
  onToggleOrderStatus: (
    orderId: string,
    nextStatus: CustomerBookOrderStatus,
    customStatus: string,
    tracking?: CustomerBookOrderTrackingInput
  ) => Promise<void> | void;
  onDeleteOrder: (order: CustomerBookOrder) => void;
  onNotify?: (message: string, isError?: boolean) => void;
}

const MAX_CUSTOM_STATUS_LENGTH = 120;
const MAX_COURIER_NAME_LENGTH = 80;
const MAX_TRACKING_ID_LENGTH = 80;
const MAX_TRACKING_URL_LENGTH = 500;

const STATUS_OPTIONS: Array<{
  id: CustomerBookOrderStatus;
  label: string;
  guLabel: string;
  badgeClass: string;
  chipActiveClass: string;
  cardBorderClass: string;
}> = [
  {
    id: 'pending',
    label: 'Pending',
    guLabel: 'બાકી',
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03] dark:text-[#FDE68A]',
    chipActiveClass: 'bg-amber-600 text-white border-amber-600',
    cardBorderClass: 'border-amber-300 dark:border-amber-800/80',
  },
  {
    id: 'shipped',
    label: 'Shipped',
    guLabel: 'શિપ્ડ',
    badgeClass: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
    chipActiveClass: 'bg-sky-600 text-white border-sky-600',
    cardBorderClass: 'border-sky-300 dark:border-sky-800/80',
  },
  {
    id: 'completed',
    label: 'Completed',
    guLabel: 'પૂર્ણ',
    badgeClass: 'bg-[#D1FAE5] text-[#064E3B] dark:bg-[#064E3B] dark:text-[#D1FAE5]',
    chipActiveClass: 'bg-[#047857] text-white border-[#047857]',
    cardBorderClass: 'border-emerald-200 dark:border-emerald-900/70',
  },
  {
    id: 'cancelled',
    label: 'Cancelled',
    guLabel: 'રદ',
    badgeClass: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200',
    chipActiveClass: 'bg-red-600 text-white border-red-600',
    cardBorderClass: 'border-red-200 dark:border-red-900/70',
  },
  {
    id: 'query',
    label: 'Query',
    guLabel: 'ક્વેરી',
    badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200',
    chipActiveClass: 'bg-purple-600 text-white border-purple-600',
    cardBorderClass: 'border-purple-200 dark:border-purple-900/70',
  },
];

function getStatusMeta(status: CustomerBookOrderStatus) {
  return STATUS_OPTIONS.find((opt) => opt.id === status) ?? STATUS_OPTIONS[0];
}

function getOrderTimestampSeconds(order: CustomerBookOrder): number {
  const createdSec = Number((order.createdAt as { seconds?: unknown } | null)?.seconds ?? 0);
  if (Number.isFinite(createdSec) && createdSec > 0) return createdSec;
  const updatedSec = Number((order.updatedAt as { seconds?: unknown } | null)?.seconds ?? 0);
  if (Number.isFinite(updatedSec) && updatedSec > 0) return updatedSec;
  return 0;
}

interface OrderCardProps {
  order: CustomerBookOrder;
  isHighlighted: boolean;
  isBusy: boolean;
  onSaveStatus: (
    orderId: string,
    nextStatus: CustomerBookOrderStatus,
    customStatus: string,
    tracking?: CustomerBookOrderTrackingInput
  ) => Promise<void> | void;
  onDeleteOrder: (order: CustomerBookOrder) => void;
  onNotify?: (message: string, isError?: boolean) => void;
}

const CustomerOrderCard: React.FC<OrderCardProps> = ({
  order,
  isHighlighted,
  isBusy,
  onSaveStatus,
  onDeleteOrder,
  onNotify,
}) => {
  const savedCustom = (order.customStatus ?? '').trim();
  const savedCourier = (order.courierName ?? '').trim();
  const savedTrackingId = (order.trackingId ?? '').trim();
  const savedTrackingUrl = (order.trackingUrl ?? '').trim();

  const [selectedStatus, setSelectedStatus] = useState<CustomerBookOrderStatus>(order.status);
  const [customStatusDraft, setCustomStatusDraft] = useState<string>(order.customStatus ?? '');
  const [courierDraft, setCourierDraft] = useState<string>(order.courierName ?? '');
  const [trackingIdDraft, setTrackingIdDraft] = useState<string>(order.trackingId ?? '');
  const [trackingUrlDraft, setTrackingUrlDraft] = useState<string>(order.trackingUrl ?? '');
  const [trackingError, setTrackingError] = useState<string>('');
  const [copiedId, setCopiedId] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setSelectedStatus(order.status);
    setCustomStatusDraft(order.customStatus ?? '');
    setCourierDraft(order.courierName ?? '');
    setTrackingIdDraft(order.trackingId ?? '');
    setTrackingUrlDraft(order.trackingUrl ?? '');
    setTrackingError('');
  }, [order.id, order.status, order.customStatus, order.courierName, order.trackingId, order.trackingUrl]);

  const statusMeta = getStatusMeta(order.status);
  const normalizedDraft = customStatusDraft.trim().slice(0, MAX_CUSTOM_STATUS_LENGTH);
  const normalizedCourier = courierDraft.trim().slice(0, MAX_COURIER_NAME_LENGTH);
  const normalizedTrackingId = trackingIdDraft.trim().slice(0, MAX_TRACKING_ID_LENGTH);
  const normalizedTrackingUrl = trackingUrlDraft.trim().slice(0, MAX_TRACKING_URL_LENGTH);

  const hasChanges =
    selectedStatus !== order.status ||
    normalizedDraft !== savedCustom ||
    normalizedCourier !== savedCourier ||
    normalizedTrackingId !== savedTrackingId ||
    normalizedTrackingUrl !== savedTrackingUrl;

  const showShippingFields =
    selectedStatus === 'shipped' ||
    Boolean(savedCourier || savedTrackingId || savedTrackingUrl);

  const cleanDigits = order.mobileNumber.replace(/\D/g, '').slice(-10);

  const waLines = [
    `નમસ્તે ${order.customerName},`,
    `તમારો Quick Book Series ઓર્ડર (ID: ${order.id}, કુલ ₹${order.totalAmount}) અપડેટ થયો છે.`,
  ];
  if (order.status === 'shipped') {
    waLines.push('તમારો ઓર્ડર Shipped / Dispatch કરી દેવામાં આવ્યો છે 🚚');
    if (savedCourier) waLines.push(`કુરિયર: ${savedCourier}`);
    if (savedTrackingId) waLines.push(`Tracking ID: ${savedTrackingId}`);
    if (savedTrackingUrl) waLines.push(`ટ્રેક લિંક: ${savedTrackingUrl}`);
  } else if (savedCustom) {
    waLines.push(`ઓર્ડર સ્ટેટસ: ${savedCustom}`);
  } else if (order.status === 'completed') {
    waLines.push('તમારો ઓર્ડર Complete / Delivered થઈ ગયો છે ✅');
  } else if (order.status === 'cancelled') {
    waLines.push('તમારો ઓર્ડર Cancelled કરવામાં આવ્યો છે.');
  } else if (order.status === 'query') {
    waLines.push('તમારા ઓર્ડર અંગે અમારે થોડી માહિતી જોઈએ છે, કૃપા કરીને સંપર્ક કરો.');
  } else {
    waLines.push('તમારો ઓર્ડર જલ્દીથી મોકલવાની પ્રક્રિયામાં છે.');
  }
  const waMsg = waLines.join('\n');

  const handleSave = async () => {
    setTrackingError('');
    if (normalizedTrackingUrl && !/^https?:\/\/.+/i.test(normalizedTrackingUrl)) {
      setTrackingError('ટ્રેકિંગ લિંક http:// અથવા https:// થી શરૂ થવી જોઈએ.');
      return;
    }
    if (selectedStatus === 'shipped' && (!normalizedCourier || !normalizedTrackingId)) {
      setTrackingError('Shipped માટે કુરિયરનું નામ અને Tracking ID દાખલ કરો.');
      return;
    }
    setIsSaving(true);
    try {
      await onSaveStatus(order.id, selectedStatus, normalizedDraft, {
        courierName: normalizedCourier,
        trackingId: normalizedTrackingId,
        trackingUrl: normalizedTrackingUrl,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdminTrackClick = async () => {
    const safeUrl = sanitizeTrackingUrl(savedTrackingUrl);
    if (savedTrackingId) {
      const ok = await copyTextToClipboard(savedTrackingId, 'Tracking ID');
      if (ok) {
        setCopiedId(true);
        onNotify?.(`Tracking ID કૉપી થઈ ગયો: ${savedTrackingId}`);
        window.setTimeout(() => setCopiedId(false), 2000);
      }
    }
    if (safeUrl) {
      launchExternalUrl(safeUrl);
    }
  };

  return (
    <article
      data-testid={`customer_order_card_${order.id}`}
      className={`rounded-2xl bg-white dark:bg-[#1E293B] border p-4 space-y-3 shadow-sm transition-all ${
        isHighlighted
          ? 'border-[#1D4ED8] ring-2 ring-blue-500/30'
          : statusMeta.cardBorderClass
      }`}
    >
      {/* Header Row: Customer, Date, Order ID & Custom Status */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm sm:text-base font-extrabold">{order.customerName}</h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${statusMeta.badgeClass}`}
            >
              {order.status === 'completed'
                ? 'Completed ✓'
                : order.status === 'shipped'
                  ? 'Shipped 🚚'
                  : statusMeta.label}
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
          {savedCustom.length > 0 && (
            <p
              data-testid={`customer_order_custom_status_${order.id}`}
              className="mt-1 inline-flex items-start gap-1.5 rounded-lg bg-slate-100 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD]"
            >
              <MessageSquareText className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span className="break-words">{savedCustom}</span>
            </p>
          )}
          {(savedCourier || savedTrackingId || savedTrackingUrl) && (
            <div
              data-testid={`customer_order_shipping_summary_${order.id}`}
              className="mt-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="min-w-0 space-y-0.5 text-xs">
                {savedCourier && (
                  <p className="font-extrabold text-sky-900 dark:text-sky-200 inline-flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 shrink-0" />
                    <span>{savedCourier}</span>
                  </p>
                )}
                {savedTrackingId && (
                  <p className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200 break-all">
                    Tracking ID: {savedTrackingId}
                  </p>
                )}
              </div>
              <button
                type="button"
                data-testid={`customer_order_track_btn_${order.id}`}
                onClick={() => void handleAdminTrackClick()}
                className="min-h-[38px] px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedId ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Track</span>
                  </>
                )}
              </button>
            </div>
          )}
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

      {/* Status Control: Preset Chips + Custom Status Message + Save */}
      <div className="rounded-xl bg-[#FAF9F5] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#334155] p-3 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_OPTIONS.map((opt) => {
            const active = selectedStatus === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isBusy || isSaving}
                data-testid={`customer_order_chip_${order.id}_${opt.id}`}
                onClick={() => setSelectedStatus(opt.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                  active
                    ? opt.chipActiveClass
                    : 'bg-white dark:bg-[#1E293B] border-[#CBD5E1] dark:border-[#334155] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {opt.id === 'shipped' && <Truck className="h-3.5 w-3.5" />}
                {opt.id === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                {opt.id === 'cancelled' && <XCircle className="h-3.5 w-3.5" />}
                {opt.id === 'query' && <HelpCircle className="h-3.5 w-3.5" />}
                {opt.id === 'pending' && <Clock className="h-3.5 w-3.5" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Courier & Tracking Inputs (shown when Shipped selected or tracking info exists) */}
        {showShippingFields && (
          <div className="rounded-xl bg-sky-50/80 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800/80 p-3 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-900 dark:text-sky-200">
              <Truck className="h-4 w-4 shrink-0" />
              <span>Courier &amp; Tracking વિગતો (Shipped)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-1">
                <label
                  htmlFor={`courier-name-${order.id}`}
                  className="text-[11px] font-bold text-slate-700 dark:text-slate-300"
                >
                  Courier Name *
                </label>
                <input
                  id={`courier-name-${order.id}`}
                  type="text"
                  maxLength={MAX_COURIER_NAME_LENGTH}
                  value={courierDraft}
                  disabled={isBusy || isSaving}
                  data-testid={`customer_order_courier_input_${order.id}`}
                  onChange={(e) => {
                    setCourierDraft(e.target.value.slice(0, MAX_COURIER_NAME_LENGTH));
                    if (trackingError) setTrackingError('');
                  }}
                  placeholder="દા.ત. India Post / DTDC / Shree Maruti"
                  className="w-full h-11 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#1E293B] px-3 text-xs sm:text-sm font-semibold outline-none focus:border-sky-600"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`tracking-id-${order.id}`}
                  className="text-[11px] font-bold text-slate-700 dark:text-slate-300"
                >
                  Tracking ID *
                </label>
                <input
                  id={`tracking-id-${order.id}`}
                  type="text"
                  maxLength={MAX_TRACKING_ID_LENGTH}
                  value={trackingIdDraft}
                  disabled={isBusy || isSaving}
                  data-testid={`customer_order_tracking_id_input_${order.id}`}
                  onChange={(e) => {
                    setTrackingIdDraft(e.target.value.slice(0, MAX_TRACKING_ID_LENGTH));
                    if (trackingError) setTrackingError('');
                  }}
                  placeholder="દા.ત. EG123456789IN"
                  className="w-full h-11 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#1E293B] px-3 text-xs sm:text-sm font-mono font-bold outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`tracking-url-${order.id}`}
                className="text-[11px] font-bold text-slate-700 dark:text-slate-300"
              >
                Courier Tracking Link (https://...)
              </label>
              <input
                id={`tracking-url-${order.id}`}
                type="url"
                maxLength={MAX_TRACKING_URL_LENGTH}
                value={trackingUrlDraft}
                disabled={isBusy || isSaving}
                data-testid={`customer_order_tracking_url_input_${order.id}`}
                onChange={(e) => {
                  setTrackingUrlDraft(e.target.value.slice(0, MAX_TRACKING_URL_LENGTH));
                  if (trackingError) setTrackingError('');
                }}
                placeholder="https://www.indiapost.gov.in/... અથવા courier track URL"
                className="w-full h-11 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-[#1E293B] px-3 text-xs sm:text-sm font-semibold outline-none focus:border-sky-600"
              />
            </div>

            {trackingError && (
              <p className="text-xs font-bold text-red-600 dark:text-red-400">{trackingError}</p>
            )}
          </div>
        )}

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`custom-status-${order.id}`}
              className="text-[11px] font-extrabold text-[#475569] dark:text-[#94A3B8]"
            >
              Custom status message (વેબસાઇટ અને એપમાં ગ્રાહકને દેખાશે)
            </label>
            <span className="text-[10px] font-bold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
              {customStatusDraft.length}/{MAX_CUSTOM_STATUS_LENGTH}
            </span>
          </div>
          <input
            id={`custom-status-${order.id}`}
            type="text"
            maxLength={MAX_CUSTOM_STATUS_LENGTH}
            value={customStatusDraft}
            disabled={isBusy || isSaving}
            data-testid={`customer_order_custom_input_${order.id}`}
            onChange={(e) => setCustomStatusDraft(e.target.value.slice(0, MAX_CUSTOM_STATUS_LENGTH))}
            placeholder="દા.ત. Dispatched via India Post / આશરે 3-4 દિવસમાં મળશે"
            className="w-full h-11 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] px-3 text-xs sm:text-sm font-semibold outline-none focus:border-[#1E3A8A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            disabled={isBusy || isSaving}
            data-testid={`customer_order_save_${order.id}`}
            onClick={() => void handleSave()}
            className={`min-h-[44px] flex-1 px-3.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 ${
              hasChanges
                ? 'bg-[#1E3A8A] hover:bg-[#172E6E] text-white'
                : 'bg-[#047857] hover:bg-[#065F46] text-white'
            }`}
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'સેવ થઈ રહ્યું છે...' : 'Save Status'}</span>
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
            disabled={isBusy || isSaving}
            data-testid={`customer_order_delete_${order.id}`}
            onClick={() => onDeleteOrder(order)}
            aria-label="ઓર્ડર કાઢી નાખો"
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

export const AdminCustomerOrdersTab: React.FC<AdminCustomerOrdersTabProps> = ({
  orders,
  focusedTarget = null,
  onClearFocusedTarget,
  isBusy,
  onToggleOrderStatus,
  onDeleteOrder,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | CustomerBookOrderStatus>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    let pending = 0;
    let shipped = 0;
    let completed = 0;
    let cancelled = 0;
    let queryCount = 0;
    let totalRevenue = 0;
    for (const o of orders) {
      if (o.status === 'shipped') shipped += 1;
      else if (o.status === 'completed') completed += 1;
      else if (o.status === 'cancelled') cancelled += 1;
      else if (o.status === 'query') queryCount += 1;
      else pending += 1;
      if (o.status !== 'cancelled') {
        totalRevenue += Number(o.totalAmount) || 0;
      }
    }
    return { pending, shipped, completed, cancelled, query: queryCount, totalRevenue };
  }, [orders]);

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
        o.id.toLowerCase().includes(q) ||
        (o.customStatus ?? '').toLowerCase().includes(q) ||
        (o.courierName ?? '').toLowerCase().includes(q) ||
        (o.trackingId ?? '').toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      const ta = getOrderTimestampSeconds(a);
      const tb = getOrderTimestampSeconds(b);
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
    return list;
  }, [orders, searchQuery, sortOrder, statusFilter]);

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
            {counts.pending}
          </p>
        </div>
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-3">
          <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">પૂર્ણ (Completed)</p>
          <p className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-0.5 tabular-nums">
            {counts.completed}
          </p>
        </div>
        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 p-3">
          <p className="text-[11px] font-bold text-blue-800 dark:text-blue-300">કુલ રકમ</p>
          <p className="text-xl font-extrabold text-[#1E3A8A] dark:text-[#93C5FD] mt-0.5 tabular-nums">
            ₹{counts.totalRevenue}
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
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'shipped', label: `Shipped (${counts.shipped})` },
                { id: 'completed', label: `Completed (${counts.completed})` },
                { id: 'cancelled', label: `Cancelled (${counts.cancelled})` },
                { id: 'query', label: `Query (${counts.query})` },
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
            placeholder="નામ, મોબાઇલ, પિનકોડ, સ્ટેટસ અથવા સરનામું શોધો..."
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
          {filteredOrders.map((order) => (
            <CustomerOrderCard
              key={order.id}
              order={order}
              isHighlighted={focusedTarget?.referenceId === order.id}
              isBusy={isBusy}
              onSaveStatus={onToggleOrderStatus}
              onDeleteOrder={onDeleteOrder}
              onNotify={onNotify}
            />
          ))}
        </div>
      )}
    </div>
  );
};
