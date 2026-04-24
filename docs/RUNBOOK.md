# Runbook — Store Kiosk (self-checkout)

This document is for anyone who needs to **run, build, or ship** the kiosk app without prior context on the repository.

## What this app is

- **In-store self-checkout** for optical retail: store login, offers, home menu, barcode / manual product entry, frames inventory, recommendations, product detail, lens configuration, cart, address, checkout (Razorpay or demo), success, order tracking.
- **Stack:** Ionic React 8, React 19, React Router 6, Vite 5, Capacitor 5, Zustand, TypeScript.
- **Native:** Android and iOS projects live under `android/` and `ios/`; web assets are built to `dist/` and synced with Capacitor.

## Prerequisites

| Need | Notes |
|------|--------|
| Node.js | **18+** (20+ recommended) |
| npm | Comes with Node |
| Android Studio | For Android emulator/device, SDK, and release signing |
| Xcode (macOS only) | For iOS Simulator or device builds (`ios/App`) |

Optional: Ionic CLI (`npm i -g @ionic/cli`) if you prefer `ionic serve` over `npm run dev`.

## First-time setup (replicate from scratch)

1. **Clone** this repository and open a terminal at the repo root.

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment file**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set Razorpay variables (see [Environment variables](#environment-variables)). For a quick UI-only demo you can leave Razorpay empty; **UPI/card live checkout in dev requires** `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.

4. **Run the web app**

   ```bash
   npm run dev
   ```

   Open the URL printed by Vite (default **http://localhost:5173**).

5. **Smoke test**

   - Go to `/login`.
   - **Store ID:** `LK001` — **Passcode:** `1234` (demo credentials used in the app copy).
   - Confirm navigation: offers → home → scan or frames → cart path as needed.

## Environment variables

| Variable | Scope | Purpose |
|----------|--------|---------|
| `VITE_RAZORPAY_KEY_ID` | Client (build) | Razorpay Checkout key id; enables “live” Razorpay UI when set. |
| `RAZORPAY_KEY_ID` | Dev server only | Used by Vite middleware to authenticate to Razorpay API. |
| `RAZORPAY_KEY_SECRET` | Dev server only | **Secret** — never expose to the browser; only the Node middleware reads this. |
| `VITE_RAZORPAY_ORDER_API` | Client (build) | Optional full origin (e.g. `https://api.example.com`) if order creation is **not** same-origin. If unset, the app calls **`/api/razorpay/create-order`** on the current origin. |

**Local dev:** `plugins/razorpayOrderApi.ts` registers middleware for `POST /api/razorpay/create-order` during `npm run dev` and `npm run preview`, so same-origin works without `VITE_RAZORPAY_ORDER_API`.

**Production / Capacitor:** the static bundle has no secret middleware. You must host the app behind a server that implements the same order route, or set `VITE_RAZORPAY_ORDER_API` at build time to your backend origin.

## Commands reference

| Command | Use |
|---------|-----|
| `npm run dev` | Vite dev server + Razorpay middleware |
| `npm run serve` / `npm run ionic:serve` | Ionic dev (wraps Vite) |
| `npm run build` | `tsc` + production bundle to `dist/` |
| `npm run preview` | Serve `dist/` locally (middleware active for Razorpay) |
| `npm run lint` | ESLint |
| `npm run cap:sync` | `npm run build` then `npx cap sync` (updates native projects) |
| `npm run cap:android` | Build + sync + run Android |
| `npm run cap:ios` | Open/run iOS (requires Xcode setup) |
| `npm run cap:open:ios` | Open Xcode workspace |
| `npm run cap:build:ios` | CI-style simulator build (see `package.json` for flags) |

## Native apps (Capacitor)

- **Config:** `capacitor.config.ts` — `appId`, `appName`, `webDir: 'dist'`, keyboard/status-bar plugins.
- **After any web change you ship to store devices:** run `npm run cap:sync`, then build/sign in Android Studio or Xcode.
- **Barcode scanning:** `@capacitor-community/barcode-scanner`; browser falls back to web camera / demo flows (`WebBarcodeCamera`, manual ID).
- **Status bar:** hidden on native in `src/main.tsx`.

## Kiosk UX (operational notes)

- **Portrait:** Android `MainActivity` locks orientation (see README “Kiosk notes”).
- **Idle guard:** ~**90 seconds** without input clears cart and returns to `/offers` (session stays logged in). See `IdleGuard`.
- **Zoom / selection:** Viewport and global CSS limit pinch and selection outside form fields.

## Voice guide (accessibility)

- **Toggle:** `VoiceGuideToggle` + `useVoiceGuideStore` (Zustand).
- **Announcer:** `VoiceGuideAnnouncer` uses the **Web Speech API** (`speechSynthesis`) with copy from `src/voice/voiceGuideScript.ts`.
- **Voice selection:** `src/voice/pickFemaleVoice.ts` — native **iOS** prefers **Apple Veena** (English) and **Lekha** (Hindi); **Android and web** prefer **Google** Hindi / English (India) female voices when listed by the OS; otherwise heuristic scoring.
- **Locales:** Spoken language follows app locale (`en` vs `hi`) with BCP-47 `en-IN` / `hi-IN` on utterances.
- **Troubleshooting:** Some browsers require a **user gesture** before speech; toggling the voice guide on after load usually satisfies this. Voices load asynchronously on Chromium; the code waits for `voiceschanged` (with timeout).

## Razorpay troubleshooting

| Symptom | Check |
|---------|--------|
| 503 “not configured” on create-order | `.env` has `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`; restart dev server after edits. |
| 401 / 502 from middleware | Key id/secret pair valid in Razorpay dashboard; network allows `https://api.razorpay.com`. |
| Checkout script errors | `VITE_RAZORPAY_KEY_ID` set at build time; ad blockers blocking `checkout.razorpay.com`. |
| Capacitor build cannot create orders | Set `VITE_RAZORPAY_ORDER_API` to your HTTPS API that proxies order creation; never ship `RAZORPAY_KEY_SECRET` in the app. |

## Project map (where to look)

| Area | Path |
|------|------|
| Routes | `src/App.tsx` |
| Pages | `src/pages/` |
| Shared UI | `src/components/` |
| State | `src/store/` |
| Payments | `src/services/razorpayPayment.ts` |
| Dev order API | `plugins/razorpayOrderApi.ts` |
| Voice logic | `src/voice/pickFemaleVoice.ts`, `src/voice/voiceGuideScript.ts` |
| i18n | `src/i18n/` |
| Theme | `src/theme/` |
| Capacitor config | `capacitor.config.ts` |
| Vite config | `vite.config.ts` |

## Routing note

The app uses **`react-router-dom` v6** with `BrowserRouter`, not `@ionic/react-router`, because Ionic’s router package still targets Router v5 peers. New routes: add `Route` entries in `App.tsx` and wrap protected screens with `PrivateRoute` as needed.

## Submission one-pager (hackathon / leadership)

- **Markdown:** [SUBMISSION_ONE_PAGER.md](./SUBMISSION_ONE_PAGER.md) — problem, solution, stack, impact, assumptions (fill in hackathon problem #).
- **Microsoft Word:** `npm run doc:submission` at repo root writes `docs/SUBMISSION_ONE_PAGER.docx`.
- **PDF:** Open `docs/SUBMISSION_ONE_PAGER.html` in Chrome → Print → Save as PDF.
- **Demo transcript (portal field):** [DEMO_TRANSCRIPT.txt](./DEMO_TRANSCRIPT.txt) — paste the whole thing into the form’s “4. DEMO TRANSCRIPT” text box; portals often reject a separate attachment for AI scoring.

## Getting help

- For **AI-assisted changes** in Cursor or similar tools, see [AI_PROMPT_GUIDE.md](./AI_PROMPT_GUIDE.md).
- For **quick local run**, start with the root [README.md](../README.md).
