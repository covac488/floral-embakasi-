import React, { useState } from 'react';
import { Clock, MapPin, Navigation, Search } from 'lucide-react';
import { EMBAKASI_ZONES, formatKes } from '../data/flowers';

interface EmbakasiStudioSectionProps {
  onOpenTracker: (trackingCode?: string) => void;
}

const SAMPLE_TRACKING_CODES = [
  { code: 'FLR-2026-8492', label: 'FLR-2026-8492 · Syokimau' },
  { code: 'FLR-EMB-8421', label: 'FLR-EMB-8421 · Nyayo Estate' },
  { code: 'FLR-EMB-7904', label: 'FLR-EMB-7904 · Fedha Rd' },
  { code: 'FLR-EMB-6112', label: 'FLR-EMB-6112 · Pipeline' },
];

export const EmbakasiStudioSection: React.FC<EmbakasiStudioSectionProps> = ({
  onOpenTracker,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState(EMBAKASI_ZONES[0].id);
  const [trackingInput, setTrackingInput] = useState('FLR-2026-8492');

  const activeZone =
    EMBAKASI_ZONES.find((z) => z.id === selectedZoneId) ?? EMBAKASI_ZONES[0];

  const handleSubmitTrack = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenTracker(trackingInput.trim().toUpperCase() || 'FLR-2026-8492');
  };

  return (
    <section
      id="embakasi-studio"
      className="relative z-20 border-t border-zinc-900/10 bg-[#EFECE6]/75 py-16"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Embakasi Studio & Nairobi Dispatch Zones */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Flagship Workshop · Embakasi, Nairobi, Kenya
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              Rooted in Embakasi, delivering across Nairobi
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600">
              Visit our cold-chain floral workshop along Airport North Road, near Fedha and Tassia Stage in Embakasi, Nairobi. Walk-in hand-tied wrapping and instant M-Pesa Till (849210) payments are open daily from 7:00 AM to 9:30 PM.
            </p>

            {/* Zone Selector */}
            <div className="mt-6">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Nairobi Same-Day Dispatch Zones
              </span>
              <div className="mt-3 flex flex-wrap gap-2">
                {EMBAKASI_ZONES.map((zone) => {
                  const active = zone.id === selectedZoneId;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZoneId(zone.id)}
                      className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#163828] text-white'
                          : 'bg-white text-zinc-700 border border-zinc-900/10 hover:bg-zinc-50'
                      }`}
                    >
                      {zone.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Zone Details */}
            <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-zinc-900/10 bg-white p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-zinc-500">Dispatch Corridor</p>
                <p className="mt-1 text-sm font-semibold text-zinc-900">
                  {activeZone.routeLabel}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Estimated Arrival</p>
                <p className="font-mono-tabular mt-1 flex items-center gap-1.5 text-sm font-semibold text-zinc-900">
                  <Clock className="h-4 w-4 text-[#163828]" aria-hidden="true" />
                  <span>{activeZone.etaMinutes} mins</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">Courier Fee</p>
                <p className="font-mono-tabular mt-1 text-sm font-semibold text-zinc-900">
                  {formatKes(activeZone.feeKes)} (Free &gt; KES 4,500)
                </p>
              </div>
            </div>
          </div>

          {/* Right: Live Doorstep Tracking Lookup Panel */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-xl border border-zinc-900/10 bg-white p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#163828]">
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>Live Nairobi Dispatch Radar</span>
                </div>

                <h3 className="font-display mt-2 text-2xl font-semibold text-zinc-900">
                  Track your Embakasi courier
                </h3>
                <p className="mt-2 text-sm text-zinc-600">
                  Enter your floral tracking reference after M-Pesa checkout to follow cold-chain wrapping and real-time rider movement across Nairobi.
                </p>

                <form onSubmit={handleSubmitTrack} className="mt-5 space-y-3">
                  <label htmlFor="tracking-code-input" className="block text-xs font-medium text-zinc-700">
                    Tracking Reference
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                        aria-hidden="true"
                      />
                      <input
                        id="tracking-code-input"
                        type="text"
                        value={trackingInput}
                        onChange={(e) => setTrackingInput(e.target.value)}
                        placeholder="FLR-2026-8492"
                        className="font-mono-tabular w-full rounded-lg border border-zinc-900/15 bg-[#F8F7F4] py-2.5 pl-9 pr-3 text-sm uppercase text-zinc-900 focus:border-[#163828] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#163828] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1e4d37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      <span>Track Order</span>
                    </button>
                  </div>
                </form>

                <div className="mt-5 border-t border-zinc-900/10 pt-4">
                  <p className="text-xs text-zinc-500">Active Nairobi dispatches today:</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {SAMPLE_TRACKING_CODES.map((sample) => (
                      <button
                        key={sample.code}
                        type="button"
                        onClick={() => {
                          setTrackingInput(sample.code);
                          onOpenTracker(sample.code);
                        }}
                        className="font-mono-tabular rounded-md border border-zinc-900/10 bg-[#F8F7F4] px-2.5 py-1.5 text-xs text-zinc-700 hover:border-[#163828] hover:text-[#163828] transition-colors cursor-pointer"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-zinc-900/10 pt-4 text-xs text-zinc-500">
                Airport North Rd, Embakasi · Daily 7:00 AM – 9:30 PM · +254 712 489 300
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
