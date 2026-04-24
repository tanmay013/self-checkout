import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { loadEnv } from 'vite';

const PATH = '/api/razorpay/create-order';

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    const v = JSON.parse(raw) as unknown;
    return v && typeof v === 'object' && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function createMiddleware(mode: string, root: string) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const pathOnly = req.url?.split('?')[0] ?? '';
    if (req.method !== 'POST' || pathOnly !== PATH) {
      next();
      return;
    }

    const env = loadEnv(mode, root, '');
    const keyId = env.RAZORPAY_KEY_ID || env.VITE_RAZORPAY_KEY_ID;
    const keySecret = env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      sendJson(res, 503, {
        error: 'Razorpay is not configured (set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env)',
      });
      return;
    }

    let body: Record<string, unknown>;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return;
    }

    const amountPaise = body.amountPaise;
    if (typeof amountPaise !== 'number' || !Number.isFinite(amountPaise) || amountPaise < 100) {
      sendJson(res, 400, {
        error: 'amountPaise must be a number ≥ 100 (Razorpay minimum, in paise)',
      });
      return;
    }

    const receipt =
      typeof body.receipt === 'string' && body.receipt.length > 0
        ? body.receipt.slice(0, 40)
        : `rcpt_${Date.now()}`;

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    try {
      const rzRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amountPaise),
          currency: 'INR',
          receipt,
        }),
      });

      const data = (await rzRes.json()) as Record<string, unknown>;

      if (!rzRes.ok) {
        const err = data.error;
        const desc =
          err && typeof err === 'object' && err !== null && 'description' in err
            ? String((err as { description?: string }).description)
            : rzRes.statusText;
        sendJson(res, rzRes.status === 401 ? 401 : 502, {
          error: desc || 'Razorpay order creation failed',
        });
        return;
      }

      const id = data.id;
      if (typeof id !== 'string') {
        sendJson(res, 502, { error: 'Unexpected Razorpay response' });
        return;
      }

      sendJson(res, 200, {
        orderId: id,
        amount: data.amount,
        currency: data.currency ?? 'INR',
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Network error';
      sendJson(res, 502, { error: message });
    }
  };
}

/** Dev + preview: creates Razorpay orders without exposing the key secret to the browser. */
export function razorpayOrderApiPlugin(): Plugin {
  let root = process.cwd();
  return {
    name: 'razorpay-order-api',
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use(createMiddleware(server.config.mode, root));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createMiddleware(server.config.mode, root));
    },
  };
}
