/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RAZORPAY_KEY_ID?: string;
  /** Optional origin for order API (e.g. https://api.example.com). Leave empty for same-origin dev/preview. */
  readonly VITE_RAZORPAY_ORDER_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

type RazorpayConstructor = new (options: Record<string, unknown>) => {
  open: () => void;
  on: (event: string, handler: (payload: unknown) => void) => void;
};

interface Window {
  Razorpay?: RazorpayConstructor;
}
