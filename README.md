# Store Kiosk — Self-checkout (Ionic React + Capacitor)

In-store kiosk app for eyeglass retail: store login (no consumer mobile OTP), catalog browse, lens configuration, cart, address, checkout (Razorpay or demo), order success, and tracking.

## Documentation (for teammates)

| Doc | Purpose |
|-----|---------|
| **[docs/RUNBOOK.md](./docs/RUNBOOK.md)** | Full setup, environment variables, commands, native builds, Razorpay and voice-guide troubleshooting, project map. **Start here** to replicate the environment. |
| **[docs/AI_PROMPT_GUIDE.md](./docs/AI_PROMPT_GUIDE.md)** | Stack conventions and copy-paste prompts for Cursor / Copilot when changing this repo. |
| **[docs/SUBMISSION_ONE_PAGER.md](./docs/SUBMISSION_ONE_PAGER.md)** | Hackathon one-pager (problem, solution, stack, impact). **Word:** `npm run doc:submission` → `docs/SUBMISSION_ONE_PAGER.docx`. **PDF:** print `docs/SUBMISSION_ONE_PAGER.html` from Chrome. |
| **[docs/DEMO_TRANSCRIPT.txt](./docs/DEMO_TRANSCRIPT.txt)** | **Section 4 demo transcript** — copy the file contents into the portal text field (do not attach separately). Edit timestamps/names to match your recording if needed. |
| **[.env.example](./.env.example)** | Template for local `.env` (no secrets committed). |

## Requirements

- Node.js **18+** (20+ recommended)
- **Android:** Android Studio (SDK, emulator or device)
- **iOS:** Xcode on macOS (for `ios/` workspace)

## Install

```bash
git clone <repository-url>
cd <repo-directory>
npm install
cp .env.example .env
# Edit .env — see docs/RUNBOOK.md
```

## Run in the browser

```bash
npm run dev
```

Or: `npm run serve` / `npx ionic serve`. Open the URL shown in the terminal (Vite defaults to **http://localhost:5173**).

**Demo store login**

- Store ID: `LK001`
- Passcode: `1234`

## Build web assets and sync Capacitor

```bash
npm run cap:sync
```

Runs `npm run build` and copies `dist/` into the native Android and iOS projects.

## Android

```bash
npm run cap:android
```

Use Android Studio for a signed release APK/AAB.

## iOS

```bash
npm run cap:ios
# or open Xcode:
npm run cap:open:ios
```

## Other scripts

- `npm run build` — TypeScript check + production bundle
- `npm run preview` — Serve `dist/` (includes Razorpay dev middleware when `.env` is set)
- `npm run lint` — ESLint

## Kiosk notes

- **Portrait:** `android/app/src/main/AndroidManifest.xml` sets `android:screenOrientation="portrait"` on `MainActivity`.
- **Status bar:** `src/main.tsx` calls `StatusBar.hide()` on native platforms.
- **Pinch zoom:** `index.html` viewport uses `maximum-scale=1.0` and `user-scalable=no`.
- **Text selection:** `src/theme/global.css` sets `user-select: none` on `body`, with selection re-enabled on inputs/textareas.
- **Idle timeout:** After **90 seconds** without pointer/keyboard activity, the cart is cleared and the app returns to `/offers` (store session stays logged in).
- **Barcode scan:** `@capacitor-community/barcode-scanner` on device; in the browser use **Use Demo Barcode** or **Enter ID manually**. Camera permission is declared in `AndroidManifest.xml`.

## React Router v6

Routing uses **`react-router-dom` v6** with `BrowserRouter` and `Routes`. `@ionic/react-router` is **not** used because current Ionic releases still declare a React Router v5 peer; APIs match RR6 (`element`, `Navigate`, hooks).

## Project layout

`src/pages/`, `src/components/`, `src/store/`, `src/services/`, `src/theme/`, `src/voice/`, `src/i18n/`, plus `App.tsx` and `main.tsx`. See **docs/RUNBOOK.md** for a fuller map.
