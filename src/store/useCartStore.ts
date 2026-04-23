import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, LensSelection, Product } from '../types';
import {
  ADDON_PRICES,
  cartFingerprint,
  computeLineTotal,
  VISION_PRICES,
} from '../utils/pricing';

interface CartState {
  items: CartItem[];
  addItem: (product: Product, lens: LensSelection, qty?: number) => void;
  removeItem: (itemId: string) => void;
  updateQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getDiscount: () => number;
  getGst: () => number;
  getTotal: () => number;
}

const GST_RATE = 0.18;

function newItemId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, lens, qty = 1) => {
        set((state) => {
          const fp = cartFingerprint(product.id, lens);
          const existing = state.items.find(
            (i) => cartFingerprint(i.productId, i.lens) === fp
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === existing.id ? { ...i, qty: i.qty + qty } : i
              ),
            };
          }
          const item: CartItem = {
            id: newItemId(),
            productId: product.id,
            product,
            lens,
            qty,
          };
          return { items: [...state.items, item] };
        });
      },
      removeItem: (itemId) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== itemId) })),
      updateQty: (itemId, qty) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.id === itemId ? { ...i, qty: Math.max(1, qty) } : i))
            .filter((i) => i.qty > 0),
        })),
      clearCart: () => set({ items: [] }),
      getSubtotal: () => get().items.reduce((sum, i) => sum + computeLineTotal(i), 0),
      getDiscount: () => 0,
      getGst: () => {
        const taxable = Math.max(0, get().getSubtotal() - get().getDiscount());
        return Math.round(taxable * GST_RATE);
      },
      getTotal: () => get().getSubtotal() - get().getDiscount() + get().getGst(),
    }),
    {
      name: 'kiosk-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function getUnitBreakdown(product: Product, lens: CartItem['lens']) {
  const frame = product.price;
  const vision = VISION_PRICES[lens.visionType];
  const addons =
    (lens.antiGlare ? ADDON_PRICES.antiGlare : 0) +
    (lens.scratchResistant ? ADDON_PRICES.scratchResistant : 0);
  const unit = frame + vision + addons;
  return { frame, vision, addons, unit };
}
