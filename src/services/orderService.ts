import type { Address, CartItem, OrderStatus, PaymentMethod } from '../types';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function createOrder(
  _cart: CartItem[],
  _address: Address,
  _payment: PaymentMethod
): Promise<{ orderId: string }> {
  await delay(450 + Math.floor(Math.random() * 150));
  const orderId = `LK${Date.now().toString().slice(-8)}`;
  return { orderId };
}

export async function getOrderStatus(orderId: string): Promise<OrderStatus> {
  await delay(350 + Math.floor(Math.random() * 250));
  const baseTs = '10:24 AM, 23 Apr 2026';
  return {
    orderId,
    steps: [
      {
        key: 'placed',
        title: 'Order Placed',
        description: 'Payment confirmed and order queued.',
        timestamp: baseTs,
        state: 'done',
      },
      {
        key: 'processing',
        title: 'Processing',
        description: 'Frame picked and prescription verified.',
        timestamp: baseTs,
        state: 'done',
      },
      {
        key: 'cutting',
        title: 'Lens Cutting',
        description: 'Lenses are being surfaced to your prescription.',
        timestamp: 'In progress',
        state: 'current',
      },
      {
        key: 'qc',
        title: 'QC',
        description: 'Optical quality checks before dispatch.',
        timestamp: 'Pending',
        state: 'pending',
      },
      {
        key: 'shipped',
        title: 'Shipped',
        description: 'Handover to courier partner.',
        timestamp: 'Pending',
        state: 'pending',
      },
      {
        key: 'delivered',
        title: 'Delivered',
        description: 'Delivered to your address.',
        timestamp: 'ETA 5–7 days',
        state: 'pending',
      },
    ],
  };
}
