import type { CartItem, LensSelection, Product } from '../types';

export const VISION_PRICES: Record<LensSelection['visionType'], number> = {
  single: 0,
  blue: 500,
  progressive: 1500,
};

export const ADDON_PRICES = {
  antiGlare: 200,
  scratchResistant: 150,
} as const;

export function visionLabel(type: LensSelection['visionType']): string {
  switch (type) {
    case 'single':
      return 'Single Vision';
    case 'blue':
      return 'Blue Light';
    case 'progressive':
      return 'Progressive';
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

export function computeLineUnitTotal(product: Product, lens: LensSelection): number {
  let total = product.price;
  total += VISION_PRICES[lens.visionType];
  if (lens.antiGlare) total += ADDON_PRICES.antiGlare;
  if (lens.scratchResistant) total += ADDON_PRICES.scratchResistant;
  return total;
}

export function computeLineTotal(item: CartItem): number {
  return computeLineUnitTotal(item.product, item.lens) * item.qty;
}

export function cartFingerprint(productId: string, lens: LensSelection): string {
  return [
    productId,
    lens.visionType,
    lens.antiGlare ? '1' : '0',
    lens.scratchResistant ? '1' : '0',
  ].join('|');
}
