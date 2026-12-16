import React, { useMemo, useState } from 'react';
import { Pause, Play, Plus, Search, Smartphone } from 'lucide-react';
import {
  FLOWERS,
  formatKes,
  type FlowerCategory,
  type FlowerProduct,
} from '../data/flowers';
import {
  LiveFlowerArtwork,
  type BreezeSpeed,
  type VisualMode,
} from './LiveFlowerArtwork';

interface CollectionSectionProps {
  liveMotion: boolean;
  breezeSpeed: BreezeSpeed;
  onToggleLiveMotion: () => void;
  onChangeBreezeSpeed: (speed: BreezeSpeed) => void;
  onAddToBag: (flowerId: string) => void;
  onPayMpesa: (flowerId: string) => void;
  onInspectFlower: (flower: FlowerProduct) => void;
}

const CATEGORIES: FlowerCategory[] = [
  'All',
  'Kenyan Roses',
  'Sunflowers',
  'Oriental Lilies',
  'Orchids',
  'Highland Protea',
  'Peonies',
  'Tropical',
  'Signature Mix',
];

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  liveMotion,
  breezeSpeed,
  onToggleLiveMotion,
  onChangeBreezeSpeed,
  onAddToBag,
  onPayMpesa,
  onInspectFlower,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<FlowerCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visualMode, setVisualMode] = useState<VisualMode>('photo');

  const filteredFlowers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FLOWERS.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.shortNote.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section id="arrangements" className="relative z-20 mx-auto max-w-[1280px] px-6 py-16">
      {/* Section Header & Live Botanical Animation Controls */}
      <div
        id="live-blooms"
        className="flex flex-col justify-between gap-6 border-b border-zinc-900/10 pb-8 lg:flex-row lg:items-end"
      >
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Living Botanical Catalog · Embakasi Daily Harvest
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            Signature Flower Varieties in Motion
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600">
            Every bloom features species-specific live motion—from swaying Naivasha roses to solar-rotating sunflowers. Switch between studio photography and live botanical vector previews.
          </p>
        </div>

        {/* Visual Mode, Live Motion & Breeze Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Flower visual style"
            className="flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1"
          >
            <button
              type="button"
              onClick={() => setVisualMode('photo')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                visualMode === 'photo'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Studio Photos
            </button>
            <button
              type="button"
              onClick={() => setVisualMode('svg')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                visualMode === 'svg'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Botanical SVG
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleLiveMotion}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-900/15 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {liveMotion ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
                <span>Pause Motion</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
                <span>Play Motion</span>
              </>
            )}
          </button>

          <div
            role="group"
            aria-label="Botanical breeze speed"
            className="flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1"
          >
            {(['calm', 'breeze', 'bloom'] as BreezeSpeed[]).map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => onChangeBreezeSpeed(speed)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  breezeSpeed === speed
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {speed === 'bloom' ? 'Full Bloom' : speed}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Tabs + Search Input */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#163828] text-white'
                    : 'bg-[#EFECE6] text-zinc-700 hover:bg-[#E5E0D6] hover:text-zinc-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roses, lilies, orchids..."
            aria-label="Search flower arrangements"
            className="w-full rounded-lg border border-zinc-900/15 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#163828] focus:outline-none"
          />
        </div>
      </div>

      {/* Product Grid */}
      {filteredFlowers.length === 0 ? (
        <div className="mt-10 rounded-xl border border-zinc-900/10 bg-white p-10 text-center">
          <p className="font-display text-2xl font-semibold text-zinc-900">
            No blooms matched &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="mt-1 text-sm text-zinc-600">
            Try searching for Roses, Sunflowers, Lilies, Orchids, Peonies, or Protea.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="mt-4 rounded-lg bg-[#163828] px-4 py-2 text-xs font-medium text-white hover:bg-[#1e4d37] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredFlowers.map((flower) => (
            <article
              key={flower.id}
              className="flower-card group flex flex-col overflow-hidden rounded-xl border border-zinc-900/10 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Visual Container with Live Botanical Animation */}
              <button
                type="button"
                onClick={() => onInspectFlower(flower)}
                className="relative block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#163828]"
              >
                <LiveFlowerArtwork
                  flowerId={flower.id}
                  src={flower.image}
                  alt={flower.name}
                  title={flower.name}
                  animationProfile={flower.animationProfile}
                  petalColor={flower.petalColor}
                  liveMotion={liveMotion}
                  breezeSpeed={breezeSpeed}
                  visualMode={visualMode}
                  className="aspect-[4/3] w-full"
                />
              </button>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                    <span className="truncate">
                      {flower.origin} · {flower.stemLabel}
                    </span>
                    {flower.tag && (
                      <span className="shrink-0 font-medium text-[#163828]">
                        {flower.tag}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectFlower(flower)}
                    className="mt-2 block text-left cursor-pointer"
                  >
                    <h3 className="text-base font-semibold text-zinc-900 group-hover:text-[#163828] transition-colors">
                      {flower.name}
                    </h3>
                  </button>

                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                    {flower.shortNote}
                  </p>
                </div>

                <div className="mt-5 border-t border-zinc-900/10 pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono-tabular text-base font-semibold text-zinc-900">
                      {formatKes(flower.basePriceKes)}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {flower.motionLabel} · {flower.vaseLifeDays}d fresh
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onAddToBag(flower.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-900/15 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-900 hover:bg-[#EFECE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to Bag</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onPayMpesa(flower.id)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#15803D] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pay M-Pesa</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
