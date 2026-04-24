import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize } from '@capacitor/keyboard';

const config: CapacitorConfig = {
  appId: 'com.lkstores.app',
  appName: 'Store Kiosk',
  webDir: 'dist',
  android: {
    backgroundColor: '#ffffff',
    allowMixedContent: false,
  },
  ios: {
    // Avoid WKWebView auto insets fighting Ionic keyboard handling (reduces shrink/jump glitches).
    contentInset: 'never',
    backgroundColor: '#ffffff',
  },
  plugins: {
    Keyboard: {
      // Default is `native` (whole WebView shrinks). `ionic` resizes ion-content only — correct for Ionic React.
      resize: KeyboardResize.Ionic,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#ffffff',
      overlaysWebView: false,
    },
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: '#ffffff',
    },
  },
};

export default config;
