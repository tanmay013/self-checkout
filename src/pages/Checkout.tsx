import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonModal,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonLoading,
  useIonToast,
  useIonViewDidEnter,
} from '@ionic/react';
import { useMemo, useState, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import type { MessageKey } from '../i18n/messages';
import { useTranslation } from '../i18n/useTranslation';
import { createOrder } from '../services/orderService';
import {
  createRazorpayOrder,
  inrToPaise,
  isRazorpayConfigured,
  openRazorpayCheckout,
} from '../services/razorpayPayment';
import { useCartStore } from '../store/useCartStore';
import { useCustomerSignInStore } from '../store/useCustomerSignInStore';
import type { Address, PaymentMethod } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { visionLabel } from '../utils/pricing';
import './Checkout.css';

/* ---------------- Icons ---------------- */

function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M10 2 16 4v5c0 4-2.6 6.4-6 7-3.4-.6-6-3-6-7V4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m7.4 9.6 1.8 1.8 3.4-3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect
        x="5"
        y="11"
        width="14"
        height="10"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 11V8a4 4 0 0 1 8 0v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16" r="1.4" fill="currentColor" />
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

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M5 10.5 9 14.5 15.5 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StoreBoxIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#eaf6ee" />
      <path
        d="M10 11h12l-1 11H11l-1-11Z"
        fill="#ffffff"
        stroke="#126c44"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M13 11v-1.5a3 3 0 0 1 6 0V11"
        fill="none"
        stroke="#126c44"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UpiMarkIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden>
      <rect x="0" y="0" width="36" height="36" rx="8" fill="#eef1ff" />
      <path d="M18 8l6 10h-4l2 10" fill="none" stroke="#5f2ee6" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M14 8l4 10" fill="none" stroke="#ea7a1c" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** Decorative dummy QR for mock UPI (not scannable). */
function DummyUpiQr() {
  const n = 29;
  const u = 100 / n;
  const cells: { x: number; y: number }[] = [];

  const finder = (bi: number, bj: number) => {
    for (let i = 0; i < 7; i += 1) {
      for (let j = 0; j < 7; j += 1) {
        const row = bi + i;
        const col = bj + j;
        const edge = i === 0 || i === 6 || j === 0 || j === 6;
        const core = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        if (edge || core) cells.push({ x: col, y: row });
      }
    }
  };
  finder(0, 0);
  finder(0, n - 7);
  finder(n - 7, 0);

  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const inFinder =
        (i < 7 && j < 7) || (i < 7 && j >= n - 7) || (i >= n - 7 && j < 7);
      if (inFinder) continue;
      if (((i * 17 + j * 23) % 10) < 4) {
        cells.push({ x: j, y: i });
      }
    }
  }

  return (
    <svg viewBox="0 0 100 100" className="ck-upi-qr" aria-hidden>
      <rect width="100" height="100" rx="6" fill="#ffffff" />
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        rx="4"
        fill="none"
        stroke="rgba(0, 0, 68, 0.12)"
        strokeWidth="1"
      />
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={2.5 + c.x * u}
          y={2.5 + c.y * u}
          width={u * 0.88}
          height={u * 0.88}
          fill="#000042"
          rx="0.35"
        />
      ))}
    </svg>
  );
}

function CardIcon() {
  return (
    <svg viewBox="0 0 36 28" aria-hidden>
      <rect x="2" y="3" width="32" height="22" rx="3" fill="#ffffff" stroke="#000042" strokeWidth="1.5" />
      <rect x="2" y="8" width="32" height="4" fill="#000042" />
      <rect x="6" y="17" width="8" height="2" rx="1" fill="#ffc24a" />
      <rect x="16" y="17" width="4" height="2" rx="1" fill="#000042" opacity="0.35" />
    </svg>
  );
}

function RupeeCoinIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="14" fill="#fff2c5" stroke="#c88c18" strokeWidth="1.5" />
      <path
        d="M10 11h12M10 15h12M18 11c2 0 4 1.6 4 4s-2 4-4 4h-3l5 5"
        fill="none"
        stroke="#7a4a10"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------------- Payment method data ---------------- */

interface PaymentOption {
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: ReactElement;
  brands: { label: string; cls: string }[];
}

function paymentOptionsForLocale(
  t: (key: MessageKey, params?: Record<string, string | number>) => string
): PaymentOption[] {
  return [
    {
      id: 'upi',
      title: t('checkout.paymentUpi'),
      subtitle: t('checkout.paymentUpiSub'),
      icon: <UpiMarkIcon />,
      brands: [
        { label: 'GPay', cls: 'ck-brand--gpay' },
        { label: 'PhonePe', cls: 'ck-brand--phonepe' },
        { label: 'Paytm', cls: 'ck-brand--paytm' },
      ],
    },
    {
      id: 'card',
      title: t('checkout.paymentCard'),
      subtitle: t('checkout.paymentCardSub'),
      icon: <CardIcon />,
      brands: [
        { label: 'VISA', cls: 'ck-brand--visa' },
        { label: 'MC', cls: 'ck-brand--mc' },
        { label: 'RUPAY', cls: 'ck-brand--rupay' },
      ],
    },
    {
      id: 'cash',
      title: t('checkout.paymentCash'),
      subtitle: t('checkout.paymentCashSub'),
      icon: <RupeeCoinIcon />,
      brands: [],
    },
  ];
}

/* ---------------- Store pickup (kiosk default) ---------------- */

const KIOSK_PICKUP_ADDRESS: Address = {
  name: 'Lenskart Store · LK001, HSR Layout',
  phone: '—',
  line1: 'Ready at the counter in under 5 min · no shipping fee',
  city: 'HSR Layout',
  pincode: '560102',
};

const PICKUP_ORDER_REF = 'LK-8741';

/* ---------------- Page ---------------- */

export default function Checkout() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());
  const discount = useCartStore((s) => s.getDiscount());
  const gst = useCartStore((s) => s.getGst());
  const total = useCartStore((s) => s.getTotal());
  const [payment, setPayment] = useState<PaymentMethod>('upi');
  const [presentLoading, dismissLoading] = useIonLoading();
  const [present] = useIonToast();
  const [isScrolled, setIsScrolled] = useState(false);
  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [upiModalStep, setUpiModalStep] = useState<'scan' | 'processing'>(
    'scan'
  );
  const mobileDigits = useCustomerSignInStore((s) => s.mobileDigits);

  const paymentOptions = useMemo(() => paymentOptionsForLocale(t), [t]);

  const canPay = items.length > 0;
  const razorpayLive = isRazorpayConfigured();

  useIonViewDidEnter(() => {
    void Promise.resolve(useCustomerSignInStore.persist.rehydrate()).then(() => {
      if (useCartStore.getState().items.length === 0) {
        navigate('/cart', { replace: true });
        return;
      }
      if (!useCustomerSignInStore.getState().isSignedIn) {
        navigate('/sign-in', { replace: true });
      }
    });
  });

  const summary = useMemo(
    () => ({ subtotal, discount, gst, total }),
    [subtotal, discount, gst, total]
  );

  const primaryLine = items[0];
  const additionalCount = items.length > 1 ? items.length - 1 : 0;

  const primaryBrand =
    (primaryLine?.product.brand ?? '').trim().toUpperCase() || 'BRAND';
  const primaryTitle = primaryLine
    ? `${primaryLine.product.name}${primaryLine.product.id ? ` · ${primaryLine.product.id}` : ''}`
    : 'Your order';

  const finalizeOrder = async () => {
    const { orderId } = await createOrder(
      items,
      KIOSK_PICKUP_ADDRESS,
      payment
    );
    sessionStorage.setItem('lastOrderId', orderId);
    navigate('/success', { state: { orderId } });
  };

  /** Kiosk mock: short delay then create order (cash, card without Razorpay, or UPI modal). */
  const runMockPaymentFinalize = async () => {
    await new Promise((r) => setTimeout(r, 1500));
    await finalizeOrder();
  };

  const payWithRazorpay = async () => {
    let razorpayCheckoutSucceeded = false;
    await presentLoading({ message: t('checkout.razorpayPrep'), duration: 0 });
    try {
      const keyId = (import.meta.env.VITE_RAZORPAY_KEY_ID ?? '').trim();
      const amountPaise = inrToPaise(total);
      const rzOrder = await createRazorpayOrder(amountPaise, PICKUP_ORDER_REF);
      await dismissLoading();

      await openRazorpayCheckout({
        keyId,
        orderId: rzOrder.orderId,
        amountPaise: rzOrder.amount,
        currency: rzOrder.currency,
        name: 'Store Kiosk',
        description: primaryTitle.slice(0, 120),
        prefillContact:
          mobileDigits.length === 10 ? `+91${mobileDigits}` : undefined,
      });
      razorpayCheckoutSucceeded = true;
      await finalizeOrder();
    } catch (err) {
      await dismissLoading().catch(() => undefined);
      if (razorpayCheckoutSucceeded) {
        present({
          message: t('checkout.paymentStaff'),
          duration: 4200,
          position: 'bottom',
          color: 'danger',
        });
        return;
      }
      const detail = err instanceof Error ? err.message : 'Payment was not completed';
      present({
        message:
          detail === 'Razorpay checkout dismissed'
            ? t('checkout.paymentCancelled')
            : `${t('checkout.paymentFailedPrefix')} ${detail}`,
        duration: 3800,
        position: 'bottom',
        color: 'danger',
      });
    }
  };

  const pay = async () => {
    if (payment === 'cash') {
      await presentLoading({ message: t('checkout.processing'), duration: 0 });
      try {
        await runMockPaymentFinalize();
      } catch {
        present({
          message: t('checkout.payFail'),
          duration: 2400,
          position: 'bottom',
          color: 'danger',
        });
      } finally {
        await dismissLoading();
      }
      return;
    }

    if (payment === 'upi' && !razorpayLive) {
      setUpiModalStep('scan');
      setUpiModalOpen(true);
      return;
    }

    if (razorpayLive) {
      try {
        await payWithRazorpay();
      } catch {
        present({
          message: t('checkout.payFail'),
          duration: 2400,
          position: 'bottom',
          color: 'danger',
        });
      }
      return;
    }

    await presentLoading({ message: t('checkout.processing'), duration: 0 });
    try {
      await runMockPaymentFinalize();
    } catch {
      present({
        message: t('checkout.payFail'),
        duration: 2400,
        position: 'bottom',
        color: 'danger',
      });
    } finally {
      await dismissLoading();
    }
  };

  const completeUpiFromModal = async () => {
    setUpiModalStep('processing');
    try {
      await runMockPaymentFinalize();
      setUpiModalOpen(false);
      setUpiModalStep('scan');
    } catch {
      setUpiModalStep('scan');
      present({
        message: t('checkout.payFail'),
        duration: 2400,
        position: 'bottom',
        color: 'danger',
      });
    }
  };

  const onUpiModalDismiss = () => {
    setUpiModalOpen(false);
    setUpiModalStep('scan');
  };

  return (
    <IonPage className={`ck-ionpage${isScrolled ? ' is-scrolled' : ''}`}>
      <AppHeader
        title={t('checkout.title')}
        defaultHref="/cart"
        endSlot={
          <span className="ck-secure-chip" aria-hidden>
            <span className="ck-secure-chip__icon">
              <ShieldCheckIcon />
            </span>
            {t('checkout.secureChip')}
          </span>
        }
      />
      <IonContent
        fullscreen
        className="ck-page"
        scrollEvents
        onIonScroll={(e) => {
          const y = e.detail.scrollTop;
          if (y > 12 && !isScrolled) setIsScrolled(true);
          else if (y <= 12 && isScrolled) setIsScrolled(false);
        }}
      >
        <div className="ck-body">
          <section className="ck-intro">
            <p className="ck-intro__eyebrow">{t('checkout.introEyebrow')}</p>
            <h1 className="ck-intro__title">{t('checkout.introTitle')}</h1>
            <p className="ck-intro__sub">
              {razorpayLive ? t('checkout.introSubRazorpay') : t('checkout.introSubDemo')}
            </p>
            <span className="ck-intro__underline" aria-hidden />
          </section>

          {/* ----- Order summary ----- */}
          <section className="ck-summary">
            <header className="ck-summary__head">
              <h2 className="ck-summary__title">{t('checkout.orderSummary')}</h2>
              <span className="ck-summary__ref">
                {t('checkout.orderRef', { ref: PICKUP_ORDER_REF })}
              </span>
            </header>

            {primaryLine ? (
              <div className="ck-summary__item">
                <div className="ck-summary__thumbwrap">
                  {primaryLine.product.images?.[0] ? (
                    <img
                      className="ck-summary__thumb"
                      src={primaryLine.product.images[0]}
                      alt={primaryLine.product.name}
                    />
                  ) : (
                    <div className="ck-summary__thumb ck-summary__thumb--placeholder" />
                  )}
                </div>
                <div className="ck-summary__itemmain">
                  <p className="ck-summary__brand">{primaryBrand}</p>
                  <p className="ck-summary__itemname">{primaryTitle}</p>
                  <div className="ck-summary__pills">
                    <span className="ck-pill ck-pill--vision">
                      {visionLabel(primaryLine.lens.visionType)}
                    </span>
                    <span className="ck-pill ck-pill--qty">
                      {t('checkout.qtyPill', { n: primaryLine.qty })}
                    </span>
                    {primaryLine.lens.antiGlare ? (
                      <span className="ck-pill ck-pill--addon">{t('cart.antiGlare')}</span>
                    ) : null}
                    {additionalCount > 0 ? (
                      <span className="ck-pill ck-pill--more">
                        {t('checkout.morePill', { n: additionalCount })}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="ck-summary__rule" aria-hidden />

            <div className="ck-summary__rows">
              <div className="ck-summary__row">
                <span>{t('checkout.subtotal')}</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              <div className="ck-summary__row ck-summary__row--discount">
                <span>{t('checkout.discount')}</span>
                <span>− {formatCurrency(summary.discount)}</span>
              </div>
              <div className="ck-summary__row">
                <span>{t('checkout.gst')}</span>
                <span>{formatCurrency(summary.gst)}</span>
              </div>
            </div>

            <div className="ck-summary__total">
              <span>{t('checkout.totalPayable')}</span>
              <span className="ck-summary__totalval">
                {formatCurrency(summary.total)}
              </span>
            </div>
          </section>

          {/* ----- Pickup method ----- */}
          <section className="ck-pickup">
            <div className="ck-pickup__row">
              <div className="ck-pickup__icon">
                <StoreBoxIcon />
              </div>
              <div className="ck-pickup__body">
                <div className="ck-pickup__headrow">
                  <h2 className="ck-pickup__title">{t('checkout.pickupTitle')}</h2>
                  <button
                    type="button"
                    className="ck-pickup__change"
                    onClick={() =>
                      present({
                        message: t('checkout.pickupToast'),
                        duration: 2200,
                        position: 'bottom',
                        color: 'dark',
                      })
                    }
                  >
                    {t('checkout.pickupChange')}
                  </button>
                </div>
                <p className="ck-pickup__eyebrow">{t('checkout.pickupEyebrow')}</p>
                <p className="ck-pickup__store">{t('checkout.pickupStore')}</p>
                <p className="ck-pickup__note">{t('checkout.pickupNote')}</p>
              </div>
              <div className="ck-pickup__live" aria-hidden>
                <span className="ck-pickup__livedot" />
                <span className="ck-pickup__livemain">{t('checkout.live')}</span>
                <span className="ck-pickup__livecounter">{t('checkout.counter')}</span>
              </div>
            </div>
          </section>

          {/* ----- Payment method ----- */}
          <section className="ck-payment">
            <header className="ck-payment__head">
              <h2 className="ck-payment__title">{t('checkout.paymentTitle')}</h2>
              <span className="ck-payment__hint">{t('checkout.paymentHint')}</span>
            </header>

            <div className="ck-stack">
              {paymentOptions.map((opt) => {
                const isActive = payment === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`ck-pm${isActive ? ' is-active' : ''}`}
                    onClick={() => setPayment(opt.id)}
                    aria-pressed={isActive}
                  >
                    <span className="ck-pm__icon">{opt.icon}</span>
                    <span className="ck-pm__body">
                      <span className="ck-pm__title">{opt.title}</span>
                      <span className="ck-pm__sub">{opt.subtitle}</span>
                    </span>
                    {opt.brands.length ? (
                      <span className="ck-pm__brands">
                        {opt.brands.map((b) => (
                          <span
                            key={b.label}
                            className={`ck-brand ${b.cls}`}
                          >
                            {b.label}
                          </span>
                        ))}
                      </span>
                    ) : null}
                    <span className={`ck-radio${isActive ? ' is-on' : ''}`}>
                      {isActive ? <CheckIcon /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="ck-mock">
              <em>
                {razorpayLive ? t('checkout.mockHintRazorpay') : t('checkout.mockHintDemo')}
              </em>
            </p>
          </section>
        </div>
      </IonContent>

      <IonFooter className="ion-no-border ck-footer-wrap">
        <IonToolbar className="ck-footer">
          <div className="ck-footer__inner">
            <div className="ck-footer__price">
              <span className="ck-footer__label">{t('checkout.footerTotal')}</span>
              <div className="ck-footer__priceRow">
                <span className="ck-footer__amount">
                  {formatCurrency(summary.total)}
                </span>
                <span className="ck-footer__incl">{t('checkout.footerIncl')}</span>
              </div>
            </div>
            <button
              type="button"
              className="ck-footer__cta btn-press"
              disabled={!canPay}
              onClick={pay}
            >
              <span className="ck-footer__cta-lock">
                <LockIcon />
              </span>
              {t('checkout.payNow')}
              <span className="ck-footer__cta-chev">
                <ChevronRightIcon />
              </span>
            </button>
          </div>
        </IonToolbar>
      </IonFooter>

      <IonModal
        isOpen={upiModalOpen}
        onDidDismiss={onUpiModalDismiss}
        backdropDismiss={upiModalStep === 'scan'}
        className="ck-upi-ionmodal"
      >
        <IonHeader className="ion-no-border ck-upi-modal__ionhead">
          <IonToolbar className="ck-upi-modal__toolbar">
            <IonTitle className="ck-upi-modal__title">{t('checkout.upiTitle')}</IonTitle>
            <IonButtons slot="end">
              <IonButton
                fill="clear"
                className="ck-upi-modal__close"
                onClick={() => setUpiModalOpen(false)}
                disabled={upiModalStep === 'processing'}
              >
                {t('common.close')}
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ck-upi-modal__ioncontent">
          <div className="ck-upi-modal">
            {upiModalStep === 'scan' ? (
              <>
                <p className="ck-upi-modal__eyebrow">{t('checkout.upiScanEyebrow')}</p>
                <p className="ck-upi-modal__lead">{t('checkout.upiScanLead')}</p>
                <div className="ck-upi-modal__qrwrap">
                  <DummyUpiQr />
                </div>
                <p className="ck-upi-modal__amt">
                  <span>{t('checkout.upiAmount')}</span>
                  <strong>{formatCurrency(summary.total)}</strong>
                </p>
                <button
                  type="button"
                  className="ck-upi-modal__cta btn-press"
                  onClick={() => void completeUpiFromModal()}
                >
                  {t('checkout.upiMarkComplete')}
                  <span className="ck-footer__cta-chev" aria-hidden>
                    <ChevronRightIcon />
                  </span>
                </button>
              </>
            ) : (
              <div className="ck-upi-modal__processing">
                <IonSpinner name="crescent" className="ck-upi-modal__spinner" />
                <p className="ck-upi-modal__processing-label">{t('checkout.upiProcessing')}</p>
                <p className="ck-upi-modal__processing-sub">{t('checkout.upiProcessingSub')}</p>
              </div>
            )}
          </div>
        </IonContent>
      </IonModal>
    </IonPage>
  );
}
