import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  EMBAKASI_ZONES,
  FLOWERS,
  FREE_DELIVERY_THRESHOLD_KES,
  TIER_OPTIONS,
  formatKes,
  type ArrangementTier,
  type CartItem,
} from '../data/flowers';
import { BotanicalSpecimenSvg } from './BotanicalSpecimenSvg';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, tier: ArrangementTier, delta: number) => void;
  onRemoveItem: (productId: string, tier: ArrangementTier) => void;
  onClearBag: () => void;
  onTrackNewOrder: (trackingCode: string) => void;
}

type CheckoutStep = 'bag' | 'stk_prompt' | 'paid';

interface StkSessionInfo {
  checkoutRequestId: string;
  trackingCode: string;
  amountKes: number;
  phoneMasked: string;
  mode: 'daraja' | 'sandbox';
  customerMessage: string;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onTrackNewOrder,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [zoneId, setZoneId] = useState('fedha');
  const [addressNote, setAddressNote] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [step, setStep] = useState<CheckoutStep>('bag');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stkSession, setStkSession] = useState<StkSessionInfo | null>(null);
  const [mpesaReceipt, setMpesaReceipt] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (step !== 'stk_prompt' || !stkSession || stkSession.mode !== 'daraja') return;

    const timer = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/mpesa/status/${encodeURIComponent(stkSession.checkoutRequestId)}`
        );
        const data = (await res.json()) as {
          status?: string;
          mpesaReceipt?: string;
          failureReason?: string;
        };
        if (data.status === 'paid') {
          setMpesaReceipt(data.mpesaReceipt || '');
          setStep('paid');
          onClearBag();
          window.clearInterval(timer);
        } else if (data.status === 'failed' || data.status === 'cancelled') {
          setError(data.failureReason || 'M-Pesa transaction was cancelled.');
          setStep('bag');
          window.clearInterval(timer);
        }
      } catch {
        // Keep polling
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [step, stkSession, onClearBag]);

  if (!isOpen) return null;

  const resolvedLines = items
    .map((cartItem) => {
      const product = FLOWERS.find((f) => f.id === cartItem.productId);
      const tier = TIER_OPTIONS.find((t) => t.id === cartItem.tier) ?? TIER_OPTIONS[0];
      if (!product) return null;
      const unitPriceKes = product.basePriceKes + tier.addonKes;
      return {
        ...cartItem,
        product,
        tierLabel: tier.label,
        unitPriceKes,
        lineTotalKes: unitPriceKes * cartItem.quantity,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotalKes = resolvedLines.reduce((acc, line) => acc + line.lineTotalKes, 0);
  const selectedZone =
    EMBAKASI_ZONES.find((z) => z.id === zoneId) ?? EMBAKASI_ZONES[0];
  const deliveryFeeKes =
    subtotalKes === 0 || subtotalKes >= FREE_DELIVERY_THRESHOLD_KES
      ? 0
      : selectedZone.feeKes;
  const totalKes = subtotalKes + deliveryFeeKes;

  const handlePayWithMpesa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (resolvedLines.length === 0) {
      setError('Add at least one bouquet before paying with M-Pesa.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: mpesaPhone,
          customerName: customerName.trim() || 'Embakasi Guest',
          zoneId,
          addressNote:
            addressNote.trim() || `${selectedZone.name}, Nairobi`,
          giftNote: giftNote.trim(),
          items: resolvedLines.map((l) => ({
            id: l.productId,
            tier: l.tier,
            quantity: l.quantity,
          })),
        }),
      });

      const data = (await res.json()) as StkSessionInfo & { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not initiate M-Pesa STK Push.');
        return;
      }

      setStkSession(data);
      setStep('stk_prompt');
    } catch {
      setError('Network error while connecting to M-Pesa Express.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxConfirm = async (action: 'confirm' | 'cancel') => {
    if (!stkSession) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/mpesa/confirm-sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checkoutRequestId: stkSession.checkoutRequestId,
          action,
        }),
      });
      const data = (await res.json()) as {
        status?: string;
        mpesaReceipt?: string;
        failureReason?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || 'Unable to process sandbox response.');
        return;
      }

      if (data.status === 'paid') {
        setMpesaReceipt(data.mpesaReceipt || '');
        setStep('paid');
        onClearBag();
      } else {
        setError(data.failureReason || 'M-Pesa prompt cancelled.');
        setStep('bag');
      }
    } catch {
      setError('Could not confirm M-Pesa payment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bouquet Bag and M-Pesa Checkout"
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-zinc-900/10 bg-[#F8F7F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-900/10 bg-white px-6 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Embakasi Hub · Lipa Na M-Pesa
            </p>
            <h2 className="font-display text-2xl font-semibold text-zinc-900">
              {step === 'paid'
                ? 'Asante! Order Confirmed'
                : step === 'stk_prompt'
                ? 'M-Pesa STK Prompt'
                : 'Your Bouquet Bag'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              if (step === 'paid') setStep('bag');
              onClose();
            }}
            aria-label="Close bouquet bag"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-900/10 text-zinc-700 hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 p-6">
          {step === 'paid' && stkSession ? (
            <div className="space-y-5 rounded-xl border border-zinc-900/10 bg-white p-6">
              <div className="flex items-center gap-3 text-[#15803D]">
                <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900">
                    M-Pesa Payment Received
                  </h3>
                  <p className="text-xs text-zinc-600">
                    Our Embakasi florists have received your order and are wrapping your stems.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 border-y border-zinc-900/10 py-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-500">M-Pesa Receipt</span>
                  <span className="font-mono-tabular font-semibold text-zinc-900">
                    {mpesaReceipt}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Tracking Code</span>
                  <span className="font-mono-tabular font-semibold text-[#163828]">
                    {stkSession.trackingCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Amount Paid</span>
                  <span className="font-mono-tabular font-semibold text-zinc-900">
                    {formatKes(stkSession.amountKes)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Delivery Zone</span>
                  <span className="font-medium text-zinc-900">{selectedZone.name}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const code = stkSession.trackingCode;
                  setStep('bag');
                  onTrackNewOrder(code);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#163828] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1e4d37] transition-colors cursor-pointer"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Track Live Rider Delivery</span>
              </button>
            </div>
          ) : step === 'stk_prompt' && stkSession ? (
            <div className="space-y-5 rounded-xl border border-zinc-900/10 bg-white p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#15803D]/10 text-[#15803D]">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-900">
                    Check Your Phone
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600">{stkSession.customerMessage}</p>
                </div>
              </div>

              <div className="space-y-2 rounded-lg border border-zinc-900/10 bg-[#F8F7F4] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Merchant</span>
                  <span className="font-semibold text-zinc-900">Floral Embakasi · Till 849210</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Phone</span>
                  <span className="font-mono-tabular text-zinc-900">{stkSession.phoneMasked}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Amount</span>
                  <span className="font-mono-tabular font-semibold text-zinc-900">
                    {formatKes(stkSession.amountKes)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Account Ref</span>
                  <span className="font-mono-tabular text-zinc-900">{stkSession.trackingCode}</span>
                </div>
              </div>

              {stkSession.mode === 'sandbox' ? (
                <div className="space-y-3 border-t border-zinc-900/10 pt-4">
                  <p className="text-xs text-zinc-600">
                    Enter M-Pesa PIN simulation (switches automatically to live Safaricom STK Push when Daraja secrets are configured):
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSandboxConfirm('cancel')}
                      className="rounded-lg border border-zinc-900/15 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-[#EFECE6] cursor-pointer"
                    >
                      Cancel Prompt
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleSandboxConfirm('confirm')}
                      className="rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? 'Confirming...' : 'Confirm M-Pesa PIN'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-500">
                  Waiting for Safaricom M-Pesa confirmation callback...
                </p>
              )}
            </div>
          ) : resolvedLines.length === 0 ? (
            <div className="rounded-xl border border-zinc-900/10 bg-white p-8 text-center">
              <p className="font-display text-2xl font-semibold text-zinc-900">
                Your bouquet bag is empty
              </p>
              <p className="mt-2 text-sm text-zinc-600">
                Select any live bloom from our Embakasi collection to pay via M-Pesa.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-lg bg-[#163828] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1e4d37] cursor-pointer"
              >
                Explore Blooms
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Bag Items */}
              <div className="divide-y divide-zinc-900/10 rounded-xl border border-zinc-900/10 bg-white">
                {resolvedLines.map((line) => (
                  <div
                    key={`${line.productId}-${line.tier}`}
                    className="flex items-center gap-4 p-4"
                  >
                    {line.product.image ? (
                      <img
                        src={line.product.image}
                        alt={line.product.name}
                        referrerPolicy="no-referrer"
                        className="h-16 w-20 shrink-0 rounded-lg bg-[#EFECE6] object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-[#EFECE6]">
                        <BotanicalSpecimenSvg
                          flowerId={line.product.id}
                          liveMotion={false}
                          className="h-14 w-14"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-zinc-900">
                        {line.product.name}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {line.tierLabel} · {formatKes(line.unitPriceKes)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${line.product.name}`}
                          onClick={() => onUpdateQty(line.productId, line.tier, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded border border-zinc-900/15 text-zinc-700 hover:bg-[#EFECE6] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-tabular w-6 text-center text-xs font-semibold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${line.product.name}`}
                          onClick={() => onUpdateQty(line.productId, line.tier, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded border border-zinc-900/15 text-zinc-700 hover:bg-[#EFECE6] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${line.product.name}`}
                          onClick={() => onRemoveItem(line.productId, line.tier)}
                          className="ml-auto text-zinc-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery & M-Pesa Form */}
              <form
                onSubmit={handlePayWithMpesa}
                className="space-y-4 rounded-xl border border-zinc-900/10 bg-white p-5"
              >
                <h3 className="text-sm font-semibold text-zinc-900">
                  Nairobi Delivery & M-Pesa Express
                </h3>

                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-zinc-700">
                    Recipient Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Wanjiku Kamau"
                    className="mt-1 w-full rounded-lg border border-zinc-900/15 bg-[#F8F7F4] px-3 py-2 text-sm text-zinc-900 focus:border-[#163828] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-zone" className="block text-xs font-medium text-zinc-700">
                    Nairobi Delivery Location
                  </label>
                  <select
                    id="checkout-zone"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-900/15 bg-[#F8F7F4] px-3 py-2 text-sm text-zinc-900 focus:border-[#163828] focus:bg-white focus:outline-none"
                  >
                    {EMBAKASI_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} — {formatKes(z.feeKes)} ({z.etaMinutes} min)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-medium text-zinc-700">
                    Estate, Gate or Building Instructions
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    value={addressNote}
                    onChange={(e) => setAddressNote(e.target.value)}
                    placeholder="e.g. Nyayo Estate, Court 14, Gate B"
                    className="mt-1 w-full rounded-lg border border-zinc-900/15 bg-[#F8F7F4] px-3 py-2 text-sm text-zinc-900 focus:border-[#163828] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-gift-note" className="block text-xs font-medium text-zinc-700">
                    Complimentary Card Message (Optional)
                  </label>
                  <input
                    id="checkout-gift-note"
                    type="text"
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="e.g. Happy Anniversary my love!"
                    className="mt-1 w-full rounded-lg border border-zinc-900/15 bg-[#F8F7F4] px-3 py-2 text-sm text-zinc-900 focus:border-[#163828] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-mpesa" className="block text-xs font-medium text-zinc-700">
                    Safaricom M-Pesa Phone Number
                  </label>
                  <input
                    id="checkout-mpesa"
                    type="tel"
                    required
                    value={mpesaPhone}
                    onChange={(e) => setMpesaPhone(e.target.value)}
                    placeholder="0712 345 678 or 254712345678"
                    className="font-mono-tabular mt-1 w-full rounded-lg border border-zinc-900/15 bg-[#F8F7F4] px-3 py-2 text-sm text-zinc-900 focus:border-[#15803D] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Totals */}
                <div className="space-y-2 border-t border-zinc-900/10 pt-3 text-sm">
                  <div className="flex justify-between text-zinc-600">
                    <span>Blooms Subtotal</span>
                    <span className="font-mono-tabular">{formatKes(subtotalKes)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Nairobi Rider ({selectedZone.name.split('(')[0].trim()})</span>
                    <span className="font-mono-tabular">
                      {deliveryFeeKes === 0 ? 'Free' : formatKes(deliveryFeeKes)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-900/10 pt-2 text-base font-semibold text-zinc-900">
                    <span>Total Payable</span>
                    <span className="font-mono-tabular">{formatKes(totalKes)}</span>
                  </div>
                </div>

                {error && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-3.5 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Sending M-Pesa Prompt...'
                      : `Pay ${formatKes(totalKes)} via M-Pesa`}
                  </span>
                </button>

                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                    <span>Lipa Na M-Pesa Express</span>
                  </span>
                  <span className="font-mono-tabular">Buy Goods Till: 849210</span>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
