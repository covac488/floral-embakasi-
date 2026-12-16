import React, { useState } from 'react';
import { X, Smartphone, Plus, Wind } from 'lucide-react';
import {
  TIER_OPTIONS,
  formatKes,
  type ArrangementTier,
  type FlowerProduct,
} from '../data/flowers';
import {
  LiveFlowerArtwork,
  type BreezeSpeed,
  type VisualMode,
} from './LiveFlowerArtwork';

interface ProductInspectorModalProps {
  flower: FlowerProduct | null;
  liveMotion: boolean;
  breezeSpeed: BreezeSpeed;
  onChangeBreezeSpeed: (speed: BreezeSpeed) => void;
  onClose: () => void;
  onAddToBag: (flowerId: string, tier: ArrangementTier) => void;
  onPayMpesa: (flowerId: string, tier: ArrangementTier) => void;
}

export const ProductInspectorModal: React.FC<ProductInspectorModalProps> = ({
  flower,
  liveMotion,
  breezeSpeed,
  onChangeBreezeSpeed,
  onClose,
  onAddToBag,
  onPayMpesa,
}) => {
  const [selectedTier, setSelectedTier] = useState<ArrangementTier>('standard');
  const [visualMode, setVisualMode] = useState<VisualMode>('photo');

  if (!flower) return null;

  const tierOption = TIER_OPTIONS.find((t) => t.id === selectedTier) ?? TIER_OPTIONS[0];
  const finalPrice = flower.basePriceKes + tierOption.addonKes;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={flower.name}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl border border-zinc-900/15 bg-white shadow-2xl md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close flower inspector"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-900/10 bg-white/95 text-zinc-700 hover:bg-[#EFECE6] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Live Specimen Stage */}
        <div className="flex flex-col bg-[#EFECE6] md:col-span-6">
          <LiveFlowerArtwork
            flowerId={flower.id}
            src={flower.image}
            alt={flower.name}
            title={flower.name}
            animationProfile={flower.animationProfile}
            petalColor={flower.petalColor}
            liveMotion={liveMotion}
            breezeSpeed={breezeSpeed}
            visualMode={flower.image ? visualMode : 'svg'}
            className="aspect-[4/3] w-full flex-1"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-900/10 bg-white px-5 py-3">
            <div className="flex items-center gap-1.5 text-xs text-zinc-600">
              <Wind className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
              <span>{flower.motionLabel}</span>
            </div>

            <div className="flex items-center gap-2">
              {flower.image && (
                <div className="flex items-center gap-0.5 rounded-md bg-[#EFECE6] p-0.5">
                  <button
                    type="button"
                    onClick={() => setVisualMode('photo')}
                    className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                      visualMode === 'photo'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600'
                    }`}
                  >
                    Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode('svg')}
                    className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                      visualMode === 'svg'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600'
                    }`}
                  >
                    SVG
                  </button>
                </div>
              )}

              <div className="flex items-center gap-0.5 rounded-md bg-[#EFECE6] p-0.5">
                {(['calm', 'breeze', 'bloom'] as BreezeSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onChangeBreezeSpeed(spd)}
                    className={`rounded px-2 py-1 text-[11px] font-medium capitalize cursor-pointer ${
                      breezeSpeed === spd
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {spd === 'bloom' ? 'Full' : spd}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-8">
          <div>
            <p className="text-xs text-zinc-500">
              {flower.category} · {flower.origin} · {flower.stemLabel}
            </p>
            <h3 className="font-display mt-2 text-3xl font-semibold text-zinc-900">
              {flower.name}
            </h3>
            <p className="font-mono-tabular mt-2 text-xl font-semibold text-zinc-900">
              {formatKes(finalPrice)}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-zinc-600">
              {flower.botanicalDescription}
            </p>

            <div className="mt-4 border-y border-zinc-900/10 py-3 text-xs text-zinc-600">
              <span>Scent: {flower.scentProfile}</span>
              <span className="mx-2 text-zinc-300">·</span>
              <span>Vase life: {flower.vaseLifeDays} days</span>
            </div>

            {/* Arrangement Tier Selector */}
            <div className="mt-5">
              <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Select Arrangement Size
              </span>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {TIER_OPTIONS.map((tier) => {
                  const active = tier.id === selectedTier;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTier(tier.id)}
                      className={`rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#163828] bg-[#163828]/5'
                          : 'border-zinc-900/10 bg-white hover:bg-[#F8F7F4]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-zinc-900">{tier.label}</p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">{tier.stemBonus}</p>
                      <p className="font-mono-tabular mt-1 text-xs font-medium text-zinc-800">
                        {tier.addonKes === 0 ? 'Base' : `+${formatKes(tier.addonKes)}`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                onAddToBag(flower.id, selectedTier);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-900/15 bg-white px-4 py-3 text-sm font-semibold text-zinc-900 hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add to Bag</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onPayMpesa(flower.id, selectedTier);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Pay with M-Pesa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
