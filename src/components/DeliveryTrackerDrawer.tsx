import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { EMBAKASI_ZONES, formatKes } from '../data/flowers';

export type OrderStage =
  | 'confirmed'
  | 'hand_tied'
  | 'quality_check'
  | 'en_route'
  | 'delivered';

export interface TrackedOrder {
  trackingCode: string;
  customerName: string;
  phoneMasked: string;
  zoneId: string;
  zoneName: string;
  addressNote: string;
  giftNote?: string;
  items: Array<{
    id: string;
    name: string;
    tier: string;
    quantity: number;
    unitPriceKes: number;
  }>;
  subtotalKes: number;
  deliveryFeeKes: number;
  totalKes: number;
  mpesaReceipt: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'cancelled';
  stage: OrderStage;
  riderName: string;
  riderBikePlate: string;
  riderPhone: string;
  etaMinutes: number;
  createdAt: string;
  updatedAt: string;
  history: Array<{ stage: OrderStage; label: string; timestamp: string }>;
}

interface DeliveryTrackerDrawerProps {
  isOpen: boolean;
  initialTrackingCode: string;
  onClose: () => void;
}

const STAGE_STEPS: Array<{ id: OrderStage; label: string; detail: string }> = [
  { id: 'confirmed', label: 'M-Pesa Confirmed', detail: 'Lipa Na M-Pesa receipt verified' },
  { id: 'hand_tied', label: 'Handcrafted at Embakasi Studio', detail: 'Hydrated & wrapped on Airport North Rd' },
  { id: 'quality_check', label: 'Cold-Chain & Stem Check', detail: 'Linen & water tube sealed' },
  { id: 'en_route', label: 'Rider Dispatched', detail: 'En route across Nairobi' },
  { id: 'delivered', label: 'Delivered to Recipient', detail: 'Handover complete' },
];

const STAGE_PROGRESS: Record<OrderStage, number> = {
  confirmed: 0.08,
  hand_tied: 0.24,
  quality_check: 0.4,
  en_route: 0.72,
  delivered: 1,
};

export const DeliveryTrackerDrawer: React.FC<DeliveryTrackerDrawerProps> = ({
  isOpen,
  initialTrackingCode,
  onClose,
}) => {
  const [searchCode, setSearchCode] = useState(initialTrackingCode || 'FLR-2026-8492');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [recentCodes, setRecentCodes] = useState<
    Array<{ trackingCode: string; zoneName: string; stage: OrderStage }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrder = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`);
      const data = (await res.json()) as { order?: TrackedOrder; error?: string };
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error || 'Could not locate that tracking code.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Unable to reach Embakasi dispatch server.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecent = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = (await res.json()) as {
          orders: Array<{ trackingCode: string; zoneName: string; stage: OrderStage }>;
        };
        setRecentCodes(data.orders || []);
      }
    } catch {
      // Silent error
    }
  };

  useEffect(() => {
    if (isOpen) {
      const target = initialTrackingCode || 'FLR-2026-8492';
      setSearchCode(target);
      void fetchOrder(target);
      void fetchRecent();
    }
  }, [isOpen, initialTrackingCode]);

  const handleAdvanceStage = async () => {
    if (!order || order.stage === 'delivered') return;
    setAdvancing(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(order.trackingCode)}/advance`,
        { method: 'POST' }
      );
      const data = (await res.json()) as { order?: TrackedOrder };
      if (res.ok && data.order) {
        setOrder(data.order);
        void fetchRecent();
      }
    } finally {
      setAdvancing(false);
    }
  };

  if (!isOpen) return null;

  const studioX = 275;
  const studioY = 118;
  const destZone =
    EMBAKASI_ZONES.find((z) => z.id === order?.zoneId) ?? EMBAKASI_ZONES[2];
  const progress = order ? STAGE_PROGRESS[order.stage] : 0;
  const riderX = studioX + (destZone.mapX - studioX) * progress;
  const riderY = studioY + (destZone.mapY - studioY) * progress;
  const currentStageIdx = order
    ? STAGE_STEPS.findIndex((s) => s.id === order.stage)
    : -1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Nairobi Delivery Tracker"
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-zinc-900/10 bg-[#F8F7F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-900/10 bg-white px-6 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Embakasi Hub · Live Nairobi Dispatch Radar
            </p>
            <h2 className="font-display text-2xl font-semibold text-zinc-900">
              Track Your Floral Delivery
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delivery tracker"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-900/10 text-zinc-700 hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchOrder(searchCode);
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="FLR-2026-8492 or FLR-EMB-8421"
                className="font-mono-tabular w-full rounded-lg border border-zinc-900/15 bg-white py-2.5 pl-9 pr-3 text-sm uppercase text-zinc-900 focus:border-[#163828] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#163828] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1e4d37] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Locate Order
            </button>
          </form>

          {recentCodes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500">Active:</span>
              {recentCodes.slice(0, 4).map((item) => (
                <button
                  key={item.trackingCode}
                  type="button"
                  onClick={() => {
                    setSearchCode(item.trackingCode);
                    void fetchOrder(item.trackingCode);
                  }}
                  className={`font-mono-tabular rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    order?.trackingCode === item.trackingCode
                      ? 'bg-[#163828] text-white'
                      : 'border border-zinc-900/10 bg-white text-zinc-700 hover:bg-[#EFECE6]'
                  }`}
                >
                  {item.trackingCode}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-zinc-900/10 bg-white p-8 text-center text-sm text-zinc-600">
              Syncing live Embakasi courier telemetry...
            </div>
          )}

          {error && !loading && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              {error}
            </div>
          )}

          {order && !loading && (
            <>
              <div className="overflow-hidden rounded-xl border border-zinc-900/10 bg-white">
                <div className="flex items-center justify-between border-b border-zinc-900/10 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Navigation className="h-4 w-4 text-[#163828]" aria-hidden="true" />
                    <span className="font-mono-tabular text-xs font-semibold text-zinc-900">
                      {order.trackingCode}
                    </span>
                    <span className="text-xs text-zinc-500">· {order.zoneName}</span>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[#15803D]">
                    {order.stage === 'delivered'
                      ? 'Delivered'
                      : `ETA ${order.etaMinutes} min`}
                  </span>
                </div>

                {/* Nairobi Dispatch Corridor SVG Map */}
                <div className="relative bg-[#F3F1EC]">
                  <svg
                    viewBox="0 0 420 215"
                    className="h-52 w-full"
                    role="img"
                    aria-label={`Live Nairobi dispatch map from Embakasi Hub to ${order.zoneName}`}
                  >
                    <g stroke="#E2DDD3" strokeWidth="1">
                      <line x1="0" y1="50" x2="420" y2="50" />
                      <line x1="0" y1="105" x2="420" y2="105" />
                      <line x1="0" y1="160" x2="420" y2="160" />
                      <line x1="105" y1="0" x2="105" y2="215" />
                      <line x1="210" y1="0" x2="210" y2="215" />
                      <line x1="315" y1="0" x2="315" y2="215" />
                    </g>

                    {/* Nairobi Road Corridors */}
                    <path d="M 35 45 Q 160 85 385 160" stroke="#DDD7CA" strokeWidth="6" fill="none" />
                    <path d="M 190 15 L 285 205" stroke="#DDD7CA" strokeWidth="5" fill="none" />
                    <text x="152" y="102" fontSize="8.5" fill="#71717A" fontFamily="Plus Jakarta Sans">
                      Airport North / Mombasa Rd
                    </text>

                    {/* Nairobi Delivery Nodes */}
                    {EMBAKASI_ZONES.map((z) => (
                      <g key={z.id}>
                        <circle
                          cx={z.mapX}
                          cy={z.mapY}
                          r={z.id === destZone.id ? 5 : 3}
                          fill={z.id === destZone.id ? '#15803D' : '#A1A1AA'}
                        />
                        <text
                          x={z.mapX + 7}
                          y={z.mapY + 3}
                          fontSize="8.5"
                          fontWeight={z.id === destZone.id ? '600' : '400'}
                          fill={z.id === destZone.id ? '#18181B' : '#71717A'}
                          fontFamily="Plus Jakarta Sans"
                        >
                          {z.name.split('(')[0].split('/')[0].trim()}
                        </text>
                      </g>
                    ))}

                    {/* Active Route Line */}
                    <line
                      x1={studioX}
                      y1={studioY}
                      x2={destZone.mapX}
                      y2={destZone.mapY}
                      stroke="#163828"
                      strokeWidth="2.5"
                      className="anim-route-flow"
                    />

                    {/* Embakasi Studio Origin */}
                    <circle cx={studioX} cy={studioY} r="7" fill="#163828" />
                    <circle cx={studioX} cy={studioY} r="3" fill="#FFFFFF" />
                    <text
                      x={studioX - 28}
                      y={studioY + 18}
                      fontSize="9"
                      fontWeight="600"
                      fill="#163828"
                      fontFamily="Plus Jakarta Sans"
                    >
                      Embakasi Hub
                    </text>

                    {/* Live Rider Position Marker */}
                    <g
                      style={{
                        transform: `translate(${riderX}px, ${riderY}px)`,
                        transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      <circle r="11" fill="#15803D" fillOpacity="0.2" />
                      <circle r="6" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
                    </g>
                  </svg>
                </div>

                {/* Rider & Destination Strip */}
                <div className="grid grid-cols-1 gap-3 border-t border-zinc-900/10 px-4 py-3.5 sm:grid-cols-2">
                  <div className="text-xs">
                    <p className="text-zinc-500">Assigned Rider & Bike</p>
                    <p className="mt-0.5 font-semibold text-zinc-900">
                      {order.riderName} · <span className="font-mono-tabular">{order.riderBikePlate}</span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-zinc-600 font-mono-tabular">
                      <Phone className="h-3 w-3" aria-hidden="true" />
                      <span>{order.riderPhone}</span>
                    </p>
                  </div>
                  <div className="text-xs">
                    <p className="text-zinc-500">Drop-Off Address</p>
                    <p className="mt-0.5 font-semibold text-zinc-900">{order.addressNote}</p>
                    <p className="mt-0.5 text-zinc-600">
                      M-Pesa Receipt:{' '}
                      <span className="font-mono-tabular font-medium text-zinc-900">
                        {order.mpesaReceipt || 'Pending'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* 5-Stage Timeline */}
              <div className="rounded-xl border border-zinc-900/10 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Dispatch Milestones
                  </h3>
                  {order.stage !== 'delivered' && order.paymentStatus === 'paid' && (
                    <button
                      type="button"
                      disabled={advancing}
                      onClick={handleAdvanceStage}
                      className="inline-flex items-center gap-1.5 rounded-md border border-zinc-900/15 bg-[#F8F7F4] px-2.5 py-1.5 text-xs font-medium text-zinc-800 hover:bg-[#EFECE6] disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${advancing ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>Simulate Next Stage</span>
                    </button>
                  )}
                </div>

                <ol className="mt-4 space-y-4">
                  {STAGE_STEPS.map((step, idx) => {
                    const completed = idx <= currentStageIdx;
                    const isCurrent = idx === currentStageIdx;
                    const logEntry = order.history.find((h) => h.stage === step.id);

                    return (
                      <li key={step.id} className="flex items-start gap-3">
                        <div className="mt-0.5 shrink-0">
                          {completed ? (
                            <CheckCircle2
                              className={`h-4 w-4 ${
                                isCurrent ? 'text-[#15803D]' : 'text-[#163828]'
                              }`}
                              aria-hidden="true"
                            />
                          ) : (
                            <Clock className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                          )}
                        </div>
                        <div className="flex flex-1 items-baseline justify-between gap-2">
                          <div>
                            <p
                              className={`text-sm font-medium ${
                                completed ? 'text-zinc-900' : 'text-zinc-400'
                              }`}
                            >
                              {step.label}
                            </p>
                            <p className="text-xs text-zinc-500">{step.detail}</p>
                          </div>
                          {logEntry && (
                            <span className="font-mono-tabular text-xs text-zinc-500 shrink-0">
                              {logEntry.timestamp}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Order Summary & Complimentary Gift Note */}
              <div className="rounded-xl border border-zinc-900/10 bg-white p-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600">Recipient</span>
                  <span className="font-medium text-zinc-900">{order.customerName}</span>
                </div>
                {order.giftNote && (
                  <div className="mt-2 flex items-start justify-between gap-4 border-t border-zinc-900/10 pt-2 text-xs">
                    <span className="text-zinc-500 shrink-0">Card Message</span>
                    <span className="text-right italic text-zinc-800">&ldquo;{order.giftNote}&rdquo;</span>
                  </div>
                )}
                <div className="mt-2 space-y-1 border-t border-zinc-900/10 pt-2">
                  {order.items.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="flex items-center justify-between text-xs">
                      <span className="text-zinc-600">
                        {item.quantity}x {item.name} ({item.tier})
                      </span>
                      <span className="font-mono-tabular text-zinc-900">
                        {formatKes(item.unitPriceKes * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-900/10 pt-3 font-semibold text-zinc-900">
                  <span>Total Paid via M-Pesa</span>
                  <span className="font-mono-tabular">{formatKes(order.totalKes)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
