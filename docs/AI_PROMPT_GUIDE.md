# AI prompt guide — working on this codebase

Use this when pair-programming with Cursor, Copilot Chat, or other LLMs so answers stay aligned with **this** repo’s conventions.

## One-line context to paste

> Ionic React 8 + React 19 + React Router 6 + Vite 5 + Capacitor 5 + Zustand + TypeScript kiosk app. Routes live in `src/App.tsx`. Do **not** use `@ionic/react-router`. Payments: Razorpay via `src/services/razorpayPayment.ts` and dev-only middleware in `plugins/razorpayOrderApi.ts`. Voice guide: Web Speech API, voice pick logic in `src/voice/pickFemaleVoice.ts`.

## Stack constraints the model should respect

1. **Router:** Use `react-router-dom` (`Routes`, `Route`, `Navigate`, `useNavigate`, `useParams`, `useLocation`). Do not introduce `@ionic/react-router`.

2. **Ionic:** `IonApp`, `IonPage`, `IonContent`, etc. from `@ionic/react`. `setupIonicReact` in `App.tsx` uses **`mode: 'ios'`** for UI chrome.

3. **State:** Prefer existing **Zustand** stores under `src/store/`. Add a new store file only when the feature is cross-cutting.

4. **i18n:** User-visible strings go through **`useTranslation`** and `src/i18n/messages.ts` (English + Hindi keys). Avoid hardcoding copy in JSX except for dev-only labels.

5. **Secrets:** Never put `RAZORPAY_KEY_SECRET` in client code or `VITE_*` variables. Server-side Razorpay signing belongs in backend or the Vite **dev** middleware only.

6. **Capacitor:** Use `Capacitor.getPlatform()` / `Capacitor.isNativePlatform()` from `@capacitor/core` when behavior must differ between web, iOS, and Android (see barcode and voice code).

## File-level hints

| Task | Likely files |
|------|----------------|
| New screen | `src/pages/NewPage.tsx`, register in `src/App.tsx`, add CSS colocated or in page stylesheet |
| Auth / session gate | `src/components/PrivateRoute.tsx`, `src/store/useStoreSessionStore.ts` |
| Checkout / pay | `src/pages/Checkout.tsx`, `src/services/razorpayPayment.ts` |
| Barcode | `src/pages/Scan.tsx`, `src/services/barcodeScan.ts`, `WebBarcodeCamera.tsx` |
| Voice copy or steps | `src/voice/voiceGuideScript.ts` |
| Voice engine / platform defaults | `src/voice/pickFemaleVoice.ts` |
| Kiosk idle / reset | `src/components/IdleGuard.tsx` |
| Env typings | `src/vite-env.d.ts` |

## Prompt templates

### Add a new route

> Add a new page at path `/reports` that [describe UI]. Register it in `src/App.tsx` inside `PrivateRoute` like the other store pages. Use Ionic layout (`IonPage`, `IonHeader`, `IonTitle`, `IonContent`). Add any strings to `src/i18n/messages.ts` for `en` and `hi`.

### Change voice guide text

> Update `src/voice/voiceGuideScript.ts` for pathname `[path]`: adjust the `en` and `hi` lines in the matching step. Do not change voice selection unless I ask; logic is in `pickFemaleVoice.ts`.

### Razorpay or checkout behavior

> Change checkout in `src/pages/Checkout.tsx` / `src/services/razorpayPayment.ts` to [behavior]. Keep order creation on the server or existing dev middleware; do not expose secrets to the client.

### Capacitor-only behavior

> Implement [feature] only when `Capacitor.isNativePlatform()` is true; on web keep current behavior. Match patterns in `src/services/barcodeScan.ts` or `src/main.tsx`.

## What “done” usually means

- `npm run build` passes (TypeScript + Vite).
- `npm run lint` passes if you touched TS/TSX.
- New user-facing text has **both** locales in `messages.ts`.
- No new secrets in repo; document new env vars in `docs/RUNBOOK.md` and `.env.example`.

## Docs index

- [RUNBOOK.md](./RUNBOOK.md) — setup, env, commands, operations.
- [README.md](../README.md) — short overview and demo login.
