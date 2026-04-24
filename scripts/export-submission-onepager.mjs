/**
 * Writes docs/SUBMISSION_ONE_PAGER.docx for hackathon / internal submission (one-pager).
 * Run: npm run doc:submission
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const outPath = path.join(root, 'docs', 'SUBMISSION_ONE_PAGER.docx');

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
}
function p(...parts) {
  return new Paragraph({ children: parts });
}
function bullet(text) {
  return new Paragraph({ children: [new TextRun(`• ${text}`)] });
}

const doc = new Document({
  sections: [
    {
      children: [
        new Paragraph({
          heading: HeadingLevel.TITLE,
          children: [new TextRun('Store Kiosk Self-Checkout — Submission One-Pager')],
        }),
        p(new TextRun({ text: 'Optical retail · In-store guided checkout · Voice accessibility', italics: true })),
        new Paragraph({ children: [] }),

        h1('What it is'),
        p(
          new TextRun(
            'A touch-first kiosk application (web + Android/iOS via Capacitor) that walks customers through scan → frames/lenses → cart → address → payment → success/tracking, with an optional spoken voice guide (English/Hindi) so the kiosk acts as a guided-flow “agent” without a chat UI.',
          ),
        ),

        h1('Problem statement'),
        p(new TextRun({ text: 'Hackathon problem: ', bold: true }), new TextRun('[Insert problem # / title from the 41 options in your portal].')),
        p(
          new TextRun(
            'Pain point: Shoppers rely on staff to repeat what to do next; self-serve kiosks see low completion when the UI is silent or unfamiliar. Baseline (example): staff-assisted optical orders often run ~8–15 minutes of hand-holding for frames + lenses + payment — measure in your pilot and replace with your store’s numbers.',
          ),
        ),

        h1('Your solution'),
        bullet('Store session — Staff login; customer stays in a gated kiosk flow.'),
        bullet(
          'End-to-end checkout — Barcode/manual ID, inventory, recommendations, product detail, lens builder, cart, address, Razorpay (UPI/card) or demo checkout, success + tracking.',
        ),
        bullet(
          'Voice guide — Route-based short lines via Web Speech API; default voices tuned for Google (Android/web) and Apple Veena/Lekha (native iOS).',
        ),
        bullet('Kiosk behaviour — Idle reset, portrait Android, native or web barcode.'),
        p(
          new TextRun({ text: 'AI / LLM technique: ', bold: true }),
          new TextRun({
            text: 'No server LLM, RAG, or ReAct in this codebase. Behaviour is scripted rules + TTS (deterministic copy per screen). Add Bedrock/RAG if you extend the product.',
            italics: true,
          }),
        ),

        h1('Tech stack'),
        bullet('UI: Ionic React 8, React 19, React Router 6, TypeScript'),
        bullet('Build: Vite 5 (+ legacy plugin)'),
        bullet('Native: Capacitor 5, community barcode scanner'),
        bullet('State: Zustand · Payments: Razorpay + dev Vite middleware for order creation'),
        bullet('Voice: Browser speechSynthesis + in-app voice picker'),
        p(
          new TextRun({
            text: 'Not in repo: Open Claw, Bedrock, SageMaker — add if your deployment uses them.',
            italics: true,
            color: '666666',
          }),
        ),

        h1('Business impact'),
        p(
          new TextRun(
            'Target metrics: reduce staff minutes per order and queue wait by shifting explanation to the kiosk (UI + optional voice). Illustrative goal: e.g. −30–50% staff touch-time for self-completed orders vs. fully assisted baseline — quantify after pilot (A/B vs. counter-only).',
          ),
        ),

        h1('Assumptions & limitations'),
        bullet(
          'Assumes network for payments; TTS voices present on device; secure backend for production order API.',
        ),
        bullet(
          'Limits: voice quality varies by OS; no generative Q&A — scripted steps only; production needs hardened API, analytics, and accessibility audit.',
        ),

        new Paragraph({ children: [] }),
        h2('Export PDF'),
        p(
          new TextRun(
            'Open docs/SUBMISSION_ONE_PAGER.html in Chrome → Print → Save as PDF. Or run this script and submit the generated .docx.',
          ),
        ),
      ],
    },
  ],
});

const buf = await Packer.toBuffer(doc);
fs.writeFileSync(outPath, buf);
console.log('Wrote', outPath);
