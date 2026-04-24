import { IonContent, IonFooter, IonPage, IonToolbar, useIonToast } from '@ionic/react';
import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from '../i18n/useTranslation';
import type { AppLocale } from '../store/useLocaleStore';
import { useCartStore } from '../store/useCartStore';
import { useCustomerSignInStore } from '../store/useCustomerSignInStore';
import { useIdleStore } from '../store/useIdleStore';
import type { CartItem } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { visionLabel } from '../utils/pricing';
import './Success.css';

/* ---------------- Icons ---------------- */

function QuestionIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M7.6 7.8a2.4 2.4 0 1 1 3.4 2.2c-.6.3-1 .8-1 1.5v.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="10" cy="14.4" r="0.95" fill="currentColor" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M6 3l5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M10 5v10M5 10h10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WhatsappIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="20" fill="#25d366" />
      <path
        d="M28.6 22.4c-.4-.2-2.3-1.1-2.6-1.3-.4-.1-.6-.2-.9.2s-1 1.2-1.3 1.5c-.2.2-.4.3-.8.1-.4-.2-1.6-.6-3.1-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8.2-.2.4-.4.6-.7.2-.2.2-.4.4-.7.1-.2 0-.5 0-.7 0-.2-.9-2.1-1.2-2.9-.3-.7-.6-.6-.9-.6H16c-.3 0-.7.1-1 .5-.4.4-1.4 1.3-1.4 3.2 0 1.9 1.4 3.7 1.6 4 .2.2 2.8 4.3 6.8 5.8 1 .4 1.7.6 2.3.8 1 .3 1.8.3 2.5.2.8-.1 2.3-1 2.6-1.8.3-.8.3-1.5.2-1.7-.1-.2-.3-.3-.7-.5Z"
        fill="#ffffff"
      />
    </svg>
  );
}

function PrinterIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="20" fill="#f4ead5" />
      <rect
        x="11"
        y="17"
        width="18"
        height="11"
        rx="2"
        fill="#ffffff"
        stroke="#000042"
        strokeWidth="1.4"
      />
      <rect x="14" y="12" width="12" height="6" rx="1" fill="#ffffff" stroke="#000042" strokeWidth="1.4" />
      <rect x="14" y="22" width="12" height="6" rx="0.6" fill="#fffaec" stroke="#000042" strokeWidth="1.2" />
      <circle cx="25" cy="20" r="0.9" fill="#d7a93b" />
      <path
        d="M16 24.5h8M16 26h6"
        stroke="#000042"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PaperArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M8 2v10m0 0L4 8m4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------------- Confetti + tear edge ---------------- */

interface ConfettiDot {
  x: number;
  y: number;
  r: number;
  fill: string;
}

const CONFETTI: ConfettiDot[] = [
  { x: 12, y: 40, r: 3, fill: '#f5c84c' },
  { x: 22, y: 24, r: 2.2, fill: '#1e8a5b' },
  { x: 36, y: 18, r: 2.6, fill: '#d07c3a' },
  { x: 52, y: 10, r: 2.4, fill: '#f5c84c' },
  { x: 68, y: 22, r: 3, fill: '#1e8a5b' },
  { x: 82, y: 36, r: 2.4, fill: '#d07c3a' },
  { x: 90, y: 56, r: 2.8, fill: '#f5c84c' },
  { x: 8, y: 62, r: 2.4, fill: '#1e8a5b' },
  { x: 30, y: 8, r: 1.8, fill: '#1e8a5b' },
  { x: 60, y: 6, r: 2.2, fill: '#d07c3a' },
];

function ZigzagEdge({ position }: { position: 'top' | 'bottom' }) {
  const teeth = 32;
  const pts: string[] = [];
  if (position === 'top') {
    pts.push('0,10');
    for (let i = 0; i <= teeth; i++) {
      const x = (100 / teeth) * i;
      const y = i % 2 === 0 ? 10 : 0;
      pts.push(`${x.toFixed(3)},${y}`);
    }
    pts.push('100,10');
  } else {
    pts.push('0,0');
    for (let i = 0; i <= teeth; i++) {
      const x = (100 / teeth) * i;
      const y = i % 2 === 0 ? 0 : 10;
      pts.push(`${x.toFixed(3)},${y}`);
    }
    pts.push('100,0');
  }
  return (
    <svg
      preserveAspectRatio="none"
      viewBox="0 0 100 10"
      className={`su-zigzag su-zigzag--${position}`}
      aria-hidden
    >
      <polygon points={pts.join(' ')} />
    </svg>
  );
}

/* ---------------- Mocked QR + barcode (SVG) ---------------- */

function ReceiptQrIcon({ orderId, ariaLabel }: { orderId: string; ariaLabel: string }) {
  // Deterministic pseudo-random fill based on orderId, 21x21 grid.
  const size = 21;
  let seed = 0;
  for (const c of orderId) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const cells: Array<[number, number]> = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (rand() > 0.52) cells.push([x, y]);
    }
  }
  // Finder patterns (three corners)
  const finder = (cx: number, cy: number) => (
    <g key={`f-${cx}-${cy}`}>
      <rect x={cx} y={cy} width={7} height={7} fill="#000042" />
      <rect x={cx + 1} y={cy + 1} width={5} height={5} fill="#fffaec" />
      <rect x={cx + 2} y={cy + 2} width={3} height={3} fill="#000042" />
    </g>
  );
  return (
    <svg viewBox="0 0 21 21" className="su-qr" aria-label={ariaLabel}>
      <rect x="0" y="0" width="21" height="21" fill="#fffaec" />
      {cells.map(([x, y], i) => {
        const inFinder =
          (x < 8 && y < 8) ||
          (x > 12 && y < 8) ||
          (x < 8 && y > 12);
        if (inFinder) return null;
        return <rect key={i} x={x} y={y} width={1} height={1} fill="#000042" />;
      })}
      {finder(0, 0)}
      {finder(14, 0)}
      {finder(0, 14)}
    </svg>
  );
}

function ReceiptBarcode({ code }: { code: string }) {
  // Deterministic bar widths from code chars.
  let seed = 0;
  for (const c of code) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const bars: Array<{ x: number; w: number }> = [];
  let x = 0;
  while (x < 200) {
    const w = 1 + Math.floor(rand() * 4);
    const gap = 1 + Math.floor(rand() * 3);
    bars.push({ x, w });
    x += w + gap;
  }
  return (
    <svg viewBox="0 0 200 36" className="su-barcode" preserveAspectRatio="none" aria-hidden>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="36" fill="#000042" />
      ))}
    </svg>
  );
}

/* ---------------- Helpers ---------------- */

function brandCode(brand: string): string {
  if (!brand) return 'LK';
  const parts = brand.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return brand.slice(0, 2).toUpperCase();
}

function formatProductLine(item: CartItem): string {
  const code = brandCode(item.product.brand);
  const tail = (item.product.id || '').replace(/\D/g, '').slice(-5).padStart(5, '0');
  const shape = (item.product.shape || 'FRAME').toUpperCase();
  return `${code} S${tail} · ${shape}`;
}

function formatLensLine(item: CartItem): string {
  const bits: string[] = [visionLabel(item.lens.visionType).toUpperCase()];
  if (item.lens.antiGlare) bits.push('AG');
  if (item.lens.scratchResistant) bits.push('SR');
  return `+ ${bits.join(' · ')}`;
}

function formatKioskDate(d = new Date(), locale: AppLocale): string {
  const month = d
    .toLocaleString(locale === 'hi' ? 'hi-IN' : 'en-GB', { month: 'short' })
    .toUpperCase();
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} · ${hh}:${mm} IST`;
}

/* Mocked fallback line (matches design) */
const MOCK_LINE = {
  product: 'VC S11748 · SQUARE',
  lens: '+ SINGLE VISION · AG',
  price: 1200,
};

/* ---------------- Page ---------------- */

export default function Success() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, locale } = useTranslation();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());
  const gst = useCartStore((s) => s.getGst());
  const total = useCartStore((s) => s.getTotal());
  const clearCart = useCartStore((s) => s.clearCart);
  const [present] = useIonToast();

  const orderId = useMemo(() => {
    const fromState = (location.state as { orderId?: string } | null)?.orderId;
    if (fromState) return fromState;
    return sessionStorage.getItem('lastOrderId') ?? 'LK50132182';
  }, [location.state]);

  const dateLine = useMemo(() => formatKioskDate(new Date(), locale), [locale]);
  const upiRefTail = useMemo(() => {
    let seed = 0;
    for (const c of orderId) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
    return String(1000 + (seed % 9000));
  }, [orderId]);

  const receiptLines = items.length
    ? items.map((it) => ({
        product: formatProductLine(it),
        lens: formatLensLine(it),
        price: it.product.price * it.qty,
      }))
    : [MOCK_LINE];

  const receiptSubtotal = items.length ? subtotal : MOCK_LINE.price;
  const receiptGst = items.length ? gst : Math.round(MOCK_LINE.price * 0.18);
  const receiptTotal = items.length ? total : receiptSubtotal + receiptGst;

  const newSession = () => {
    clearCart();
    useCustomerSignInStore.getState().clearSignedIn();
    useIdleStore.getState().reset();
    navigate('/offers', { replace: true });
  };

  const needHelp = () =>
    present({
      message: t('success.helpToast'),
      duration: 2000,
      position: 'bottom',
      color: 'dark',
    });

  return (
    <IonPage className="su-ionpage">
      <IonContent fullscreen className="su-page">
        <button type="button" className="su-help" onClick={needHelp}>
          <span className="su-help__icon">
            <QuestionIcon />
          </span>
          {t('success.needHelp')}
        </button>

        <div className="su-body">
          {/* Hero */}
          <section className="su-hero">
            <div className="su-hero__confetti" aria-hidden>
              <svg viewBox="0 0 100 70" preserveAspectRatio="none">
                {CONFETTI.map((c, i) => (
                  <circle
                    key={i}
                    cx={c.x}
                    cy={c.y}
                    r={c.r}
                    fill={c.fill}
                    style={{ animationDelay: `${(i % 5) * 80}ms` }}
                    className="su-hero__dot"
                  />
                ))}
              </svg>
            </div>

            <div className="su-hero__check" aria-hidden>
              <span className="su-hero__ring" />
              <svg viewBox="0 0 80 80" className="su-hero__checkSvg">
                <circle cx="40" cy="40" r="36" fill="#1e8a5b" />
                <path
                  className="su-hero__checkPath"
                  d="M24 42 L36 54 L58 30"
                  fill="none"
                  stroke="#f5c84c"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <p className="su-hero__eyebrow">{t('success.paymentConfirmed')}</p>
            <h1 className="su-hero__title">{t('success.orderPlaced')}</h1>
            <p className="su-hero__sub">{t('success.heroSub')}</p>
          </section>

          {/* Info card */}
          <section className="su-info" aria-label={t('success.infoAria')}>
            <div className="su-info__col">
              <span className="su-info__icon">
                <WhatsappIcon />
              </span>
              <div className="su-info__body">
                <span className="su-info__eyebrow">{t('success.waEyebrow')}</span>
                <span className="su-info__title">+91 98765 43210</span>
                <span className="su-info__sub">{t('success.waSub')}</span>
              </div>
            </div>
            <div className="su-info__divider" aria-hidden />
            <div className="su-info__col">
              <span className="su-info__icon">
                <PrinterIcon />
              </span>
              <div className="su-info__body">
                <span className="su-info__eyebrow">{t('success.printEyebrow')}</span>
                <span className="su-info__title">{t('success.printTitle')}</span>
                <span className="su-info__sub">{t('success.printSub')}</span>
              </div>
            </div>
          </section>

          {/* Receipt stage */}
          <section className="su-stage" aria-label={t('success.receiptAria')}>
            <div className="su-printwrap">
              <div className="su-print" aria-hidden>
                <div className="su-print__bar" />
              </div>

              <div className="su-receipt-clip">
                <div className="su-receipt-shape">
                  <ZigzagEdge position="top" />
                  <div className="su-receipt">
                    <h2 className="su-receipt__brand">LENSKART</h2>
                    <p className="su-receipt__store">{t('success.storeAddress')}</p>
                    <p className="su-receipt__date">{dateLine}</p>

                    <div className="su-receipt__rule" />

                    <p className="su-receipt__label">{t('success.order')}</p>
                    <p className="su-receipt__order">{orderId}</p>

                    <div className="su-receipt__rule" />

                    <div className="su-receipt__lines">
                      {receiptLines.map((l, i) => (
                        <div key={i} className="su-rline">
                          <div className="su-rline__left">
                            <p className="su-rline__primary">{l.product}</p>
                            <p className="su-rline__secondary">{l.lens}</p>
                          </div>
                          <div className="su-rline__right">
                            <p className="su-rline__price">
                              {formatCurrency(l.price)}
                            </p>
                            <p className="su-rline__incl">{t('success.receiptIncl')}</p>
                          </div>
                        </div>
                      ))}
                      <div className="su-rline">
                        <div className="su-rline__left">
                          <p className="su-rline__primary">{t('success.gstLine')}</p>
                        </div>
                        <div className="su-rline__right">
                          <p className="su-rline__price">
                            {formatCurrency(receiptGst)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="su-receipt__rule" />

                    <div className="su-receipt__totalrow">
                      <span className="su-receipt__totalLabel">{t('success.total')}</span>
                      <span className="su-receipt__totalValue">
                        {formatCurrency(receiptTotal)}
                      </span>
                    </div>
                    <p className="su-receipt__paid">
                      {t('success.paid', { tail: upiRefTail })}
                    </p>

                    <div className="su-receipt__rule" />

                    <p className="su-receipt__collect">{t('success.collect')}</p>

                    <div className="su-receipt__qrwrap">
                      <ReceiptQrIcon
                        orderId={orderId}
                        ariaLabel={t('success.receiptQrAria', { id: orderId })}
                      />
                    </div>

                    <div className="su-receipt__barwrap">
                      <ReceiptBarcode code={orderId} />
                      <p className="su-receipt__barlabel">
                        {t('success.barLabel', { id: orderId })}
                      </p>
                    </div>
                  </div>
                  <ZigzagEdge position="bottom" />
                </div>
              </div>

              {/* Printer slot */}
              <div className="su-slot" aria-hidden>
                <div className="su-slot__lip" />
                <div className="su-slot__mouth" />
              </div>
            </div>

            <p className="su-tear">
              <span className="su-tear__arrow">
                <PaperArrowIcon />
              </span>
              {t('success.tear')}
            </p>
          </section>
        </div>
      </IonContent>

      <IonFooter className="ion-no-border su-footer-wrap">
        <IonToolbar className="su-footer">
          <div className="su-footer__inner">
            <div className="su-footer__text">
              <span className="su-footer__eyebrow">{t('success.footerEyebrow')}</span>
              <span className="su-footer__title">{t('success.footerTitle')}</span>
            </div>
            <button
              type="button"
              className="su-footer__cta btn-press"
              onClick={newSession}
            >
              <span className="su-footer__cta-plus">
                <PlusIcon />
              </span>
              {t('success.newSession')}
              <span className="su-footer__cta-chev">
                <ChevronRightIcon />
              </span>
            </button>
          </div>
        </IonToolbar>
      </IonFooter>
    </IonPage>
  );
}
