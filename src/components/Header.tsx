import React from 'react';
import { ShoppingBag, MapPin } from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenTracker: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  bagCount,
  onOpenBag,
  onOpenTracker,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-900/10 bg-[#F8F7F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-3xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163828] rounded"
        >
          floral
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <a
            href="#arrangements"
            className="whitespace-nowrap shrink-0 hover:text-zinc-900 hover:underline underline-offset-4 transition-colors"
          >
            Arrangements
          </a>
          <a
            href="#live-blooms"
            className="whitespace-nowrap shrink-0 hover:text-zinc-900 hover:underline underline-offset-4 transition-colors"
          >
            Live Blooms
          </a>
          <a
            href="#embakasi-studio"
            className="whitespace-nowrap shrink-0 hover:text-zinc-900 hover:underline underline-offset-4 transition-colors"
          >
            Embakasi Studio
          </a>
          <button
            type="button"
            onClick={onOpenTracker}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-zinc-800 font-medium hover:text-[#163828] hover:underline underline-offset-4 transition-colors cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 text-[#163828]" aria-hidden="true" />
            <span>Track Order</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 rounded-lg bg-[#163828] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1e4d37] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163828] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono-tabular text-xs opacity-90">({bagCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
