const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

export type RazorpayCreateOrderResponse = {
  orderId: string;
  amount: number;
  currency: string;
};

function orderApiUrl(): string {
  const base = (import.meta.env.VITE_RAZORPAY_ORDER_API ?? '').replace(/\/$/, '');
  return `${base}/api/razorpay/create-order`;
}

export function isRazorpayConfigured(): boolean {
  return Boolean((import.meta.env.VITE_RAZORPAY_KEY_ID ?? '').trim());
}

/** Amount in INR (rupees) → paise for Razorpay. */
export function inrToPaise(rupees: number): number {
  return Math.max(100, Math.round(rupees * 100));
}

export async function createRazorpayOrder(
  amountPaise: number,
  receipt?: string
): Promise<RazorpayCreateOrderResponse> {
  const res = await fetch(orderApiUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amountPaise,
      ...(receipt ? { receipt } : {}),
    }),
  });
  const data = (await res.json()) as { orderId?: string; amount?: number; currency?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Order API failed (${res.status})`);
  }
  if (!data.orderId) {
    throw new Error('Order API returned no order id');
  }
  return {
    orderId: data.orderId,
    amount: typeof data.amount === 'number' ? data.amount : amountPaise,
    currency: data.currency ?? 'INR',
  };
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load Razorpay Checkout script'));
    document.body.appendChild(s);
  });
}

export type RazorpayOpenOptions = {
  keyId: string;
  orderId: string;
  amountPaise: number;
  currency: string;
  name: string;
  description: string;
  prefillEmail?: string;
  prefillContact?: string;
};

export type RazorpaySuccess = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

/**
 * Opens Razorpay Checkout. Resolves with payment ids on success; rejects if
 * dismissed, script error, or missing Razorpay global.
 */
export function openRazorpayCheckout(opts: RazorpayOpenOptions): Promise<RazorpaySuccess> {
  return new Promise((resolve, reject) => {
    void loadScript(CHECKOUT_SCRIPT)
      .then(() => {
        const RazorpayCtor = window.Razorpay;
        if (!RazorpayCtor) {
          reject(new Error('Razorpay global not available'));
          return;
        }

        let settled = false;

        const rzp = new RazorpayCtor({
          key: opts.keyId,
          amount: String(opts.amountPaise),
          currency: opts.currency,
          name: opts.name,
          description: opts.description,
          order_id: opts.orderId,
          prefill: {
            ...(opts.prefillEmail ? { email: opts.prefillEmail } : {}),
            ...(opts.prefillContact ? { contact: opts.prefillContact } : {}),
          },
          theme: { color: '#126c44' },
          handler(response: RazorpaySuccess) {
            settled = true;
            resolve(response);
          },
          modal: {
            ondismiss() {
              if (!settled) {
                reject(new Error('Razorpay checkout dismissed'));
              }
            },
          },
        });

        rzp.on('payment.failed', (payload: unknown) => {
          if (!settled) {
            settled = true;
            const err = payload as { error?: { description?: string } };
            const msg = err?.error?.description || 'Payment failed';
            reject(new Error(msg));
          }
        });

        rzp.open();
      })
      .catch(reject);
  });
}
