import jsQR from 'jsqr';
import { useLayoutEffect, useRef } from 'react';

type Props = {
  onDecoded: (text: string) => void | Promise<void>;
  onCameraError: (reason: 'permission' | 'unavailable') => void;
};

type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => {
  detect(image: ImageBitmapSource): Promise<{ rawValue?: string }[]>;
};

/** Formats common on Lenskart tags (QR + linear). Narrow lists first — some engines reject unknown names. */
const BARCODE_FORMAT_TRIES: string[][] = [
  ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'itf', 'data_matrix'],
  ['qr_code', 'ean_13', 'code_128'],
  ['qr_code'],
];

function getNativeBarcodeDetector(): InstanceType<BarcodeDetectorCtor> | null {
  const BD = (globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (!BD) return null;
  for (const formats of BARCODE_FORMAT_TRIES) {
    try {
      return new BD({ formats });
    } catch {
      /* try narrower list */
    }
  }
  return null;
}

function isPermissionLikeError(err: unknown): boolean {
  const text =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'string'
        ? err
        : String(err);
  return /NotAllowed|PermissionDenied|Permission dismissed/i.test(text);
}

function waitNextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

const STREAM_CANDIDATES: MediaStreamConstraints[] = [
  {
    video: {
      facingMode: { ideal: 'environment' },
      width: { ideal: 1920, min: 640 },
      height: { ideal: 1080, min: 480 },
    },
    audio: false,
  },
  {
    video: {
      facingMode: { ideal: 'user' },
      width: { ideal: 1280, min: 480 },
      height: { ideal: 720, min: 360 },
    },
    audio: false,
  },
  { video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
  { video: true, audio: false },
];

async function openCameraStream(): Promise<MediaStream> {
  let lastErr: unknown;
  for (const c of STREAM_CANDIDATES) {
    try {
      return await navigator.mediaDevices.getUserMedia(c);
    } catch (e) {
      lastErr = e;
    }
  }
  try {
    const list = await navigator.mediaDevices.enumerateDevices();
    const inputs = list.filter((d) => d.kind === 'videoinput');
    for (const d of inputs) {
      if (!d.deviceId) continue;
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: d.deviceId } },
          audio: false,
        });
      } catch (e) {
        lastErr = e;
      }
    }
  } catch (e) {
    lastErr = e;
  }
  throw lastErr;
}

/**
 * In-WebView scan: BarcodeDetector (QR + common 1D/2D) when available, else jsQR for QR on frames.
 * (react-qr-code is encode-only; it is used on the Scan page for an on-screen test pattern.)
 */
export function WebBarcodeCamera({ onDecoded, onCameraError }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const settledRef = useRef(false);

  useLayoutEffect(() => {
    let cancelled = false;
    const video = videoRef.current;
    if (!video) return () => {};

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const detector = getNativeBarcodeDetector();
    let lastDecodeAt = 0;
    const minIntervalMs = detector ? 72 : 95;

    const stopTracks = () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      video.srcObject = null;
    };

    const finish = async (text: string) => {
      if (cancelled || settledRef.current) return;
      settledRef.current = true;
      cancelAnimationFrame(rafRef.current);
      stopTracks();
      await onDecoded(text);
    };

    const tryDecodeFrame = async (): Promise<boolean> => {
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return false;
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (vw < 8 || vh < 8) return false;

      if (detector) {
        try {
          const results = await detector.detect(video);
          const raw = results?.[0]?.rawValue?.trim();
          if (raw) {
            await finish(raw);
            return true;
          }
        } catch {
          /* continue to jsQR */
        }
      }

      if (!ctx) return false;
      const maxEdge = 720;
      let cw = vw;
      let ch = vh;
      if (Math.max(vw, vh) > maxEdge) {
        const s = maxEdge / Math.max(vw, vh);
        cw = Math.floor(vw * s);
        ch = Math.floor(vh * s);
      }
      canvas.width = cw;
      canvas.height = ch;
      ctx.drawImage(video, 0, 0, cw, ch);
      const imageData = ctx.getImageData(0, 0, cw, ch);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (code?.data?.trim()) {
        await finish(code.data.trim());
        return true;
      }
      return false;
    };

    const schedule = () => {
      if (cancelled || settledRef.current) return;
      rafRef.current = requestAnimationFrame(tick);
    };

    const tick = async () => {
      if (cancelled || settledRef.current) return;
      const now = performance.now();
      if (now - lastDecodeAt < minIntervalMs) {
        schedule();
        return;
      }
      lastDecodeAt = now;
      await tryDecodeFrame();
      if (!cancelled && !settledRef.current) schedule();
    };

    void (async () => {
      try {
        await waitNextPaint();
        if (cancelled) return;

        const stream = await openCameraStream();
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        video.srcObject = stream;
        video.muted = true;
        video.setAttribute('playsinline', '');
        video.playsInline = true;
        await video.play();
        if (cancelled) {
          stopTracks();
          return;
        }
        schedule();
      } catch (err) {
        if (!cancelled) {
          settledRef.current = false;
          onCameraError(isPermissionLikeError(err) ? 'permission' : 'unavailable');
        }
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      settledRef.current = false;
      stopTracks();
    };
  }, [onDecoded, onCameraError]);

  return (
    <>
      <div className="scan-vf__cam" aria-hidden>
        <video ref={videoRef} className="scan-vf__cam-video" muted playsInline />
      </div>

      <div className="scan-vf__overlay" aria-hidden>
        <div className="scan-vf__overlay-window">
          <span className="scan-vf__ow-corner scan-vf__ow-corner--tl" />
          <span className="scan-vf__ow-corner scan-vf__ow-corner--tr" />
          <span className="scan-vf__ow-corner scan-vf__ow-corner--bl" />
          <span className="scan-vf__ow-corner scan-vf__ow-corner--br" />
          <span className="scan-vf__ow-sweep" />
        </div>
        <p className="scan-vf__overlay-hint">
          Hold steady · arm&apos;s length · align barcode or QR in the square
        </p>
      </div>
    </>
  );
}
