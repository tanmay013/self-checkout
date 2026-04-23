# Store Kiosk — Self-checkout (Ionic React + Capacitor)

In-store Android kiosk app for eyeglass retail: store login (no consumer mobile OTP), catalog browse, lens configuration, cart, address, mock checkout, order success, and tracking timeline.

## Requirements

- Node.js 18+ (recommended 20+)
- For Android builds: Android Studio with SDK + emulator or device

## Install

```bash
cd kiosk-self-checkout
npm install
```

## Run in the browser

```bash
npm run dev
# or
npm run serve
# or
npx ionic serve
```

Then open the URL shown in the terminal (Vite defaults to `http://localhost:5173`).

**Demo store login**

- Store ID: `LK001`
- Passcode: `1234`

## Build web assets & sync Capacitor

```bash
npm run cap:sync
```

This runs `npm run build` and copies the `dist/` output into the native Android project.

## Build / run Android

```bash
npm run cap:android
# equivalent to:
npx cap run android
```

Use Android Studio to generate a signed release APK/AAB when you are ready for production.

## Kiosk notes

- **Portrait**: `android/app/src/main/AndroidManifest.xml` sets `android:screenOrientation="portrait"` on `MainActivity`.
- **Status bar**: `src/main.tsx` calls `StatusBar.hide()` on native platforms.
- **Pinch zoom**: `index.html` viewport uses `maximum-scale=1.0` and `user-scalable=no`.
- **Text selection**: `src/theme/global.css` sets `user-select: none` on `body`, with text selection re-enabled on inputs/textareas for forms.
- **Idle timeout**: After **90 seconds** without pointer/keyboard activity, the cart is cleared and the app returns to `/offers` (store session stays logged in).
- **Barcode scan**: Uses `@capacitor-community/barcode-scanner` on device; in the browser use **Use Demo Barcode** or **Enter ID manually**. Camera permission is declared in `AndroidManifest.xml`.

## React Router v6

Routing uses **`react-router-dom` v6** with `BrowserRouter` and `Routes`. `@ionic/react-router` is **not** used because current Ionic releases still declare a React Router v5 peer; behavior matches RR6 route APIs (`element`, `Navigate`, hooks).

## Project layout

See the repository `src/` tree: `pages/`, `components/`, `store/`, `services/`, `theme/`, `types/`, `utils/`, plus `App.tsx` and `main.tsx`.
