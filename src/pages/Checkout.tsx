import {
  IonContent,
  IonFooter,
  IonPage,
  IonToolbar,
  useIonLoading,
  useIonToast,
  useIonViewDidEnter,
} from '@ionic/react';
import { useMemo, useState, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { createOrder } from '../services/orderService';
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

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'upi',
    title: 'UPI',
    subtitle: 'GPay · PhonePe · Paytm · BHIM',
    icon: <UpiMarkIcon />,
    brands: [
      { label: 'GPay', cls: 'ck-brand--gpay' },
      { label: 'PhonePe', cls: 'ck-brand--phonepe' },
      { label: 'Paytm', cls: 'ck-brand--paytm' },
    ],
  },
  {
    id: 'card',
    title: 'Card',
    subtitle: 'Visa · Mastercard · RuPay · Amex',
    icon: <CardIcon />,
    brands: [
      { label: 'VISA', cls: 'ck-brand--visa' },
      { label: 'MC', cls: 'ck-brand--mc' },
      { label: 'RUPAY', cls: 'ck-brand--rupay' },
    ],
  },
  {
    id: 'cash',
    title: 'Cash at counter',
    subtitle: 'Pay at the billing desk · associate will assist',
    icon: <RupeeCoinIcon />,
    brands: [],
  },
];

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
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());
  const discount = useCartStore((s) => s.getDiscount());
  const gst = useCartStore((s) => s.getGst());
  const total = useCartStore((s) => s.getTotal());
  const [payment, setPayment] = useState<PaymentMethod>('upi');
  const [presentLoading, dismissLoading] = useIonLoading();
  const [present] = useIonToast();
  const [isScrolled, setIsScrolled] = useState(false);

  const canPay = items.length > 0;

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

  const pay = async () => {
    await presentLoading({ message: 'Processing payment…', duration: 0 });
    try {
      await new Promise((r) => setTimeout(r, 1500));
      const { orderId } = await createOrder(items, KIOSK_PICKUP_ADDRESS, payment);
      sessionStorage.setItem('lastOrderId', orderId);
      await dismissLoading();
      navigate('/success', { state: { orderId } });
    } catch {
      await dismissLoading();
      present({
        message: 'Payment failed · please try again',
        duration: 2400,
        position: 'bottom',
        color: 'danger',
      });
    }
  };

  return (
    <IonPage className={`ck-ionpage${isScrolled ? ' is-scrolled' : ''}`}>
      <AppHeader
        title="Checkout"
        defaultHref="/cart"
        endSlot={
          <span className="ck-secure-chip" aria-hidden>
            <span className="ck-secure-chip__icon">
              <ShieldCheckIcon />
            </span>
            Secure checkout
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
            <p className="ck-intro__eyebrow">FINAL STEP · PAYMENT</p>
            <h1 className="ck-intro__title">Confirm &amp; pay</h1>
            <p className="ck-intro__sub">
              Payment is mocked · no charges will actually be made
            </p>
            <span className="ck-intro__underline" aria-hidden />
          </section>

          {/* ----- Order summary ----- */}
          <section className="ck-summary">
            <header className="ck-summary__head">
              <h2 className="ck-summary__title">Order summary</h2>
              <span className="ck-summary__ref">ORDER #{PICKUP_ORDER_REF}</span>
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
                      Qty {primaryLine.qty}
                    </span>
                    {primaryLine.lens.antiGlare ? (
                      <span className="ck-pill ck-pill--addon">Anti-glare</span>
                    ) : null}
                    {additionalCount > 0 ? (
                      <span className="ck-pill ck-pill--more">
                        +{additionalCount} more
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="ck-summary__rule" aria-hidden />

            <div className="ck-summary__rows">
              <div className="ck-summary__row">
                <span>Subtotal</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              <div className="ck-summary__row ck-summary__row--discount">
                <span>Discount</span>
                <span>− {formatCurrency(summary.discount)}</span>
              </div>
              <div className="ck-summary__row">
                <span>GST (18%)</span>
                <span>{formatCurrency(summary.gst)}</span>
              </div>
            </div>

            <div className="ck-summary__total">
              <span>Total payable</span>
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
                  <h2 className="ck-pickup__title">Pickup method</h2>
                  <button
                    type="button"
                    className="ck-pickup__change"
                    onClick={() =>
                      present({
                        message:
                          'Home delivery is coming soon · defaulting to store pickup',
                        duration: 2200,
                        position: 'bottom',
                        color: 'dark',
                      })
                    }
                  >
                    Change
                  </button>
                </div>
                <p className="ck-pickup__eyebrow">STORE PICKUP · INSTANT</p>
                <p className="ck-pickup__store">Lenskart Store · LK001, HSR Layout</p>
                <p className="ck-pickup__note">
                  Ready at the counter in under 5 min · no shipping fee
                </p>
              </div>
              <div className="ck-pickup__live" aria-hidden>
                <span className="ck-pickup__livedot" />
                <span className="ck-pickup__livemain">Live</span>
                <span className="ck-pickup__livecounter">Counter 3</span>
              </div>
            </div>
          </section>

          {/* ----- Payment method ----- */}
          <section className="ck-payment">
            <header className="ck-payment__head">
              <h2 className="ck-payment__title">Payment method</h2>
              <span className="ck-payment__hint">Pick one</span>
            </header>

            <div className="ck-stack">
              {PAYMENT_OPTIONS.map((opt) => {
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
              <em>Mock payment — no charges will be made on this kiosk</em>
            </p>
          </section>
        </div>
      </IonContent>

      <IonFooter className="ion-no-border ck-footer-wrap">
        <IonToolbar className="ck-footer">
          <div className="ck-footer__inner">
            <div className="ck-footer__price">
              <span className="ck-footer__label">TOTAL PAYABLE</span>
              <div className="ck-footer__priceRow">
                <span className="ck-footer__amount">
                  {formatCurrency(summary.total)}
                </span>
                <span className="ck-footer__incl">Incl. all taxes</span>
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
              Pay now
              <span className="ck-footer__cta-chev">
                <ChevronRightIcon />
              </span>
            </button>
          </div>
        </IonToolbar>
      </IonFooter>
    </IonPage>
  );
}
