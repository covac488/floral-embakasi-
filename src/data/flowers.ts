export type FlowerCategory =
  | 'All'
  | 'Kenyan Roses'
  | 'Sunflowers'
  | 'Oriental Lilies'
  | 'Orchids'
  | 'Highland Protea'
  | 'Peonies'
  | 'Tropical'
  | 'Signature Mix';

export type AnimationProfile =
  | 'rose-unfurl'
  | 'sunflower-heliotropic'
  | 'lily-breeze'
  | 'orchid-cascade'
  | 'protea-crown'
  | 'signature-mix';

export type ArrangementTier = 'standard' | 'deluxe' | 'grand';

export interface FlowerProduct {
  id: string;
  name: string;
  category: Exclude<FlowerCategory, 'All'>;
  origin: string;
  stems: number;
  stemLabel: string;
  vaseLifeDays: number;
  basePriceKes: number;
  image?: string;
  tag?: string;
  shortNote: string;
  botanicalDescription: string;
  scentProfile: string;
  animationProfile: AnimationProfile;
  motionLabel: string;
  accentHex: string;
  petalColor: string;
}

export interface EmbakasiZone {
  id: string;
  name: string;
  feeKes: number;
  etaMinutes: number;
  routeLabel: string;
  mapX: number;
  mapY: number;
}

export interface CartItem {
  productId: string;
  tier: ArrangementTier;
  quantity: number;
}

export const TIER_OPTIONS: Array<{
  id: ArrangementTier;
  label: string;
  stemBonus: string;
  addonKes: number;
}> = [
  { id: 'standard', label: 'Standard', stemBonus: 'Original hand-tied', addonKes: 0 },
  { id: 'deluxe', label: 'Deluxe', stemBonus: '+6 extra stems', addonKes: 1200 },
  { id: 'grand', label: 'Grand', stemBonus: '+12 extra stems & vase', addonKes: 2400 },
];

export const FREE_DELIVERY_THRESHOLD_KES = 4500;

export const EMBAKASI_ZONES: EmbakasiZone[] = [
  {
    id: 'fedha',
    name: 'Embakasi (Fedha / Tassia / Nyayo)',
    feeKes: 150,
    etaMinutes: 20,
    routeLabel: 'Airport North Rd Studio -> Fedha / Nyayo Gate',
    mapX: 245,
    mapY: 132,
  },
  {
    id: 'pipeline',
    name: 'Pipeline / Quarry Rd',
    feeKes: 200,
    etaMinutes: 24,
    routeLabel: 'Fedha Rd -> Outering Rd -> Pipeline',
    mapX: 295,
    mapY: 165,
  },
  {
    id: 'syokimau',
    name: 'Syokimau / Utawala',
    feeKes: 250,
    etaMinutes: 32,
    routeLabel: 'Airport North Rd -> Mombasa Rd / Eastern Bypass',
    mapX: 365,
    mapY: 150,
  },
  {
    id: 'donholm',
    name: 'Donholm / Buruburu / Greenspan',
    feeKes: 250,
    etaMinutes: 28,
    routeLabel: 'Outering Rd -> Donholm Roundabout',
    mapX: 215,
    mapY: 88,
  },
  {
    id: 'southb',
    name: "South B / South C / Lang'ata",
    feeKes: 300,
    etaMinutes: 34,
    routeLabel: 'Airport North -> Mombasa Rd -> South B / C',
    mapX: 165,
    mapY: 148,
  },
  {
    id: 'cbd',
    name: 'Nairobi CBD / Upper Hill / Kilimani',
    feeKes: 350,
    etaMinutes: 38,
    routeLabel: 'Mombasa Rd Expressway -> Nairobi CBD',
    mapX: 140,
    mapY: 75,
  },
  {
    id: 'westlands',
    name: 'Westlands / Lavington / Karen',
    feeKes: 450,
    etaMinutes: 45,
    routeLabel: 'Nairobi Expressway -> Westlands / Karen',
    mapX: 74,
    mapY: 46,
  },
];

export const FLOWERS: FlowerProduct[] = [
  {
    id: 'naomi-roses',
    name: 'Naivasha Red Velvet Roses',
    category: 'Kenyan Roses',
    origin: 'Lake Naivasha',
    stems: 24,
    stemLabel: '24 Long-Stem Roses',
    vaseLifeDays: 10,
    basePriceKes: 3500,
    image: '/src/assets/images/flower_kenyan_roses_1797424061070.jpg',
    tag: 'Bestseller',
    shortNote: 'Deep crimson long-stemmed Kenyan roses wrapped in emerald linen.',
    botanicalDescription:
      'Cut at dawn in Lake Naivasha high-altitude greenhouses, conditioned in cold spring water, and hand-tied with silver dollar eucalyptus and baby’s breath at our Embakasi studio.',
    scentProfile: 'Warm damask rose and crisp eucalyptus',
    animationProfile: 'rose-unfurl',
    motionLabel: 'Gentle Breeze Sway',
    accentHex: '#9F1239',
    petalColor: '#BE123C',
  },
  {
    id: 'golden-sunflowers',
    name: 'Golden Rift Valley Sunflowers',
    category: 'Sunflowers',
    origin: 'Nakuru & Eldoret',
    stems: 10,
    stemLabel: '10 Radiant Sunflowers',
    vaseLifeDays: 12,
    basePriceKes: 2800,
    image: '/src/assets/images/flower_sunflowers_1797424061929.jpg',
    tag: 'Same-Hour Dispatch',
    shortNote: 'Vibrant golden sunflowers symbolizing warmth and bright Nairobi mornings.',
    botanicalDescription:
      'Thick-stemmed Kenyan sunflowers harvested at peak solar openness in Nakuru, paired with ruscus foliage and wrapped in breathable linen kraft for Embakasi doorstep delivery.',
    scentProfile: 'Fresh meadow greens and warm nectar',
    animationProfile: 'sunflower-heliotropic',
    motionLabel: 'Solar Petal Rotation',
    accentHex: '#B45309',
    petalColor: '#F59E0B',
  },
  {
    id: 'casablanca-lilies',
    name: 'White Casa Blanca Lilies',
    category: 'Oriental Lilies',
    origin: 'Limuru Highlands',
    stems: 8,
    stemLabel: '8 Fragrant Oriental Stems',
    vaseLifeDays: 14,
    basePriceKes: 4200,
    image: '/src/assets/images/flower_oriental_lilies_1797424064046.jpg',
    tag: 'Luxury Scent',
    shortNote: 'Pure ivory oriental lilies with golden stamens and sculptural buds.',
    botanicalDescription:
      'Fragrant multi-head oriental lilies grown in cool Limuru mist. Delivered with open hero trumpets and closed green buds that unfurl over two full weeks.',
    scentProfile: 'Sweet evening vanilla and white jasmine',
    animationProfile: 'lily-breeze',
    motionLabel: 'Blooming Petal Pulse',
    accentHex: '#163828',
    petalColor: '#E7E5E4',
  },
  {
    id: 'blush-orchids',
    name: 'Royal Phalaenopsis Orchids',
    category: 'Orchids',
    origin: 'Karen Botanical Conservatory',
    stems: 4,
    stemLabel: 'Cascading Double Spike',
    vaseLifeDays: 45,
    basePriceKes: 5400,
    image: '/src/assets/images/flower_orchids_1797424064715.jpg',
    tag: 'Executive Gift',
    shortNote: 'Cascading Phalaenopsis orchid blooms rooted in a keepsake planter.',
    botanicalDescription:
      'Living rooted Phalaenopsis orchids potted with moss and bark inside a reusable travertine stone trough. Designed to thrive indoors across Nairobi homes and offices.',
    scentProfile: 'Subtle morning dew and cedar bark',
    animationProfile: 'orchid-cascade',
    motionLabel: 'Silk Cascade Wave',
    accentHex: '#BE185D',
    petalColor: '#FBCFE8',
  },
  {
    id: 'highland-protea',
    name: 'Kenyan Highland King Protea',
    category: 'Highland Protea',
    origin: 'Nyeri & Mount Kenya',
    stems: 14,
    stemLabel: '14 Botanical Stems',
    vaseLifeDays: 18,
    basePriceKes: 4600,
    image: '/src/assets/images/flower_highland_protea_1797424062225.jpg',
    shortNote: 'Architectural pink protea crowns with white waxflower and eucalyptus.',
    botanicalDescription:
      'Statement King Protea blooms from the foothills of Mount Kenya, framed by starry white waxflower and blue-grey eucalyptus for an unmistakable contemporary silhouette.',
    scentProfile: 'Wildflower honey and mountain pine',
    animationProfile: 'protea-crown',
    motionLabel: 'Crown Bloom Shimmer',
    accentHex: '#9D174D',
    petalColor: '#F472B6',
  },
  {
    id: 'embakasi-signature',
    name: 'Embakasi Signature Hand-Tied',
    category: 'Signature Mix',
    origin: 'Naivasha & Limuru',
    stems: 24,
    stemLabel: '24 Mixed Kenyan Stems',
    vaseLifeDays: 12,
    basePriceKes: 5200,
    image: '/src/assets/images/hero_floral_embakasi_1797424060854.jpg',
    tag: 'Studio Flagship',
    shortNote: 'Crimson roses, Casablanca lilies, king protea, and eucalyptus.',
    botanicalDescription:
      'Our Embakasi flagship arrangement uniting Kenya’s three most celebrated blooms—velvet red roses, white lilies, and pink king proteas—hydrated for instant gifting.',
    scentProfile: 'Layered rose, lily, and crisp foliage',
    animationProfile: 'signature-mix',
    motionLabel: 'Multi-Bloom Motion',
    accentHex: '#163828',
    petalColor: '#E11D48',
  },
  {
    id: 'blush-peonies',
    name: 'Blush Pink Peony & Spray Rose Cloud',
    category: 'Peonies',
    origin: 'Timau Highland Farms',
    stems: 16,
    stemLabel: '16 Lush Peony & Rose Stems',
    vaseLifeDays: 11,
    basePriceKes: 4800,
    tag: 'Romantic Favorite',
    shortNote: 'Ruffled pastel-pink peonies paired with fresh eucalyptus foliage.',
    botanicalDescription:
      'Grown in the cool elevation of Timau near Mount Kenya, these ruffled blush peonies open into lush cloud-like blooms ideal for anniversaries and celebrations.',
    scentProfile: 'Soft honeyed rosewater and citrus blossom',
    animationProfile: 'rose-unfurl',
    motionLabel: 'Velvet Cloud Breathe',
    accentHex: '#DB2777',
    petalColor: '#F472B6',
  },
  {
    id: 'tropical-strelitzia',
    name: 'Nairobi Sunset Bird of Paradise',
    category: 'Tropical',
    origin: 'Thika & Central Kenya',
    stems: 12,
    stemLabel: '12 Tropical Strelitzia & Protea',
    vaseLifeDays: 16,
    basePriceKes: 3900,
    tag: 'Bold Statement',
    shortNote: 'Architectural orange-and-cobalt Strelitzia arranged with tropical palm.',
    botanicalDescription:
      'Sculptural Strelitzia blooms harvested in Central Kenya, offering bold architectural angles and two-week longevity for modern Nairobi interiors.',
    scentProfile: 'Crisp tropical leaf and warm rain',
    animationProfile: 'protea-crown',
    motionLabel: 'Tropical Crest Sway',
    accentHex: '#EA580C',
    petalColor: '#FB923C',
  },
];

export const HERO_IMAGE = '/src/assets/images/hero_floral_embakasi_1797424060854.jpg';

export function formatKes(amount: number): string {
  return `KES ${amount.toLocaleString('en-KE')}`;
}
