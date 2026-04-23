export type VisionType = 'single' | 'blue' | 'progressive';

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  material: string;
  shape: string;
  size: string;
  color: string;
  description: string;
  images: string[];
  faceShapes: FaceShape[];
  gender: Gender;
  priceBand: PriceBand;
}

export type FaceShape = 'Oval' | 'Round' | 'Square' | 'Heart';
export type Gender = 'Men' | 'Women' | 'Unisex';
export type PriceBand = 'lt1500' | '1500-3000' | 'gt3000';

export interface LensSelection {
  visionType: VisionType;
  antiGlare: boolean;
  scratchResistant: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  lens: LensSelection;
  qty: number;
}

export interface Address {
  name: string;
  phone: string;
  line1: string;
  city: string;
  pincode: string;
}

export type PaymentMethod = 'upi' | 'card' | 'cash';

export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
}

export interface OrderTimelineStep {
  key: string;
  title: string;
  description: string;
  timestamp: string;
  state: 'done' | 'current' | 'pending';
}

export interface OrderStatus {
  orderId: string;
  steps: OrderTimelineStep[];
}
