import React, { useState } from 'react';
import { ArrowRight, MapPin, Smartphone } from 'lucide-react';
import { FLOWERS, formatKes } from '../data/flowers';
import {
  LiveFlowerArtwork,
  type BreezeSpeed,
  type VisualMode,
} from './LiveFlowerArtwork';

interface HeroSectionProps {
  liveMotion: boolean;
  breezeSpeed: BreezeSpeed;
  onOpenTracker: (trackingCode?: string) => void;
  onQuickPayFlower: (flowerId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  liveMotion,
  breezeSpeed,
  onOpenTracker,
  onQuickPayFlower,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [heroMode, setHeroMode] = useState<VisualMode>('photo');
  const featured = FLOWERS[activeIndex] ?? FLOWERS[0];

  return (
    <section id="top" className="relative z-20 border-b border-zinc-900/10 bg-[#F8F7F4]/90">
      <div className="mx-auto max-w-[1280px] px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-zinc-500">
                Embakasi Studio · Airport North Rd, Nairobi, Kenya
              </p>

              <h1
                className="font-display mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-zinc-900 sm:text-5xl lg:text-[3.5rem]"
                style={{ textWrap: 'balance' }}
              >
                Living Kenyan blooms, arranged with soul in Embakasi.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600">
                Harvested fresh from highland farms in Naivasha, Limuru, and Timau and styled at our Embakasi studio. Preview each species in living motion, pay via M-Pesa Express, and track your Nairobi rider in real time.
              </p>

              {/* Primary, M-Pesa Express, and Tracking Actions */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#arrangements"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#163828] px-5 py-3 text-sm font-medium text-white hover:bg-[#1e4d37] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163828] focus-visible:ring-offset-2"
                >
                  <span>Explore Live Blooms</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => onQuickPayFlower(featured.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>M-Pesa Checkout</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenTracker('FLR-2026-8492')}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-900/20 bg-white px-5 py-3 text-sm font-medium text-zinc-900 hover:border-zinc-900/40 hover:bg-[#EFECE6]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163828]"
                >
                  <MapPin className="h-4 w-4 text-[#163828]" aria-hidden="true" />
                  <span>Track Delivery</span>
                </button>
              </div>
            </div>

            {/* Interactive Live Flower Type Preview Selector */}
            <div className="mt-10 border-t border-zinc-900/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Interactive Species Motion
                </span>
                <div className="flex items-center gap-1 rounded-md bg-[#EFECE6] p-0.5">
                  <button
                    type="button"
                    onClick={() => setHeroMode('photo')}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      heroMode === 'photo'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Studio Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode('svg')}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      heroMode === 'svg'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Live Botanical SVG
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {FLOWERS.map((flower, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={flower.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#163828] text-white'
                          : 'bg-[#EFECE6] text-zinc-700 hover:bg-[#E5E0D6] hover:text-zinc-900'
                      }`}
                    >
                      {flower.category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Showcase Column */}
          <div className="flex flex-col lg:col-span-6">
            <div className="relative flex flex-1 flex-col overflow-hidden rounded-xl border border-zinc-900/10 bg-white">
              <LiveFlowerArtwork
                flowerId={featured.id}
                src={featured.image}
                alt={featured.name}
                title={featured.name}
                animationProfile={featured.animationProfile}
                petalColor={featured.petalColor}
                liveMotion={liveMotion}
                breezeSpeed={breezeSpeed}
                visualMode={heroMode}
                className="aspect-[4/3] w-full flex-1"
              />
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-900/10 bg-white px-5 py-4">
                <div className="min-w-0">
                  <p className="text-xs text-zinc-500">
                    {featured.category} · {featured.origin} · {featured.motionLabel}
                  </p>
                  <p className="mt-0.5 truncate text-base font-semibold text-zinc-900">
                    {featured.name}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-tabular text-sm font-semibold text-zinc-900">
                    {formatKes(featured.basePriceKes)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQuickPayFlower(featured.id)}
                    className="rounded-md bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Pay M-Pesa
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Storefront Proof Strip */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-zinc-900/10 pt-8 md:grid-cols-4">
          <div>
            <p className="font-mono-tabular text-lg font-semibold text-zinc-900">20–45 min</p>
            <p className="mt-1 text-xs text-zinc-500">Embakasi & Syokimau express rider</p>
          </div>
          <div>
            <p className="font-mono-tabular text-lg font-semibold text-zinc-900">M-Pesa STK</p>
            <p className="mt-1 text-xs text-zinc-500">Buy Goods Till 849210 instant checkout</p>
          </div>
          <div>
            <p className="font-mono-tabular text-lg font-semibold text-zinc-900">100% Kenyan</p>
            <p className="mt-1 text-xs text-zinc-500">Naivasha, Limuru & Timau highland stems</p>
          </div>
          <div>
            <p className="font-mono-tabular text-lg font-semibold text-zinc-900">8 Varieties</p>
            <p className="mt-1 text-xs text-zinc-500">Studio photography & live SVG motion</p>
          </div>
        </div>
      </div>
    </section>
  );
};
