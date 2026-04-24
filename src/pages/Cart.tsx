import {
  IonContent,
  IonFooter,
  IonPage,
  IonToolbar,
  useIonToast,
  useIonViewDidEnter,
} from '@ionic/react';
import { useMemo, useState, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useTranslation } from '../i18n/useTranslation';
import { EmptyState } from '../components/EmptyState';
import { getUnitBreakdown, useCartStore } from '../store/useCartStore';
import { useCustomerSignInStore } from '../store/useCustomerSignInStore';
import type { CartItem as CartLine } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { visionLabel } from '../utils/pricing';
import './Cart.css';

/* ---------------- Icons ---------------- */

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

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M5 7h14M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M7 7l1 13a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 11v7M14 11v7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M5 10h10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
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
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M3 14.5 3 17l2.5 0 9-9L12 5.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="m12.4 5.1 2.5 2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function VisionPillIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10" cy="10" r="3" fill="currentColor" />
    </svg>
  );
}

function AntiGlarePillIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 10q5-3 10 0" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function HardCaseIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#f4e6c7" />
      <rect
        x="7"
        y="10"
        width="18"
        height="13"
        rx="3"
        fill="#ffffff"
        stroke="#000042"
        strokeWidth="1.6"
      />
      <path d="M7 15h18" stroke="#000042" strokeWidth="1.4" />
      <circle cx="16" cy="19" r="1.4" fill="#000042" />
    </svg>
  );
}

function CouponXIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M7 7l6 6M13 7l-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 32 24" aria-hidden>
      <path
        d="M2 5h16v12H2zM18 9h7l4 4v4h-11z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="19" r="2.3" fill="#ffffff" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="23" cy="19" r="2.3" fill="#ffffff" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <path
        d="M16 6l10 4v12l-10 4L6 22V10z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M6 10l10 4 10-4M16 14v12" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PaymentIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden>
      <rect
        x="4"
        y="8"
        width="20"
        height="13"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M4 12h20" stroke="currentColor" strokeWidth="1.8" />
      <rect x="8" y="16" width="6" height="2" rx="1" fill="var(--brand-accent, #ffc24a)" />
    </svg>
  );
}

/* ---------------- Step indicator ---------------- */

const TOTAL_STEPS = 4;
const ACTIVE_STEP = 4;

function StepIndicator() {
  const { t } = useTranslation();
  const steps = Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1);
  return (
    <div
      className="ct-steps"
      aria-label={t('cart.stepAria', { active: ACTIVE_STEP, total: TOTAL_STEPS })}
    >
      {steps.map((n) => {
        const isDone = n < ACTIVE_STEP;
        const isActive = n === ACTIVE_STEP;
        const cls =
          'ct-step' +
          (isDone ? ' ct-step--done' : '') +
          (isActive ? ' ct-step--active' : '');
        return (
          <span key={n} className={cls}>
            {isDone ? <CheckIcon /> : <span>{n}</span>}
          </span>
        );
      })}
    </div>
  );
}

/* ---------------- Cart line card ---------------- */

interface CartLineCardProps {
  item: CartLine;
}

function CartLineCard({ item }: CartLineCardProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const [present] = useIonToast();

  const breakdown = getUnitBreakdown(item.product, item.lens);
  const lineTotal = breakdown.unit * item.qty;
  const lineMrp = item.product.mrp * item.qty;
  const brand = (item.product.brand ?? '').trim();
  const modelHint = item.product.material || item.product.shape || '';

  return (
    <div className="ct-line">
      <button
        type="button"
        className="ct-line__remove"
        aria-label={t('cart.removeAria')}
        onClick={() => {
          removeItem(item.id);
          present({
            message: t('cart.removedToast'),
            duration: 2000,
            position: 'bottom',
            color: 'dark',
          });
        }}
      >
        <TrashIcon />
      </button>

      <div className="ct-line__row">
        <div className="ct-line__thumbwrap">
          {item.product.images?.[0] ? (
            <img
              className="ct-line__thumb"
              src={item.product.images[0]}
              alt={item.product.name}
              loading="lazy"
            />
          ) : (
            <div className="ct-line__thumb ct-line__thumb--placeholder" />
          )}
        </div>

        <div className="ct-line__main">
          {brand ? (
            <p className="ct-line__brand">{brand.toUpperCase()}</p>
          ) : null}
          <h3 className="ct-line__name">{item.product.name}</h3>
          {modelHint ? (
            <p className="ct-line__model">
              {t('cart.model', { id: item.product.id })}
              {item.product.color ? ` · ${item.product.color}` : ''}
            </p>
          ) : (
            <p className="ct-line__model">{t('cart.model', { id: item.product.id })}</p>
          )}

          <div className="ct-line__pills">
            <span className="ct-pill ct-pill--vision">
              <VisionPillIcon />
              {visionLabel(item.lens.visionType)}
            </span>
            {item.lens.antiGlare ? (
              <span className="ct-pill ct-pill--addon">
                <AntiGlarePillIcon />
                {t('cart.antiGlare')}
              </span>
            ) : null}
            {item.lens.scratchResistant ? (
              <span className="ct-pill ct-pill--addon">
                <AntiGlarePillIcon />
                {t('cart.scratchResistant')}
              </span>
            ) : null}
            <button
              type="button"
              className="ct-pill ct-pill--edit"
              onClick={() =>
                navigate(`/lens/${encodeURIComponent(item.productId)}`)
              }
            >
              <EditIcon />
              {t('cart.editLens')}
            </button>
          </div>
        </div>

        <div className="ct-line__pricecol">
          <span className="ct-line__price">{formatCurrency(lineTotal)}</span>
          {lineMrp > lineTotal ? (
            <span className="ct-line__mrp">{formatCurrency(lineMrp)}</span>
          ) : null}
        </div>
      </div>

      <div className="ct-line__qtyrow">
        <span className="ct-line__qtylabel">{t('cart.quantity')}</span>
        <div className="ct-stepper" role="group" aria-label={t('cart.quantity')}>
          <button
            type="button"
            className="ct-stepper__btn"
            aria-label={t('cart.decQtyAria')}
            onClick={() => updateQty(item.id, item.qty - 1)}
            disabled={item.qty <= 1}
          >
            <MinusIcon />
          </button>
          <span className="ct-stepper__val">{item.qty}</span>
          <button
            type="button"
            className="ct-stepper__btn ct-stepper__btn--plus"
            aria-label={t('cart.incQtyAria')}
            onClick={() => updateQty(item.id, item.qty + 1)}
          >
            <PlusIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Delivery option card ---------------- */

interface DeliveryOption {
  id: 'pickup' | 'home';
  icon: ReactElement;
  title: string;
  subtitle: string;
  comingSoon?: boolean;
}

/* ---------------- Page ---------------- */

export default function Cart() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isCustomerSignedIn = useCustomerSignInStore((s) => s.isSignedIn);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());
  const [present] = useIonToast();

  const [hardCaseAdded, setHardCaseAdded] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryOption['id']>('pickup');
  const [isScrolled, setIsScrolled] = useState(false);

  const hasItems = items.length > 0;

  const deliveryOptions = useMemo<DeliveryOption[]>(
    () => [
      {
        id: 'pickup',
        icon: <TruckIcon />,
        title: t('cart.deliveryPickupTitle'),
        subtitle: t('cart.deliveryPickupSub'),
      },
      {
        id: 'home',
        icon: <BoxIcon />,
        title: t('cart.deliveryHomeTitle'),
        subtitle: t('cart.deliveryHomeSub'),
        comingSoon: true,
      },
    ],
    [t]
  );

  useIonViewDidEnter(() => {
    void useCustomerSignInStore.persist.rehydrate();
  });

  const totals = useMemo(() => {
    const frameSubtotal = items.reduce(
      (sum, i) => sum + getUnitBreakdown(i.product, i.lens).frame * i.qty,
      0
    );
    const lensSubtotal = items.reduce(
      (sum, i) => sum + getUnitBreakdown(i.product, i.lens).vision * i.qty,
      0
    );
    const addonSubtotal = items.reduce(
      (sum, i) => sum + getUnitBreakdown(i.product, i.lens).addons * i.qty,
      0
    );
    const hardCaseAmount = hardCaseAdded ? 199 : 0;
    const couponDiscount = couponApplied ? 200 : 0;
    const taxable = Math.max(
      0,
      frameSubtotal + lensSubtotal + addonSubtotal + hardCaseAmount - couponDiscount
    );
    const gst = Math.round(taxable * 0.18);
    const total = taxable + gst;
    const mrpTotal = items.reduce(
      (sum, i) => sum + i.product.mrp * i.qty,
      0
    );
    const savingsFromMrp = Math.max(0, mrpTotal - frameSubtotal);
    const savingsFromCase = hardCaseAdded ? 100 : 0;
    const totalSavings = savingsFromMrp + couponDiscount + savingsFromCase;

    return {
      frameSubtotal,
      lensSubtotal,
      addonSubtotal,
      hardCaseAmount,
      couponDiscount,
      gst,
      total,
      mrpTotal,
      totalSavings,
      pairs: items.reduce((n, i) => n + i.qty, 0),
    };
  }, [items, hardCaseAdded, couponApplied]);

  const activeAddonLabel = useMemo(() => {
    const anyAntiGlare = items.some((i) => i.lens.antiGlare);
    const anyScratch = items.some((i) => i.lens.scratchResistant);
    const labels: string[] = [];
    if (anyAntiGlare) labels.push(t('cart.antiGlare'));
    if (anyScratch) labels.push(t('cart.scratchResistant'));
    return labels.length ? labels.join(' + ') : null;
  }, [items, t]);

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    if (code === 'SINGLE') {
      setCouponApplied(true);
      present({
        message: t('cart.couponAppliedToast'),
        duration: 2000,
        position: 'bottom',
        color: 'dark',
      });
    } else {
      setCouponApplied(false);
      present({
        message: t('cart.couponInvalidToast'),
        duration: 2000,
        position: 'bottom',
        color: 'danger',
      });
    }
  };

  return (
    <IonPage className={`ct-ionpage${isScrolled ? ' is-scrolled' : ''}`}>
      <AppHeader
        title={t('cart.title')}
        defaultHref="/home"
        endSlot={<StepIndicator />}
      />
      <IonContent
        fullscreen
        className="ct-page"
        scrollEvents
        onIonScroll={(e) => {
          const y = e.detail.scrollTop;
          if (y > 12 && !isScrolled) setIsScrolled(true);
          else if (y <= 12 && isScrolled) setIsScrolled(false);
        }}
      >
        {!hasItems ? (
          <div className="ct-empty-wrap">
            <EmptyState
              title={t('cart.emptyTitle')}
              description={t('cart.emptyDesc')}
              actionLabel={t('cart.browseFrames')}
              onAction={() => navigate('/frames')}
            />
          </div>
        ) : (
          <div className="ct-body">
            <section className="ct-intro">
              <p className="ct-intro__eyebrow">{t('cart.stepEyebrow')}</p>
              <h1 className="ct-intro__title">{t('cart.introTitle')}</h1>
              <p className="ct-intro__sub">
                {totals.pairs === 1
                  ? t('cart.introSub_one', { count: totals.pairs })
                  : t('cart.introSub_other', { count: totals.pairs })}
              </p>
              <span className="ct-intro__underline" aria-hidden />
            </section>

            <section className="ct-stack">
              {items.map((item) => (
                <CartLineCard key={item.id} item={item} />
              ))}
            </section>

            {/* Hard case upsell */}
            <button
              type="button"
              className={`ct-upsell${hardCaseAdded ? ' is-added' : ''}`}
              onClick={() => setHardCaseAdded((v) => !v)}
            >
              <span className="ct-upsell__icon">
                <HardCaseIcon />
              </span>
              <span className="ct-upsell__body">
                <span className="ct-upsell__title">{t('cart.hardCaseTitle')}</span>
                <span className="ct-upsell__desc">{t('cart.hardCaseDesc')}</span>
              </span>
              <span className="ct-upsell__cta">
                {hardCaseAdded ? t('cart.added') : t('cart.add')}
              </span>
            </button>

            {/* Coupon card */}
            <div className={`ct-coupon${couponApplied ? ' is-applied' : ''}`}>
              <span className="ct-coupon__icon">
                <CouponXIcon />
              </span>
              <div className="ct-coupon__body">
                <span className="ct-coupon__title">{t('cart.applyCoupon')}</span>
                <label className="ct-coupon__field">
                  <input
                    className="ct-coupon__input"
                    type="text"
                    placeholder={t('cart.couponPlaceholder')}
                    value={coupon}
                    onChange={(e) => {
                      setCoupon(e.target.value);
                      if (couponApplied) setCouponApplied(false);
                    }}
                    autoCapitalize="characters"
                    spellCheck={false}
                  />
                </label>
              </div>
              <button
                type="button"
                className="ct-coupon__apply"
                onClick={applyCoupon}
                disabled={!coupon.trim() || couponApplied}
              >
                {couponApplied ? t('cart.applied') : t('cart.apply')}
              </button>
            </div>

            {/* Order summary */}
            <section className="ct-summary">
              <header className="ct-summary__head">
                <h2 className="ct-summary__title">{t('cart.orderSummary')}</h2>
                <span className="ct-summary__pairs">
                  {totals.pairs} {totals.pairs === 1 ? t('cart.pair') : t('cart.pairs')}
                </span>
              </header>
              <div className="ct-summary__rule" aria-hidden />
              <div className="ct-summary__rows">
                <div className="ct-summary__row">
                  <span>{t('cart.frameSubtotal')}</span>
                  <span>{formatCurrency(totals.frameSubtotal)}</span>
                </div>
                {totals.lensSubtotal > 0 ? (
                  <div className="ct-summary__row">
                    <span>{t('cart.lensType')}</span>
                    <span>+ {formatCurrency(totals.lensSubtotal)}</span>
                  </div>
                ) : null}
                {activeAddonLabel ? (
                  <div className="ct-summary__row">
                    <span>{t('cart.addonRow', { label: activeAddonLabel })}</span>
                    <span>+ {formatCurrency(totals.addonSubtotal)}</span>
                  </div>
                ) : null}
                {hardCaseAdded ? (
                  <div className="ct-summary__row">
                    <span>{t('cart.hardCaseTitle')}</span>
                    <span>+ {formatCurrency(totals.hardCaseAmount)}</span>
                  </div>
                ) : null}
                <div className="ct-summary__row ct-summary__row--discount">
                  <span>{t('cart.discount')}</span>
                  <span>− {formatCurrency(totals.couponDiscount)}</span>
                </div>
                <div className="ct-summary__row">
                  <span>{t('cart.gst')}</span>
                  <span>{formatCurrency(totals.gst)}</span>
                </div>
              </div>
              <div className="ct-summary__rule ct-summary__rule--dashed" aria-hidden />
              <div className="ct-summary__total">
                <span className="ct-summary__totallabel">{t('cart.totalPayable')}</span>
                <span className="ct-summary__totalmeta">
                  {totals.totalSavings > 0 ? (
                    <span className="ct-summary__save">
                      {t('cart.youSave', { amount: formatCurrency(totals.totalSavings) })}
                    </span>
                  ) : null}
                  <span className="ct-summary__totalval">
                    {formatCurrency(totals.total)}
                  </span>
                </span>
              </div>
            </section>

            {/* Delivery options */}
            <section className="ct-delivery">
              {deliveryOptions.map((opt) => {
                const isActive = !opt.comingSoon && delivery === opt.id;
                const cls =
                  'ct-delivery__card' +
                  (isActive ? ' is-active' : '') +
                  (opt.comingSoon ? ' is-disabled' : '');
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={cls}
                    onClick={() => {
                      if (!opt.comingSoon) setDelivery(opt.id);
                    }}
                    aria-pressed={isActive}
                    aria-disabled={opt.comingSoon}
                  >
                    <span className="ct-delivery__icon">{opt.icon}</span>
                    <span className="ct-delivery__body">
                      <span className="ct-delivery__title">{opt.title}</span>
                      <span className="ct-delivery__sub">{opt.subtitle}</span>
                    </span>
                    {opt.comingSoon ? (
                      <span className="ct-delivery__soon">{t('cart.comingSoon')}</span>
                    ) : null}
                  </button>
                );
              })}
            </section>
          </div>
        )}
      </IonContent>

      {hasItems ? (
        <IonFooter className="ion-no-border ct-footer-wrap">
          <IonToolbar className="ct-footer">
            <div className="ct-footer__inner">
              <div className="ct-footer__price">
                <span className="ct-footer__label">{t('cart.footerTotal')}</span>
                <div className="ct-footer__priceRow">
                  <span className="ct-footer__amount">
                    {formatCurrency(totals.total)}
                  </span>
                  {totals.totalSavings > 0 ? (
                    <span className="ct-footer__save">
                      {t('cart.saved', { amount: formatCurrency(totals.totalSavings) })}
                    </span>
                  ) : null}
                </div>
              </div>
              <button
                type="button"
                className="ct-footer__cta btn-press"
                onClick={() => navigate(isCustomerSignedIn ? '/checkout' : '/sign-in')}
                disabled={!hasItems || subtotal <= 0}
              >
                <span className="ct-footer__cta-pay">
                  <PaymentIcon />
                </span>
                {t('cart.proceedPay')}
                <span className="ct-footer__cta-chev">
                  <ChevronRightIcon />
                </span>
              </button>
            </div>
          </IonToolbar>
        </IonFooter>
      ) : null}
    </IonPage>
  );
}
