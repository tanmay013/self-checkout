import { Capacitor } from '@capacitor/core';

export type ScanFailureReason = 'web' | 'permission' | 'plugin' | 'cancelled';

/** Stops an in-progress Capacitor scan and restores the WebView (native only). */
export async function stopCameraScan(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  document.querySelector('body')?.classList.remove('scanner-active');
  try {
    const { BarcodeScanner } = await import('@capacitor-community/barcode-scanner');
    await BarcodeScanner.showBackground();
    await BarcodeScanner.stopScan();
  } catch {
    /* ignore */
  }
}

/**
 * Full-screen Capacitor community barcode scanner (AVFoundation on iOS, ZXing on Android).
 * On web, returns `{ ok: false, reason: 'web' }` — use HTML5 scanning in the page instead.
 */
export async function scanWithNativePlugin(): Promise<
  { ok: true; value: string } | { ok: false; reason: ScanFailureReason }
> {
  if (!Capacitor.isNativePlatform()) {
    return { ok: false, reason: 'web' };
  }

  try {
    const { BarcodeScanner, CameraDirection } = await import('@capacitor-community/barcode-scanner');

    try {
      const perm = await BarcodeScanner.checkPermission({ force: true });
      /*
       * Android: if the user taps "Deny" once, the plugin often resolves with
       * { asked: true } and no `granted` / `denied`. We must not call startScan
       * without GRANTED — otherwise native code never completes the plugin call.
       */
      if (perm.denied || perm.restricted || perm.granted !== true) {
        return { ok: false, reason: 'permission' };
      }
    } catch {
      return { ok: false, reason: 'permission' };
    }

    document.querySelector('body')?.classList.add('scanner-active');
    /* Let layout apply transparent scanner-active rules before hiding the WebView tint */
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });
    await BarcodeScanner.hideBackground();

    const result = await BarcodeScanner.startScan({
      cameraDirection: CameraDirection.BACK,
    });

    await BarcodeScanner.showBackground();
    document.querySelector('body')?.classList.remove('scanner-active');

    if (result.hasContent && result.content?.trim()) {
      return { ok: true, value: result.content.trim() };
    }
    /* User closed the scanner or no decode — not a hard failure (see Scan page). */
    return { ok: false, reason: 'cancelled' };
  } catch (err) {
    document.querySelector('body')?.classList.remove('scanner-active');
    try {
      const { BarcodeScanner } = await import('@capacitor-community/barcode-scanner');
      await BarcodeScanner.showBackground();
      await BarcodeScanner.stopScan();
    } catch {
      /* ignore */
    }

    const name =
      err && typeof err === 'object' && 'name' in err ? String((err as DOMException).name) : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return { ok: false, reason: 'permission' };
    }
    return { ok: false, reason: 'plugin' };
  }
}
