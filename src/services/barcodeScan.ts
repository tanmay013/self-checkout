import { Capacitor } from '@capacitor/core';

export type ScanFailureReason = 'web' | 'permission' | 'plugin' | 'empty';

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

    let permDenied = false;
    try {
      const perm = await BarcodeScanner.checkPermission({ force: true });
      if (perm.denied || perm.restricted) {
        permDenied = true;
      }
    } catch {
      permDenied = true;
    }
    if (permDenied) {
      return { ok: false, reason: 'permission' };
    }

    document.querySelector('body')?.classList.add('scanner-active');
    await BarcodeScanner.hideBackground();

    const result = await BarcodeScanner.startScan({
      cameraDirection: CameraDirection.BACK,
    });

    await BarcodeScanner.showBackground();
    document.querySelector('body')?.classList.remove('scanner-active');

    if (result.hasContent && result.content?.trim()) {
      return { ok: true, value: result.content.trim() };
    }
    return { ok: false, reason: 'empty' };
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
