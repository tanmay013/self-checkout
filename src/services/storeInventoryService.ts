/**
 * Lenskart store inventory (POST).
 * Endpoint: https://locator-stores.lenskart.com/api/v3/store/inventory
 * Returns Laravel-style paginated data:
 *   { status, message, error, data: { current_page, data: [], last_page, per_page, total, from, to, ... } }
 */

export const DEFAULT_INVENTORY_STORE_CODE = 'LKST202';

const INVENTORY_URL =
  'https://locator-stores.lenskart.com/api/v3/store/inventory';

const INVENTORY_ACCESS_KEY =
  'pNRq8BGvIHk/G9AwlBxKG5lz97eYDaxnWO0YYs+VrMY=';

export interface StoreInventoryItem {
  productId: number;
  productName: string;
  brand: string;
  collection: string | null;
  price: number;
  quantity: number;
  imageUrl: string;
  productUrl: string;
  gender: string;
  frameMaterial: string;
  frameType: string;
  frameShape: string;
  frameSize: string;
  frameColor: string;
  stockInDate: string | null;
  rr7Days: number;
  rr30Days: number;
}

export interface StoreInventoryPage {
  items: StoreInventoryItem[];
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
  from: number;
  to: number;
}

interface RawInventoryItem {
  store_code?: string;
  product_id: number;
  quantity: number;
  price: string | number;
  product_name: string;
  brand: string;
  image_url: string;
  collection: string | null;
  product_url: string;
  gender: string;
  frame_material: string;
  frame_type: string;
  frame_size: string;
  frame_shape: string;
  frame_color: string;
  stock_in_date: string | null;
  rr_30_days: string | number | null;
  rr_7_days: string | number | null;
}

interface RawInventoryResponse {
  status: number;
  message?: string;
  error?: string | null;
  data?: {
    current_page: number;
    data: RawInventoryItem[];
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
  };
}

const toNum = (v: unknown, fallback = 0): number => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
};

function mapItem(raw: RawInventoryItem): StoreInventoryItem {
  return {
    productId: raw.product_id,
    productName: raw.product_name ?? '',
    brand: raw.brand ?? '',
    collection: raw.collection ?? null,
    price: toNum(raw.price, 0),
    quantity: toNum(raw.quantity, 0),
    imageUrl: raw.image_url ?? '',
    productUrl: raw.product_url ?? '',
    gender: raw.gender ?? '',
    frameMaterial: raw.frame_material ?? '',
    frameType: raw.frame_type ?? '',
    frameShape: raw.frame_shape ?? '',
    frameSize: raw.frame_size ?? '',
    frameColor: raw.frame_color ?? '',
    stockInDate: raw.stock_in_date ?? null,
    rr7Days: toNum(raw.rr_7_days, 0),
    rr30Days: toNum(raw.rr_30_days, 0),
  };
}

export interface InventoryQuery {
  storeCode: string;
  page: number;
  perPage: number;
  keyword?: string;
  signal?: AbortSignal;
}

export async function fetchStoreInventory(
  q: InventoryQuery
): Promise<StoreInventoryPage> {
  const res = await fetch(INVENTORY_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json, text/plain, */*',
      'content-type': 'application/json',
      xstoreaccesskey: INVENTORY_ACCESS_KEY,
    },
    body: JSON.stringify({
      storeCode: q.storeCode,
      perPage: q.perPage,
      page: q.page,
      keyword: q.keyword ?? '',
    }),
    signal: q.signal,
  });

  if (!res.ok) {
    throw new Error(`Inventory request failed (${res.status})`);
  }

  const json = (await res.json()) as RawInventoryResponse;
  if (json.status !== 200 || !json.data) {
    throw new Error(json.message ?? 'Inventory response invalid');
  }

  const d = json.data;
  return {
    items: (d.data ?? []).map(mapItem),
    currentPage: d.current_page,
    lastPage: d.last_page,
    perPage: d.per_page,
    total: d.total,
    from: d.from,
    to: d.to,
  };
}
