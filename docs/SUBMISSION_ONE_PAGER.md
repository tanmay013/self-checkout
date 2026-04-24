# Store Kiosk Self-Checkout — Submission One-Pager

*Optical retail · In-store guided checkout · Voice accessibility*

## What it is

A **touch-first kiosk application** (web + Android/iOS via Capacitor) that walks customers through **scan → frames/lenses → cart → address → payment → success/tracking**, with an optional **spoken voice guide** (English/Hindi) so the kiosk acts as a lightweight **guided-flow “agent”** without a chat UI.

## Problem statement

**Hackathon problem:** *[Insert problem # / title from the 41 options in your submission portal.]*

**Pain point:** Shoppers rely on staff to repeat what to do next; self-serve kiosks see low completion when the UI is silent or unfamiliar. **Baseline (example):** staff-assisted optical orders often run **~8–15 minutes** of hand-holding for frames + lenses + payment — **measure in your pilot** and replace with your store’s numbers.

## Your solution

- **Store session** — Staff login; customer stays in a gated kiosk flow.
- **End-to-end checkout** — Barcode/manual ID, inventory, recommendations, product detail, lens builder, cart, address, **Razorpay** (UPI/card) or demo checkout, success + tracking.
- **Voice guide** — Route-based short lines via **Web Speech API**; default voices tuned for **Google (Android/web)** and **Apple Veena/Lekha (native iOS)**.
- **Kiosk behaviour** — Idle reset, portrait Android, native or web barcode.

**AI / LLM technique:** *No server LLM, RAG, or ReAct in this codebase.* Behaviour is **scripted rules + TTS** (deterministic copy per screen). Add Bedrock/RAG if you extend the product.

## Tech stack

| Layer | Tools |
|--------|--------|
| UI | Ionic React 8, React 19, React Router 6, TypeScript |
| Build | Vite 5 (+ legacy plugin) |
| Native | Capacitor 5, `@capacitor-community/barcode-scanner` |
| State | Zustand |
| Payments | Razorpay; dev Vite middleware `POST /api/razorpay/create-order` |
| Voice | Browser `speechSynthesis` + in-app voice picker |

*Not in repo: Open Claw, AWS Bedrock, SageMaker — add a row if your deployment uses them.*

## Business impact

**Target metrics:** **Staff minutes per order** and **queue wait**, by shifting explanation to the kiosk (UI + optional voice). **Illustrative goal:** e.g. **−30–50%** staff touch-time for self-completed orders vs. fully assisted baseline — **quantify after pilot** (A/B vs. counter-only).

## Assumptions & limitations

- **Assumes** network for payments; TTS voices on device; secure backend for production order API.
- **Limits:** Voice quality varies by OS; no generative Q&A — scripted steps only; production needs hardened API, analytics, and accessibility audit.

---

## Export for the portal (PDF / Word / Google Docs)

| Format | How |
|--------|-----|
| **DOCX** | From repo root: `npm run doc:submission` → writes `docs/SUBMISSION_ONE_PAGER.docx`. |
| **PDF** | Open `docs/SUBMISSION_ONE_PAGER.html` in Chrome → **Print** → **Save as PDF**. |
| **Google Doc** | File → Open → Upload `SUBMISSION_ONE_PAGER.docx`, or paste from the HTML/Markdown and apply headings. |

Keep to **one printed page** if the portal requires it (tighten copy or shrink margins in Word if needed).
