import dotenv from 'dotenv';
dotenv.config();

import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface CatalogItem {
  id: string;
  name: string;
  basePriceKes: number;
}

const CATALOG: Record<string, CatalogItem> = {
  'naomi-roses': { id: 'naomi-roses', name: 'Naivasha Red Velvet Roses', basePriceKes: 3500 },
  'golden-sunflowers': { id: 'golden-sunflowers', name: 'Golden Rift Valley Sunflowers', basePriceKes: 2800 },
  'casablanca-lilies': { id: 'casablanca-lilies', name: 'White Casa Blanca Lilies', basePriceKes: 4200 },
  'blush-orchids': { id: 'blush-orchids', name: 'Royal Phalaenopsis Orchids', basePriceKes: 5400 },
  'highland-protea': { id: 'highland-protea', name: 'Kenyan Highland King Protea', basePriceKes: 4600 },
  'embakasi-signature': { id: 'embakasi-signature', name: 'Embakasi Signature Hand-Tied', basePriceKes: 5200 },
  'blush-peonies': { id: 'blush-peonies', name: 'Blush Pink Peony & Spray Rose Cloud', basePriceKes: 4800 },
  'tropical-strelitzia': { id: 'tropical-strelitzia', name: 'Nairobi Sunset Bird of Paradise', basePriceKes: 3900 },
};

const TIER_MULTIPLIER: Record<string, number> = {
  standard: 0,
  deluxe: 1200,
  grand: 2400,
};

interface ZoneConfig {
  id: string;
  name: string;
  feeKes: number;
  etaMinutes: number;
}

const EMBAKASI_ZONES: Record<string, ZoneConfig> = {
  fedha: { id: 'fedha', name: 'Embakasi (Fedha / Tassia / Nyayo)', feeKes: 150, etaMinutes: 20 },
  pipeline: { id: 'pipeline', name: 'Pipeline / Quarry Rd', feeKes: 200, etaMinutes: 24 },
  syokimau: { id: 'syokimau', name: 'Syokimau / Utawala', feeKes: 250, etaMinutes: 32 },
  donholm: { id: 'donholm', name: 'Donholm / Buruburu / Greenspan', feeKes: 250, etaMinutes: 28 },
  southb: { id: 'southb', name: "South B / South C / Lang'ata", feeKes: 300, etaMinutes: 34 },
  cbd: { id: 'cbd', name: 'Nairobi CBD / Upper Hill / Kilimani', feeKes: 350, etaMinutes: 38 },
  westlands: { id: 'westlands', name: 'Westlands / Lavington / Karen', feeKes: 450, etaMinutes: 45 },
};

const FREE_DELIVERY_THRESHOLD_KES = 4500;

export type OrderStage =
  | 'confirmed'
  | 'hand_tied'
  | 'quality_check'
  | 'en_route'
  | 'delivered';

const STAGE_ORDER: OrderStage[] = [
  'confirmed',
  'hand_tied',
  'quality_check',
  'en_route',
  'delivered',
];

interface OrderLineItem {
  id: string;
  name: string;
  tier: string;
  quantity: number;
  unitPriceKes: number;
}

interface DeliveryOrder {
  trackingCode: string;
  customerName: string;
  phoneMasked: string;
  zoneId: string;
  zoneName: string;
  addressNote: string;
  giftNote: string;
  items: OrderLineItem[];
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

interface MpesaCheckoutSession {
  checkoutRequestId: string;
  trackingCode: string;
  phoneNormalized: string;
  amountKes: number;
  mode: 'daraja' | 'sandbox';
  status: 'pending' | 'paid' | 'failed' | 'cancelled';
  mpesaReceipt?: string;
  failureReason?: string;
  createdAt: number;
}

const orders = new Map<string, DeliveryOrder>();
const mpesaSessions = new Map<string, MpesaCheckoutSession>();

const RIDERS = [
  { name: 'Brian Omondi', plate: 'KMFG 412T', phone: '0712 483 920' },
  { name: 'Faith Wanjiku', plate: 'KMFP 902L', phone: '0724 619 305' },
  { name: 'Kevin Mwangi', plate: 'KMGH 908P', phone: '0790 118 442' },
];

const STAGE_LABELS: Record<OrderStage, string> = {
  confirmed: 'M-Pesa Payment Confirmed',
  hand_tied: 'Handcrafted at Embakasi Studio (Airport North Rd)',
  quality_check: 'Cold-Chain Hydration Wrap & Inspection',
  en_route: 'Rider Dispatched Across Nairobi',
  delivered: 'Delivered to Recipient',
};

function formatEatTime(date: Date): string {
  return date.toLocaleTimeString('en-KE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Nairobi',
  });
}

function seedInitialOrders() {
  const now = Date.now();
  const sampleOrders: DeliveryOrder[] = [
    {
      trackingCode: 'FLR-2026-8492',
      customerName: 'Wanjiku Kamau',
      phoneMasked: '2547•• ••• 678',
      zoneId: 'syokimau',
      zoneName: 'Syokimau / Utawala',
      addressNote: 'Gateway Mall / Katani Rd Turnoff, Syokimau',
      giftNote: 'Happy Anniversary! Fresh from Embakasi.',
      items: [
        {
          id: 'naomi-roses',
          name: 'Naivasha Red Velvet Roses',
          tier: 'standard',
          quantity: 1,
          unitPriceKes: 3500,
        },
        {
          id: 'golden-sunflowers',
          name: 'Golden Rift Valley Sunflowers',
          tier: 'standard',
          quantity: 1,
          unitPriceKes: 2800,
        },
      ],
      subtotalKes: 6300,
      deliveryFeeKes: 0,
      totalKes: 6300,
      mpesaReceipt: 'SL94K8M2P1',
      paymentStatus: 'paid',
      stage: 'en_route',
      riderName: 'Brian Omondi',
      riderBikePlate: 'KMFG 412T',
      riderPhone: '0712 483 920',
      etaMinutes: 18,
      createdAt: new Date(now - 27 * 60000).toISOString(),
      updatedAt: new Date(now - 5 * 60000).toISOString(),
      history: [
        { stage: 'confirmed', label: 'M-Pesa Payment Confirmed (SL94K8M2P1)', timestamp: formatEatTime(new Date(now - 27 * 60000)) },
        { stage: 'hand_tied', label: STAGE_LABELS.hand_tied, timestamp: formatEatTime(new Date(now - 19 * 60000)) },
        { stage: 'quality_check', label: STAGE_LABELS.quality_check, timestamp: formatEatTime(new Date(now - 12 * 60000)) },
        { stage: 'en_route', label: 'Rider Dispatched via Airport North Rd', timestamp: formatEatTime(new Date(now - 5 * 60000)) },
      ],
    },
    {
      trackingCode: 'FLR-EMB-8421',
      customerName: 'Wambui Kamau',
      phoneMasked: '2547•• ••• 814',
      zoneId: 'fedha',
      zoneName: 'Embakasi (Fedha / Tassia / Nyayo)',
      addressNote: 'Court 14, Gate B, Nyayo Estate, Embakasi',
      giftNote: '',
      items: [
        {
          id: 'naomi-roses',
          name: 'Naivasha Red Velvet Roses',
          tier: 'deluxe',
          quantity: 1,
          unitPriceKes: 4700,
        },
      ],
      subtotalKes: 4700,
      deliveryFeeKes: 0,
      totalKes: 4700,
      mpesaReceipt: 'TLG8K92M4P',
      paymentStatus: 'paid',
      stage: 'en_route',
      riderName: 'Faith Wanjiku',
      riderBikePlate: 'KMFP 902L',
      riderPhone: '0724 619 305',
      etaMinutes: 9,
      createdAt: new Date(now - 22 * 60000).toISOString(),
      updatedAt: new Date(now - 4 * 60000).toISOString(),
      history: [
        { stage: 'confirmed', label: STAGE_LABELS.confirmed, timestamp: formatEatTime(new Date(now - 22 * 60000)) },
        { stage: 'hand_tied', label: STAGE_LABELS.hand_tied, timestamp: formatEatTime(new Date(now - 17 * 60000)) },
        { stage: 'quality_check', label: STAGE_LABELS.quality_check, timestamp: formatEatTime(new Date(now - 10 * 60000)) },
        { stage: 'en_route', label: STAGE_LABELS.en_route, timestamp: formatEatTime(new Date(now - 4 * 60000)) },
      ],
    },
    {
      trackingCode: 'FLR-EMB-7904',
      customerName: 'Kevin Mwangi',
      phoneMasked: '2547•• ••• 302',
      zoneId: 'fedha',
      zoneName: 'Embakasi (Fedha / Tassia / Nyayo)',
      addressNote: 'Jacaranda Court, Apt 4B, Fedha Rd',
      giftNote: 'Bright morning blooms for your desk!',
      items: [
        {
          id: 'golden-sunflowers',
          name: 'Golden Rift Valley Sunflowers',
          tier: 'standard',
          quantity: 1,
          unitPriceKes: 2800,
        },
      ],
      subtotalKes: 2800,
      deliveryFeeKes: 150,
      totalKes: 2950,
      mpesaReceipt: 'TLG7R11X8N',
      paymentStatus: 'paid',
      stage: 'quality_check',
      riderName: 'Kevin Mwangi',
      riderBikePlate: 'KMGH 908P',
      riderPhone: '0790 118 442',
      etaMinutes: 16,
      createdAt: new Date(now - 12 * 60000).toISOString(),
      updatedAt: new Date(now - 2 * 60000).toISOString(),
      history: [
        { stage: 'confirmed', label: STAGE_LABELS.confirmed, timestamp: formatEatTime(new Date(now - 12 * 60000)) },
        { stage: 'hand_tied', label: STAGE_LABELS.hand_tied, timestamp: formatEatTime(new Date(now - 7 * 60000)) },
        { stage: 'quality_check', label: STAGE_LABELS.quality_check, timestamp: formatEatTime(new Date(now - 2 * 60000)) },
      ],
    },
    {
      trackingCode: 'FLR-EMB-6112',
      customerName: 'Amina Hassan',
      phoneMasked: '2547•• ••• 559',
      zoneId: 'pipeline',
      zoneName: 'Pipeline / Quarry Rd',
      addressNote: 'Stage View Apartments, Floor 3, Pipeline',
      giftNote: '',
      items: [
        {
          id: 'embakasi-signature',
          name: 'Embakasi Signature Hand-Tied',
          tier: 'standard',
          quantity: 1,
          unitPriceKes: 5200,
        },
      ],
      subtotalKes: 5200,
      deliveryFeeKes: 0,
      totalKes: 5200,
      mpesaReceipt: 'TLG6Q44D1J',
      paymentStatus: 'paid',
      stage: 'delivered',
      riderName: 'Brian Omondi',
      riderBikePlate: 'KMFG 412T',
      riderPhone: '0712 483 920',
      etaMinutes: 0,
      createdAt: new Date(now - 54 * 60000).toISOString(),
      updatedAt: new Date(now - 19 * 60000).toISOString(),
      history: [
        { stage: 'confirmed', label: STAGE_LABELS.confirmed, timestamp: formatEatTime(new Date(now - 54 * 60000)) },
        { stage: 'hand_tied', label: STAGE_LABELS.hand_tied, timestamp: formatEatTime(new Date(now - 46 * 60000)) },
        { stage: 'quality_check', label: STAGE_LABELS.quality_check, timestamp: formatEatTime(new Date(now - 38 * 60000)) },
        { stage: 'en_route', label: STAGE_LABELS.en_route, timestamp: formatEatTime(new Date(now - 31 * 60000)) },
        { stage: 'delivered', label: STAGE_LABELS.delivered, timestamp: formatEatTime(new Date(now - 19 * 60000)) },
      ],
    },
  ];

  for (const order of sampleOrders) {
    orders.set(order.trackingCode, order);
  }
}

seedInitialOrders();

function normalizeKenyanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (/^0[17]\d{8}$/.test(digits)) {
    return `254${digits.slice(1)}`;
  }
  if (/^254[17]\d{8}$/.test(digits)) {
    return digits;
  }
  if (/^[17]\d{8}$/.test(digits)) {
    return `254${digits}`;
  }
  return null;
}

function maskPhone(normalized: string): string {
  return `${normalized.slice(0, 4)}•• ••• ${normalized.slice(-3)}`;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function generateMpesaReceipt(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 7; i++) {
    suffix += chars[crypto.randomInt(0, chars.length)];
  }
  return `TLG${suffix}`;
}

function generateTrackingCode(): string {
  let code = '';
  do {
    code = `FLR-EMB-${crypto.randomInt(1000, 9999)}`;
  } while (orders.has(code));
  return code;
}

function hasDarajaConfig(): boolean {
  return Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_SHORTCODE &&
      process.env.MPESA_PASSKEY
  );
}

function getDarajaBaseUrl(): string {
  return process.env.MPESA_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

function getDarajaTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    String(now.getUTCFullYear()) +
    pad(now.getUTCMonth() + 1) +
    pad(now.getUTCDate()) +
    pad(now.getUTCHours()) +
    pad(now.getUTCMinutes()) +
    pad(now.getUTCSeconds())
  );
}

async function initiateDarajaStkPush(params: {
  phoneNormalized: string;
  amountKes: number;
  trackingCode: string;
}): Promise<{ checkoutRequestId: string; customerMessage: string }> {
  const baseUrl = getDarajaBaseUrl();
  const consumerKey = process.env.MPESA_CONSUMER_KEY!;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET!;
  const shortcode = process.env.MPESA_SHORTCODE!;
  const passkey = process.env.MPESA_PASSKEY!;

  const authHeader = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  const tokenRes = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    method: 'GET',
    headers: { Authorization: `Basic ${authHeader}` },
  });

  if (!tokenRes.ok) {
    throw new Error('Could not authenticate with M-Pesa Daraja API');
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error('Invalid M-Pesa Daraja access token response');
  }

  const timestamp = getDarajaTimestamp();
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');

  const rawCallback = process.env.MPESA_CALLBACK_URL || `${process.env.APP_URL || ''}/api/mpesa/callback`;
  let callbackUrl = 'https://example.com/api/mpesa/callback';
  try {
    const parsed = new URL(rawCallback);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      callbackUrl = parsed.toString();
    }
  } catch {
    // Fallback safe URL
  }

  const stkPayload = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.max(1, Math.round(params.amountKes)),
    PartyA: params.phoneNormalized,
    PartyB: shortcode,
    PhoneNumber: params.phoneNormalized,
    CallBackURL: callbackUrl,
    AccountReference: params.trackingCode,
    TransactionDesc: `Floral Embakasi ${params.trackingCode}`,
  };

  const stkRes = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(stkPayload),
  });

  const stkJson = (await stkRes.json()) as {
    CheckoutRequestID?: string;
    ResponseCode?: string;
    CustomerMessage?: string;
    errorMessage?: string;
  };

  if (!stkRes.ok || stkJson.ResponseCode !== '0' || !stkJson.CheckoutRequestID) {
    throw new Error(stkJson.errorMessage || 'M-Pesa STK Push request rejected');
  }

  return {
    checkoutRequestId: stkJson.CheckoutRequestID,
    customerMessage:
      stkJson.CustomerMessage || 'Success. Request accepted for processing. Check your phone.',
  };
}

async function createServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      studio: 'Embakasi, Nairobi',
      mpesaMode: hasDarajaConfig() ? 'daraja' : 'sandbox',
    });
  });

  app.get('/api/orders', (_req: Request, res: Response) => {
    const list = Array.from(orders.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
      .map((order) => ({
        trackingCode: order.trackingCode,
        zoneName: order.zoneName,
        stage: order.stage,
        totalKes: order.totalKes,
        etaMinutes: order.etaMinutes,
        itemSummary: order.items.map((i) => `${i.quantity}x ${i.name}`).join(', '),
      }));
    res.json({ orders: list });
  });

  app.get('/api/orders/:trackingCode', (req: Request, res: Response) => {
    const rawCode = String(req.params.trackingCode || '').trim().toUpperCase();
    if (!/^FLR-(?:EMB|2026)-\d{4}$/.test(rawCode)) {
      res.status(400).json({ error: 'Invalid tracking code format. Expected FLR-EMB-XXXX or FLR-2026-XXXX.' });
      return;
    }

    const order = orders.get(rawCode);
    if (!order) {
      res.status(404).json({ error: `No Nairobi delivery found for ${rawCode}.` });
      return;
    }

    res.json({ order });
  });

  app.post('/api/orders/:trackingCode/advance', (req: Request, res: Response) => {
    const rawCode = String(req.params.trackingCode || '').trim().toUpperCase();
    const order = orders.get(rawCode);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.paymentStatus !== 'paid') {
      res.status(400).json({ error: 'Order payment has not been confirmed yet.' });
      return;
    }

    const currentIdx = STAGE_ORDER.indexOf(order.stage);
    if (currentIdx < STAGE_ORDER.length - 1) {
      const nextStage = STAGE_ORDER[currentIdx + 1];
      order.stage = nextStage;
      order.updatedAt = new Date().toISOString();
      order.etaMinutes =
        nextStage === 'delivered'
          ? 0
          : Math.max(2, Math.round(order.etaMinutes * 0.45));
      order.history.push({
        stage: nextStage,
        label: STAGE_LABELS[nextStage],
        timestamp: formatEatTime(new Date()),
      });
    }

    res.json({ order });
  });

  app.post('/api/mpesa/stkpush', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        phone?: string;
        customerName?: string;
        zoneId?: string;
        addressNote?: string;
        giftNote?: string;
        items?: Array<{ id?: string; tier?: string; quantity?: number }>;
      };

      const phoneNormalized = normalizeKenyanPhone(String(body.phone || ''));
      if (!phoneNormalized) {
        res.status(400).json({
          error: 'Enter a valid Kenyan M-Pesa number (e.g. 0712 345 678 or 254712345678).',
        });
        return;
      }

      const customerName = sanitizeText(body.customerName, 80) || 'Nairobi Guest';
      const zoneId = String(body.zoneId || 'fedha').toLowerCase();
      const zone = EMBAKASI_ZONES[zoneId];
      if (!zone) {
        res.status(400).json({ error: 'Please select a valid Nairobi delivery zone.' });
        return;
      }

      const addressNote =
        sanitizeText(body.addressNote, 160) || `${zone.name}, Nairobi`;
      const giftNote = sanitizeText(body.giftNote, 160);

      if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
        res.status(400).json({ error: 'Your bouquet bag is empty.' });
        return;
      }

      const lineItems: OrderLineItem[] = [];
      let subtotalKes = 0;

      for (const reqItem of body.items) {
        const catalogItem = CATALOG[String(reqItem.id || '')];
        if (!catalogItem) {
          res.status(400).json({ error: 'Unknown floral item in bag.' });
          return;
        }
        const tier = String(reqItem.tier || 'standard');
        const tierAddon = TIER_MULTIPLIER[tier];
        if (tierAddon === undefined) {
          res.status(400).json({ error: 'Invalid arrangement size tier.' });
          return;
        }
        const qty = Number(reqItem.quantity);
        if (!Number.isInteger(qty) || qty < 1 || qty > 25) {
          res.status(400).json({ error: 'Quantity must be between 1 and 25.' });
          return;
        }
        const unitPriceKes = catalogItem.basePriceKes + tierAddon;
        subtotalKes += unitPriceKes * qty;
        lineItems.push({
          id: catalogItem.id,
          name: catalogItem.name,
          tier,
          quantity: qty,
          unitPriceKes,
        });
      }

      const deliveryFeeKes = subtotalKes >= FREE_DELIVERY_THRESHOLD_KES ? 0 : zone.feeKes;
      const totalKes = subtotalKes + deliveryFeeKes;
      const trackingCode = generateTrackingCode();
      const rider = RIDERS[crypto.randomInt(0, RIDERS.length)];

      const newOrder: DeliveryOrder = {
        trackingCode,
        customerName,
        phoneMasked: maskPhone(phoneNormalized),
        zoneId: zone.id,
        zoneName: zone.name,
        addressNote,
        giftNote,
        items: lineItems,
        subtotalKes,
        deliveryFeeKes,
        totalKes,
        mpesaReceipt: '',
        paymentStatus: 'pending',
        stage: 'confirmed',
        riderName: rider.name,
        riderBikePlate: rider.plate,
        riderPhone: rider.phone,
        etaMinutes: zone.etaMinutes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        history: [],
      };

      orders.set(trackingCode, newOrder);

      if (hasDarajaConfig()) {
        const daraja = await initiateDarajaStkPush({
          phoneNormalized,
          amountKes: totalKes,
          trackingCode,
        });

        mpesaSessions.set(daraja.checkoutRequestId, {
          checkoutRequestId: daraja.checkoutRequestId,
          trackingCode,
          phoneNormalized,
          amountKes: totalKes,
          mode: 'daraja',
          status: 'pending',
          createdAt: Date.now(),
        });

        res.json({
          checkoutRequestId: daraja.checkoutRequestId,
          trackingCode,
          amountKes: totalKes,
          phoneMasked: maskPhone(phoneNormalized),
          mode: 'daraja',
          customerMessage: daraja.customerMessage,
        });
        return;
      }

      const checkoutRequestId = `ws_CO_${crypto.randomBytes(8).toString('hex')}`;
      mpesaSessions.set(checkoutRequestId, {
        checkoutRequestId,
        trackingCode,
        phoneNormalized,
        amountKes: totalKes,
        mode: 'sandbox',
        status: 'pending',
        createdAt: Date.now(),
      });

      res.json({
        checkoutRequestId,
        trackingCode,
        amountKes: totalKes,
        phoneMasked: maskPhone(phoneNormalized),
        mode: 'sandbox',
        customerMessage: `M-Pesa STK prompt sent to ${maskPhone(phoneNormalized)}. Enter your M-Pesa PIN to complete KES ${totalKes.toLocaleString('en-KE')}.`,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to initiate M-Pesa STK Push';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/mpesa/confirm-sandbox', (req: Request, res: Response) => {
    const body = req.body as { checkoutRequestId?: string; action?: 'confirm' | 'cancel' };
    const session = mpesaSessions.get(String(body.checkoutRequestId || ''));
    if (!session || session.mode !== 'sandbox') {
      res.status(404).json({ error: 'M-Pesa checkout session not found.' });
      return;
    }

    const order = orders.get(session.trackingCode);
    if (!order) {
      res.status(404).json({ error: 'Order record missing.' });
      return;
    }

    if (body.action === 'cancel') {
      session.status = 'cancelled';
      session.failureReason = 'Request cancelled by user on handset.';
      order.paymentStatus = 'cancelled';
      res.json({ status: 'cancelled', failureReason: session.failureReason });
      return;
    }

    const receipt = generateMpesaReceipt();
    const now = new Date();
    session.status = 'paid';
    session.mpesaReceipt = receipt;

    order.paymentStatus = 'paid';
    order.mpesaReceipt = receipt;
    order.stage = 'hand_tied';
    order.updatedAt = now.toISOString();
    order.history = [
      { stage: 'confirmed', label: `${STAGE_LABELS.confirmed} (${receipt})`, timestamp: formatEatTime(now) },
      { stage: 'hand_tied', label: STAGE_LABELS.hand_tied, timestamp: formatEatTime(now) },
    ];

    res.json({
      status: 'paid',
      mpesaReceipt: receipt,
      trackingCode: order.trackingCode,
      order,
    });
  });

  app.post('/api/mpesa/callback', (req: Request, res: Response) => {
    try {
      const stkCallback = (req.body as {
        Body?: {
          stkCallback?: {
            CheckoutRequestID?: string;
            ResultCode?: number;
            ResultDesc?: string;
            CallbackMetadata?: { Item?: Array<{ Name?: string; Value?: unknown }> };
          };
        };
      })?.Body?.stkCallback;

      if (stkCallback?.CheckoutRequestID) {
        const session = mpesaSessions.get(stkCallback.CheckoutRequestID);
        if (session) {
          const order = orders.get(session.trackingCode);
          if (stkCallback.ResultCode === 0) {
            const receiptItem = stkCallback.CallbackMetadata?.Item?.find(
              (item) => item.Name === 'MpesaReceiptNumber'
            );
            const receipt = String(receiptItem?.Value || generateMpesaReceipt());
            session.status = 'paid';
            session.mpesaReceipt = receipt;
            if (order) {
              const now = new Date();
              order.paymentStatus = 'paid';
              order.mpesaReceipt = receipt;
              order.stage = 'hand_tied';
              order.history = [
                { stage: 'confirmed', label: `${STAGE_LABELS.confirmed} (${receipt})`, timestamp: formatEatTime(now) },
                { stage: 'hand_tied', label: STAGE_LABELS.hand_tied, timestamp: formatEatTime(now) },
              ];
            }
          } else {
            session.status = 'failed';
            session.failureReason = stkCallback.ResultDesc || 'M-Pesa payment was not completed.';
            if (order) {
              order.paymentStatus = 'failed';
            }
          }
        }
      }
    } catch {
      // Acknowledge callback safely
    }
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  });

  app.get('/api/mpesa/status/:checkoutRequestId', (req: Request, res: Response) => {
    const id = String(req.params.checkoutRequestId || '');
    const session = mpesaSessions.get(id);
    if (!session) {
      res.status(404).json({ error: 'Checkout session not found' });
      return;
    }

    const order = orders.get(session.trackingCode);
    res.json({
      checkoutRequestId: session.checkoutRequestId,
      status: session.status,
      mpesaReceipt: session.mpesaReceipt,
      failureReason: session.failureReason,
      trackingCode: session.trackingCode,
      order: session.status === 'paid' ? order : undefined,
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`floral Embakasi server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start floral server:', err);
  process.exit(1);
});
