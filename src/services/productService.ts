import type { FaceShape, Gender, Offer, PriceBand, Product } from '../types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const randomDelay = () => delay(300 + Math.floor(Math.random() * 300));

function img(seed: string): string {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/400/400`;
}

/* ---------------- Lenskart live product API ---------------- */

const LENSKART_PRODUCT_URL = (pid: string) =>
  `https://api-gateway.juno.lenskart.com/v3/products/product/${encodeURIComponent(pid)}`;

const LENSKART_HEADERS: HeadersInit = {
  'x-api-client': 'android',
  'x-country-code': 'IN',
  'x-accept-language': 'en',
  'x-client-org': 'lenskart',
};

/**
 * Pull a Lenskart numeric PID out of a QR / barcode payload.
 * Handles raw digits, Lenskart product URLs, and `pid:` style labels.
 */
export function extractLenskartPid(payload: string): string | null {
  const t = (payload ?? '').trim();
  if (!t) return null;

  // Preferred QR format for in-store tags: "lkpid-222496" (also "lkpid:222496", "lkpid_222496", "lkpid 222496").
  const lk = t.match(/\blkpid[\s\-_:=#]*(\d{3,})\b/i);
  if (lk) return lk[1];

  if (/^\d{3,}$/.test(t)) return t;

  try {
    if (/^https?:\/\//i.test(t)) {
      const u = new URL(t);
      const pathMatch = u.pathname.match(/\/(?:product|products)\/(\d{3,})/i);
      if (pathMatch) return pathMatch[1];
      const slugTail = u.pathname.match(/-(\d{3,})(?:\.html)?\/?$/);
      if (slugTail) return slugTail[1];
      for (const key of ['pid', 'productId', 'product_id', 'id']) {
        const v = u.searchParams.get(key);
        if (v && /^\d{3,}$/.test(v)) return v;
      }
    }
  } catch {
    /* ignore malformed URL */
  }

  const labelled = t.match(/\bpid\s*[:=#]?\s*(\d{3,})\b/i);
  if (labelled) return labelled[1];

  return null;
}

function toNum(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const n = Number(value.replace(/[^\d.]/g, ''));
    if (Number.isFinite(n)) return n;
  }
  return 0;
}

function firstString(...candidates: unknown[]): string {
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim();
  }
  return '';
}

function priceBandFor(price: number): PriceBand {
  if (price < 1500) return 'lt1500';
  if (price <= 3000) return '1500-3000';
  return 'gt3000';
}

function mapLenskartProductToLocal(
  raw: Record<string, unknown>,
  fallbackId: string
): Product {
  const r = raw as Record<string, unknown>;
  const id = firstString(r.id, r.pid, r.productId, fallbackId) || fallbackId;

  const name =
    firstString(r.productTitle, r.fullName, r.name, r.title, r.displayName) ||
    `Product ${id}`;

  const brand = firstString(r.brandName, r.brand, r.brandTitle) || 'Lenskart';

  const priceInfo = (r.finalPrice as Record<string, unknown>) ?? {};
  const priceNode = (r.price as Record<string, unknown>) ?? {};
  const pricesArr: Array<Record<string, unknown>> = Array.isArray(r.prices)
    ? (r.prices as Array<Record<string, unknown>>)
    : Array.isArray(r.pricesV2)
      ? (r.pricesV2 as Array<Record<string, unknown>>)
      : [];
  const lookupPrice = (names: string[]): number | null => {
    for (const n of names) {
      const lc = n.toLowerCase();
      const hit = pricesArr.find(
        (p) => typeof p?.name === 'string' && String(p.name).toLowerCase() === lc
      );
      if (hit && Number.isFinite(Number(hit.price))) return Number(hit.price);
    }
    return null;
  };
  const price =
    lookupPrice(['Sales Price', 'Final Price', 'Lenskart Price']) ??
    toNum(
      priceInfo.price ??
        priceInfo.value ??
        priceNode.finalPrice ??
        priceNode.price ??
        priceNode.value ??
        r.sellingPrice ??
        r.salePrice ??
        r.priceValue
    );
  const mrp =
    (lookupPrice(['Market Price', 'Mrp']) ??
      toNum(
        priceInfo.mrp ??
          priceNode.mrp ??
          priceNode.listPrice ??
          r.mrp ??
          r.listPrice
      )) ||
    price;

  const imagesSrc: unknown[] = Array.isArray(r.imageUrls)
    ? (r.imageUrls as unknown[])
    : Array.isArray(r.imageUrlsDetail)
      ? (r.imageUrlsDetail as unknown[])
      : Array.isArray(r.images)
        ? (r.images as unknown[])
        : [];
  const mappedImages = imagesSrc
    .map((entry) => {
      if (typeof entry === 'string') return entry;
      if (entry && typeof entry === 'object') {
        const e = entry as Record<string, unknown>;
        return firstString(e.url, e.imageUrl, e.src);
      }
      return '';
    })
    .filter((s): s is string => Boolean(s));

  const fallbackImage = firstString(r.image, r.imageUrl, r.thumbnailImage, r.thumbnail);
  const images = mappedImages.length
    ? mappedImages
    : fallbackImage
      ? [fallbackImage]
      : [img(id)];

  const specs: Record<string, string> = {};
  const specSections = Array.isArray(r.specifications)
    ? (r.specifications as Array<Record<string, unknown>>)
    : [];
  for (const section of specSections) {
    const items = Array.isArray(section?.items)
      ? (section.items as Array<Record<string, unknown>>)
      : [];
    for (const item of items) {
      const key = firstString(item?.name_en, item?.name);
      const val = firstString(item?.value_en, item?.value);
      if (key && val) specs[key.toLowerCase()] = val;
    }
  }
  const frameDetails = Array.isArray(r.frameDetails)
    ? (r.frameDetails as Array<Record<string, unknown>>)
    : [];
  const frameDetail = (name: string): string => {
    const hit = frameDetails.find(
      (f) =>
        typeof f?.name === 'string' && String(f.name).toLowerCase() === name.toLowerCase()
    );
    return hit ? firstString(hit.value_en, hit.value) : '';
  };

  const material =
    firstString(r.frameMaterial, r.material, specs['frame material']) || 'Mixed';
  const shape =
    firstString(r.frameShape, r.shape, specs['frame shape']) || 'Frame';
  const size =
    firstString(
      r.frameSize,
      r.size,
      specs['frame size'],
      frameDetail('Size')
    ) || 'Medium';
  const color =
    firstString(
      r.frameColor,
      r.frameColour,
      r.color,
      r.colorName,
      specs['frame colour'],
      frameDetail('Color')
    ) || 'As shown';
  const description =
    firstString(
      r.shortDescription,
      r.description,
      r.detailDescription,
      r.subtitle
    ) || '';

  const genderRaw = String(r.gender ?? r.categoryGender ?? 'Unisex').toLowerCase();
  const gender: Gender = genderRaw.startsWith('men')
    ? 'Men'
    : genderRaw.startsWith('women')
      ? 'Women'
      : 'Unisex';

  const faceShapes: FaceShape[] = ['Oval', 'Square'];

  return {
    id: String(id),
    name,
    brand,
    price,
    mrp,
    material,
    shape,
    size,
    color,
    description,
    images,
    faceShapes,
    gender,
    priceBand: priceBandFor(price),
  };
}

/** Hit the Lenskart product API with the required headers and map the payload. */
export async function fetchLenskartProduct(pid: string): Promise<Product> {
  const clean = pid.trim();
  if (!/^\d{3,}$/.test(clean)) {
    throw new Error('Invalid PID');
  }

  let res: Response;
  try {
    res = await fetch(LENSKART_PRODUCT_URL(clean), {
      method: 'GET',
      headers: LENSKART_HEADERS,
      credentials: 'omit',
    });
  } catch (e) {
    throw new Error(`Network error: ${(e as Error).message}`);
  }

  if (!res.ok) {
    throw new Error(`Lenskart API ${res.status}`);
  }

  let payload: unknown;
  try {
    payload = await res.json();
  } catch {
    throw new Error('Lenskart API returned non-JSON');
  }

  const envelope = payload as Record<string, unknown> | null;
  const data: Record<string, unknown> | undefined =
    (envelope?.result as Record<string, unknown>) ??
    (envelope?.data as Record<string, unknown>) ??
    (envelope?.product as Record<string, unknown>) ??
    (envelope as Record<string, unknown>);

  if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
    throw new Error('Empty product response');
  }

  return mapLenskartProductToLocal(data, clean);
}

export interface LenskartPriceEntry {
  name?: string;
  currencyCode?: string;
  price?: number;
}

export interface LenskartFrameDetail {
  name?: string;
  name_en?: string;
  value?: string;
  value_en?: string;
  tFrameSize?: string;
  tFrameSizeLabel?: string;
}

export interface LenskartSpecItem {
  name?: string;
  name_en?: string;
  value?: string;
  value_en?: string;
  urlDetails?: { url?: string; label?: string };
}

export interface LenskartSpecSection {
  name?: string;
  items?: LenskartSpecItem[];
}

export interface LenskartColorOption {
  id: string;
  color?: string;
  colorCode?: string;
  colorName?: string;
  imageUrls?: string[];
  frameColorImage?: string;
  prices?: LenskartPriceEntry[];
  qty?: number;
  productUrl?: string;
}

export interface LenskartVariantOption {
  id: string;
  title?: string;
  isSelected?: boolean;
  imageUrl?: string;
  colorHex?: string;
  isDisabled?: boolean;
  productUrl?: string;
}

export interface LenskartVariant {
  id?: string;
  label?: string;
  optionList?: LenskartVariantOption[];
}

export interface LenskartPrescriptionType {
  id: string;
  title: string;
  subTitle?: string;
  isDefault?: boolean;
  isPackageAvailable?: boolean;
  imageUrl?: string;
  tags?: { label?: string; textColor?: string; bgColor?: string };
}

export interface LenskartOfferDetails {
  offerImage?: string;
  stickyOfferImage?: string;
  headline1?: string;
  headline2?: string;
  colorCode?: string;
  headingColor?: string;
}

export interface LenskartDsTag {
  id: string;
  imageUrl?: string;
  gradient?: { startColor?: string; midColor?: string; endColor?: string };
}

export interface LenskartProductRaw {
  id?: string;
  sku?: string;
  url?: string;
  type?: string;
  classification?: string;
  subCategories?: string;
  fullName?: string;
  productTitle?: string;
  title?: string;
  brandName?: string;
  modelName?: string;
  description?: string;
  color?: string;
  colorCode?: string;
  colorName?: string;
  frameColour?: string;
  frameTypeKey?: string;
  frameColorImage?: string;
  qty?: number;
  inStoreQty?: number;
  avgRating?: number;
  purchaseCount?: number;
  wishlistCount?: number;
  isTryNowAvailable?: boolean;
  glassOnUrl?: string;
  sellerLabel?: string;
  imageUrls?: string[];
  imageUrlsDetail?: Array<{ url: string; label?: string }>;
  thumbnailImage?: string;
  image?: string;
  prices?: LenskartPriceEntry[];
  pricesV2?: LenskartPriceEntry[];
  minLensPrice?: number;
  salesLabel?: string;
  frameDetails?: LenskartFrameDetail[];
  specifications?: LenskartSpecSection[];
  colorOptions?: LenskartColorOption[];
  variants?: LenskartVariant[];
  prescriptionType?: LenskartPrescriptionType[];
  powerTypes?: Array<{ prescriptionType?: LenskartPrescriptionType[] }>;
  offerDetails?: LenskartOfferDetails;
  offersClarity?: {
    options?: Array<{
      id: string;
      offerHeading?: string;
      offerText?: string;
      offerInfo?: string;
      offerHeadingColor?: string;
      offerHeadingIconUrl?: string;
      borderColor?: string;
      bgColor?: string;
      offerTextBanner?: string;
    }>;
  };
  dsTags?: LenskartDsTag[];
  deliveryOptions?: Array<{ deliveryOption: string }>;
}

/** Fetch the full unmapped Lenskart response (for rich PDP rendering). */
export async function fetchLenskartProductRaw(
  pid: string
): Promise<LenskartProductRaw> {
  const clean = pid.trim();
  if (!/^\d{3,}$/.test(clean)) {
    throw new Error('Invalid PID');
  }

  let res: Response;
  try {
    res = await fetch(LENSKART_PRODUCT_URL(clean), {
      method: 'GET',
      headers: LENSKART_HEADERS,
      credentials: 'omit',
    });
  } catch (e) {
    throw new Error(`Network error: ${(e as Error).message}`);
  }

  if (!res.ok) throw new Error(`Lenskart API ${res.status}`);

  let payload: unknown;
  try {
    payload = await res.json();
  } catch {
    throw new Error('Lenskart API returned non-JSON');
  }

  const envelope = payload as Record<string, unknown> | null;
  const data: Record<string, unknown> | undefined =
    (envelope?.result as Record<string, unknown>) ??
    (envelope?.data as Record<string, unknown>) ??
    (envelope?.product as Record<string, unknown>) ??
    (envelope as Record<string, unknown>);

  if (!data || typeof data !== 'object' || Object.keys(data).length === 0) {
    throw new Error('Empty product response');
  }

  return data as LenskartProductRaw;
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: '136757821',
    name: 'QR store tag (CC)',
    brand: 'Retail',
    price: 899,
    mrp: 1299,
    material: 'Mixed',
    shape: 'Rectangle',
    size: 'Medium',
    color: 'As tagged',
    description:
      'Demo match for store-tag payloads: (CC)136757821, CCC136757821, or PID lines on stickers.',
    images: [img('qrtag1'), img('qrtag2')],
    faceShapes: ['Oval', 'Square'],
    gender: 'Unisex',
    priceBand: 'lt1500',
  },
  {
    id: '238660',
    name: 'Store tag (PID)',
    brand: 'Retail',
    price: 899,
    mrp: 1299,
    material: 'Mixed',
    shape: 'Rectangle',
    size: 'Medium',
    color: 'As tagged',
    description: 'Demo match when the sticker text includes PID 238660 (Lenskart-style promo tags).',
    images: [img('pidtag1'), img('pidtag2')],
    faceShapes: ['Oval', 'Square'],
    gender: 'Unisex',
    priceBand: 'lt1500',
  },
  {
    id: 'LK-RX-2041',
    name: 'Vincent Chase Aviator VC 5194',
    brand: 'Vincent Chase',
    price: 1499,
    mrp: 2499,
    material: 'Metal',
    shape: 'Aviator',
    size: 'Medium',
    color: 'Gold / Brown',
    description:
      'Lightweight aviator frame with adjustable nose pads. Suited for daily wear and prescription lenses.',
    images: [img('vc5194a'), img('vc5194b'), img('vc5194c')],
    faceShapes: ['Oval', 'Square', 'Heart'],
    gender: 'Men',
    priceBand: 'lt1500',
  },
  {
    id: 'LK-JJ-8821',
    name: 'John Jacobs Round JJ 8821',
    brand: 'John Jacobs',
    price: 2199,
    mrp: 3299,
    material: 'Acetate',
    shape: 'Round',
    size: 'Small',
    color: 'Tortoise',
    description:
      'Hand-polished acetate with a vintage round silhouette. Comfortable temple tips for all-day wear.',
    images: [img('jj8821a'), img('jj8821b'), img('jj8821c')],
    faceShapes: ['Round', 'Oval'],
    gender: 'Unisex',
    priceBand: '1500-3000',
  },
  {
    id: 'LK-LK-3310',
    name: 'Lenskart Air LA 3310',
    brand: 'Lenskart Air',
    price: 999,
    mrp: 1599,
    material: 'TR90',
    shape: 'Rectangle',
    size: 'Medium',
    color: 'Matte Black',
    description:
      'Ultra-flexible TR90 frame that is feather-light. Ideal for first-time wearers and active lifestyles.',
    images: [img('la3310a'), img('la3310b'), img('la3310c')],
    faceShapes: ['Oval', 'Square'],
    gender: 'Unisex',
    priceBand: 'lt1500',
  },
  {
    id: 'LK-VC-7742',
    name: 'Vincent Chase Clubmaster VC 7742',
    brand: 'Vincent Chase',
    price: 1799,
    mrp: 2599,
    material: 'Metal + Acetate',
    shape: 'Clubmaster',
    size: 'Medium',
    color: 'Black / Gold',
    description:
      'Classic browline styling with premium hinges. Balanced weight distribution for kiosk bestseller comfort.',
    images: [img('vc7742a'), img('vc7742b'), img('vc7742c')],
    faceShapes: ['Oval', 'Heart', 'Square'],
    gender: 'Men',
    priceBand: '1500-3000',
  },
  {
    id: 'LK-JJ-5512',
    name: 'John Jacobs Cat-Eye JJ 5512',
    brand: 'John Jacobs',
    price: 2699,
    mrp: 3999,
    material: 'Acetate',
    shape: 'Cat-Eye',
    size: 'Medium',
    color: 'Crystal Nude',
    description:
      'Soft cat-eye lift with sculpted end pieces. Designed for premium lens stack-ups including progressives.',
    images: [img('jj5512a'), img('jj5512b'), img('jj5512c')],
    faceShapes: ['Heart', 'Oval'],
    gender: 'Women',
    priceBand: '1500-3000',
  },
  {
    id: 'LK-LK-9904',
    name: 'Lenskart Blu LF 9904',
    brand: 'Lenskart',
    price: 3299,
    mrp: 4499,
    material: 'Stainless Steel',
    shape: 'Geometric',
    size: 'Large',
    color: 'Gunmetal',
    description:
      'Bold geometric lines with blue-cut friendly lens geometry. Anti-slip temple sleeves included.',
    images: [img('lf9904a'), img('lf9904b'), img('lf9904c')],
    faceShapes: ['Square', 'Oval'],
    gender: 'Women',
    priceBand: 'gt3000',
  },
  {
    id: 'LK-VC-2208',
    name: 'Vincent Chase Wayfarer VC 2208',
    brand: 'Vincent Chase',
    price: 1299,
    mrp: 1999,
    material: 'Acetate',
    shape: 'Wayfarer',
    size: 'Medium',
    color: 'Navy Blue',
    description:
      'Iconic wayfarer proportions with thicker rims for stronger prescriptions without edge distortion.',
    images: [img('vc2208a'), img('vc2208b'), img('vc2208c')],
    faceShapes: ['Round', 'Oval', 'Square'],
    gender: 'Unisex',
    priceBand: 'lt1500',
  },
  {
    id: 'LK-JJ-4401',
    name: 'John Jacobs Titanium JJ 4401',
    brand: 'John Jacobs',
    price: 4999,
    mrp: 6999,
    material: 'Titanium',
    shape: 'Rectangle',
    size: 'Medium',
    color: 'Brushed Silver',
    description:
      'Premium titanium with flex hinges. Featherweight strength for progressive and high-index lenses.',
    images: [img('jj4401a'), img('jj4401b'), img('jj4401c')],
    faceShapes: ['Oval', 'Square', 'Heart'],
    gender: 'Men',
    priceBand: 'gt3000',
  },
];

export interface RecommendationFilters {
  faceShape: FaceShape | 'Any';
  gender: Gender | 'Any';
  price: '<1500' | '1500-3000' | '3000+' | 'Any';
}

function matchesPriceBand(product: Product, price: RecommendationFilters['price']): boolean {
  if (price === 'Any') return true;
  if (price === '<1500') return product.priceBand === 'lt1500';
  if (price === '1500-3000') return product.priceBand === '1500-3000';
  return product.priceBand === 'gt3000';
}

/** Pull a mock SKU out of a longer scan (URL, GS1, label text, etc.). */
export function normalizeScannedProductId(payload: string, depth = 0): string {
  const t = payload.trim();
  if (!t || depth > 4) return t;

  const sku = t.match(/\bLK-[A-Z]{2}-\d{4}\b/i);
  if (sku) return sku[0].toUpperCase();

  const pid = t.match(/\bPID\s*[:#]?\s*(\d{4,})\b/i);
  if (pid) return pid[1];

  const ccc = t.match(/\bCCC\s*0*(\d{5,})\b/i);
  if (ccc) return ccc[1];

  const cc = t.match(/\(CC\)\s*0*(\d+)/i);
  if (cc) return cc[1];

  try {
    if (/^https?:\/\//i.test(t)) {
      const u = new URL(t);
      for (const key of ['sku', 'id', 'productId', 'product_id', 'q']) {
        const v = u.searchParams.get(key);
        if (v?.trim()) return normalizeScannedProductId(v, depth + 1);
      }
    }
  } catch {
    /* ignore invalid URL */
  }
  return t.replace(/\s+/g, ' ').trim();
}

export async function getProductById(id: string): Promise<Product> {
  const raw = (id ?? '').trim();
  if (!raw) throw new Error('Product not found');

  const key = normalizeScannedProductId(raw);
  const mock = MOCK_PRODUCTS.find((p) => p.id === key);
  if (mock) {
    await randomDelay();
    return mock;
  }

  const pid = extractLenskartPid(raw) ?? (/^\d{3,}$/.test(key) ? key : null);
  if (!pid) {
    throw new Error('Product not found');
  }

  return fetchLenskartProduct(pid);
}

export async function getRecommendations(filters: RecommendationFilters): Promise<Product[]> {
  await randomDelay();
  return MOCK_PRODUCTS.filter((p) => {
    const faceOk =
      filters.faceShape === 'Any' ? true : p.faceShapes.includes(filters.faceShape);
    const genderOk = filters.gender === 'Any' ? true : p.gender === filters.gender;
    const priceOk = matchesPriceBand(p, filters.price);
    return faceOk && genderOk && priceOk;
  });
}

export async function getOffers(): Promise<Offer[]> {
  await randomDelay();
  return [
    {
      id: 'offer-1',
      title: 'BOGO on Blue-Cut Lenses',
      subtitle: 'Add a second pair with blue-cut lenses at no extra lens charge.',
      accent: '#FFC200',
    },
    {
      id: 'offer-2',
      title: 'Flat 30% on Frames',
      subtitle: 'Select premium frames. Discount auto-applied at checkout.',
      accent: '#1A1A5C',
    },
    {
      id: 'offer-3',
      title: 'Free Eye Test',
      subtitle: 'Book a complimentary eye test with any purchase above ₹1999.',
      accent: '#15803D',
    },
  ];
}

export { MOCK_PRODUCTS };
