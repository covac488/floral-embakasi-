import { useCallback, useState } from 'react';
import { MapPin, ShoppingBag } from 'lucide-react';
import {
  FLOWERS,
  type ArrangementTier,
  type CartItem,
  type FlowerProduct,
} from './data/flowers';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CollectionSection } from './components/CollectionSection';
import { EmbakasiStudioSection } from './components/EmbakasiStudioSection';
import { ProductInspectorModal } from './components/ProductInspectorModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { DeliveryTrackerDrawer } from './components/DeliveryTrackerDrawer';
import { FloatingPetalsCanvas } from './components/FloatingPetalsCanvas';
import type { BreezeSpeed } from './components/LiveFlowerArtwork';

export default function App() {
  const [bagItems, setBagItems] = useState<CartItem[]>([
    { productId: 'naomi-roses', tier: 'standard', quantity: 1 },
  ]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [activeTrackingCode, setActiveTrackingCode] = useState('FLR-2026-8492');
  const [inspectedFlower, setInspectedFlower] = useState<FlowerProduct | null>(null);

  const [liveMotion, setLiveMotion] = useState(true);
  const [breezeSpeed, setBreezeSpeed] = useState<BreezeSpeed>('breeze');
  const [bagNotice, setBagNotice] = useState<string | null>(null);

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const addItemToBag = useCallback(
    (productId: string, tier: ArrangementTier = 'standard') => {
      setBagItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.tier === tier
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
          return updated;
        }
        return [...prev, { productId, tier, quantity: 1 }];
      });

      const flower = FLOWERS.find((f) => f.id === productId);
      if (flower) {
        setBagNotice(`Added ${flower.name} to bag`);
        window.setTimeout(() => {
          setBagNotice((cur) =>
            cur === `Added ${flower.name} to bag` ? null : cur
          );
        }, 2600);
      }
    },
    []
  );

  const handlePayMpesaDirect = useCallback(
    (productId: string, tier: ArrangementTier = 'standard') => {
      addItemToBag(productId, tier);
      setIsBagOpen(true);
    },
    [addItemToBag]
  );

  const handleUpdateQty = useCallback(
    (productId: string, tier: ArrangementTier, delta: number) => {
      setBagItems((prev) =>
        prev
          .map((item) =>
            item.productId === productId && item.tier === tier
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback(
    (productId: string, tier: ArrangementTier) => {
      setBagItems((prev) =>
        prev.filter((item) => !(item.productId === productId && item.tier === tier))
      );
    },
    []
  );

  const handleClearBag = useCallback(() => {
    setBagItems([]);
  }, []);

  const handleOpenTracker = useCallback((code?: string) => {
    if (code) setActiveTrackingCode(code);
    setIsBagOpen(false);
    setIsTrackerOpen(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#F8F7F4] text-[#18181B]">
      <FloatingPetalsCanvas enabled={liveMotion} />

      <Header
        bagCount={totalBagCount}
        onOpenBag={() => setIsBagOpen(true)}
        onOpenTracker={() => handleOpenTracker('FLR-2026-8492')}
      />

      <main className="relative z-20">
        <HeroSection
          liveMotion={liveMotion}
          breezeSpeed={breezeSpeed}
          onOpenTracker={handleOpenTracker}
          onQuickPayFlower={(id) => handlePayMpesaDirect(id, 'standard')}
        />

        <CollectionSection
          liveMotion={liveMotion}
          breezeSpeed={breezeSpeed}
          onToggleLiveMotion={() => setLiveMotion((prev) => !prev)}
          onChangeBreezeSpeed={setBreezeSpeed}
          onAddToBag={(id) => addItemToBag(id, 'standard')}
          onPayMpesa={(id) => handlePayMpesaDirect(id, 'standard')}
          onInspectFlower={setInspectedFlower}
        />

        <EmbakasiStudioSection onOpenTracker={handleOpenTracker} />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-20 border-t border-zinc-900/10 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-2xl font-semibold text-zinc-900">floral</p>
            <p className="mt-1 text-xs text-zinc-500">
              Airport North Rd, near Fedha &amp; Tassia Stage, Embakasi, Nairobi · +254 712 489 300 · M-Pesa Till 849210
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600">
            <a href="#arrangements" className="hover:text-zinc-900">
              Arrangements
            </a>
            <button
              type="button"
              onClick={() => handleOpenTracker('FLR-2026-8492')}
              className="inline-flex items-center gap-1.5 text-zinc-800 hover:text-[#163828] cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Track Order</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="inline-flex items-center gap-1.5 text-[#15803D] hover:underline cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>M-Pesa Checkout</span>
            </button>
          </div>
        </div>
      </footer>

      {bagNotice && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-lg border border-zinc-900/15 bg-zinc-900 px-4 py-3 text-xs font-medium text-white shadow-lg">
          <span>{bagNotice}</span>
          <button
            type="button"
            onClick={() => {
              setBagNotice(null);
              setIsBagOpen(true);
            }}
            className="font-semibold text-[#86EFAC] hover:underline cursor-pointer"
          >
            Pay M-Pesa
          </button>
        </div>
      )}

      <ProductInspectorModal
        flower={inspectedFlower}
        liveMotion={liveMotion}
        breezeSpeed={breezeSpeed}
        onChangeBreezeSpeed={setBreezeSpeed}
        onClose={() => setInspectedFlower(null)}
        onAddToBag={addItemToBag}
        onPayMpesa={handlePayMpesaDirect}
      />

      <CartCheckoutDrawer
        isOpen={isBagOpen}
        items={bagItems}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
        onTrackNewOrder={handleOpenTracker}
      />

      <DeliveryTrackerDrawer
        isOpen={isTrackerOpen}
        initialTrackingCode={activeTrackingCode}
        onClose={() => setIsTrackerOpen(false)}
      />
    </div>
  );
}
