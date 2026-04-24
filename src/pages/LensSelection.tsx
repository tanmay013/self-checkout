import { IonContent, IonFooter, IonPage, IonToolbar } from '@ionic/react';
import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { getProductById } from '../services/productService';
import { useCartStore } from '../store/useCartStore';
import type { LensSelection as LensSelectionT, Product, VisionType } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import {
  ADDON_PRICES,
  computeLineUnitTotal,
  VISION_PRICES,
} from '../utils/pricing';
import './LensSelection.css';

/** Lens row used for non–lens-wear cart lines (cleaner, bitz) so unit price = product.price only. */
const ACCESSORY_LENS: LensSelectionT = {
  visionType: 'single',
  antiGlare: false,
  scratchResistant: false,
};

const GST_RATE = 0.18;

/** Cross-sell SKUs from Lenskart API (static snapshot). */
const OFFER_AQUALENS: Product = {
  id: '123656',
  name: 'Aqualens Lens Cleaner',
  brand: 'Aqualens',
  price: 129,
  mrp: 150,
  material: 'Solution',
  shape: 'Accessory',
  size: '100 ml',
  color: '',
  description: '100 ml · alcohol-free · anti-streak',
  images: [
    'https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//a/q/aqualens-lens-lens-spray-100-ml__mg_9794_1.jpg',
  ],
  faceShapes: ['Oval'],
  gender: 'Unisex',
  priceBand: 'lt1500',
};

const OFFER_BITZ: Product = {
  id: '239250',
  name: 'Lenskart Tropical BITZ',
  brand: 'Lenskart',
  price: 500,
  mrp: 500,
  material: 'Metal',
  shape: 'Accessory',
  size: 'One size',
  color: 'Silver',
  description: 'Accessory',
  images: [
    'https://static5.lenskart.com/media/catalog/product/pro/1/thumbnail/1080x1080/9df78eab33525d08d6e5fb8d27136e95//l/i/lenskart-tropical-bitz-accessory_dsc3468_09_12_2025.jpg',
  ],
  faceShapes: ['Oval'],
  gender: 'Women',
  priceBand: 'lt1500',
};

const BITZ_GRID: {
  id: string;
  name: string;
  detail: string;
  cardBg: string;
}[] = [
  { id: 'shell', name: 'Shell', detail: 'Silver · coastal', cardBg: '#e8eef8' },
  { id: 'shuriken', name: 'Shuriken', detail: 'Silver · edge', cardBg: '#ede8f8' },
  { id: 'starfish', name: 'Starfish', detail: 'Silver · reef', cardBg: '#fff5e6' }
];

/* ---------------- Icons ---------------- */

function EyeIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="lsEyeBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff4d6" />
          <stop offset="100%" stopColor="#f7d998" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill="url(#lsEyeBg)" />
      <path
        d="M5 16c3.8-5.8 7.8-8.2 11-8.2S23.2 10.2 27 16c-3.8 5.8-7.8 8.2-11 8.2S8.8 21.8 5 16Z"
        fill="#ffffff"
        stroke="#000042"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="4.2" fill="#000042" />
      <circle cx="17.4" cy="14.6" r="1.1" fill="#ffffff" />
    </svg>
  );
}

function BlueLightIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <defs>
        <radialGradient id="lsBlue" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#dbe8ff" />
          <stop offset="55%" stopColor="#6f90ff" />
          <stop offset="100%" stopColor="#2033b3" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill="#eef2ff" />
      <ellipse cx="16" cy="16" rx="10" ry="7" fill="url(#lsBlue)" />
      <path
        d="M8 13.5c2.2-2.4 5.2-3.6 8-3.6"
        fill="none"
        stroke="rgba(255,255,255,0.8)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProgressiveIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="lsProg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6d7a8" />
          <stop offset="45%" stopColor="#c48a56" />
          <stop offset="100%" stopColor="#2b1b10" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill="#f5ecd8" />
      <ellipse cx="16" cy="16" rx="10" ry="7" fill="url(#lsProg)" />
      <path
        d="M6 12h20M6 16h20M6 20h20"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function AntiGlareIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#fff2cf" />
      <ellipse cx="16" cy="16" rx="10" ry="6.5" fill="#ffffff" stroke="#000042" strokeWidth="1.4" />
      <path
        d="M9 13.5q7-3 14 0"
        fill="none"
        stroke="#f5b84b"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M10 18.5q6 2 12 0"
        fill="none"
        stroke="#f5b84b"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#eaeefc" />
      <path
        d="M16 7 24 10v6c0 5-3.6 8.2-8 9-4.4-.8-8-4-8-9v-6Z"
        fill="#ffffff"
        stroke="#000042"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="m12.4 16.4 2.6 2.4 4.6-5.2"
        fill="none"
        stroke="#000042"
        strokeWidth="1.8"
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

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M7 7l10 10M17 7L7 17"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlusTinyIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M8 3.5v9M3.5 8h9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BagPlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M6 8h12l-1 12H7L6 8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 8V6a3 3 0 0 1 6 0v2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="17.8" cy="6.2" r="3.2" fill="var(--brand-accent, #ffc24a)" />
      <path
        d="M17.8 4.4v3.6M16 6.2h3.6"
        stroke="#000042"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------------- Step indicator ---------------- */

const TOTAL_STEPS = 4;
const ACTIVE_STEP = 3;

function StepIndicator() {
  const steps = Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1);
  return (
    <div className="ls-steps" aria-label={`Step ${ACTIVE_STEP} of ${TOTAL_STEPS}`}>
      {steps.map((n) => {
        const isDone = n < ACTIVE_STEP;
        const isActive = n === ACTIVE_STEP;
        const cls =
          'ls-step' +
          (isDone ? ' ls-step--done' : '') +
          (isActive ? ' ls-step--active' : '');
        return (
          <span key={n} className={cls}>
            {isDone ? <CheckIcon /> : <span>{n}</span>}
          </span>
        );
      })}
    </div>
  );
}

/* ---------------- Option cards ---------------- */

interface VisionOptionProps {
  icon: ReactElement;
  title: string;
  badge: { label: string; tone: 'neutral' | 'green' | 'amber' };
  description: string;
  priceLabel?: string;
  subPriceLabel?: string;
  included?: boolean;
  selected: boolean;
  comingSoon?: boolean;
  onSelect: () => void;
}

function VisionOptionCard({
  icon,
  title,
  badge,
  description,
  priceLabel,
  subPriceLabel,
  included,
  selected,
  comingSoon,
  onSelect,
}: VisionOptionProps) {
  const cls =
    'ls-vision' +
    (selected ? ' is-selected' : '') +
    (comingSoon ? ' is-disabled' : '');
  return (
    <button
      type="button"
      className={cls}
      onClick={() => {
        if (!comingSoon) onSelect();
      }}
      aria-pressed={selected}
      aria-disabled={comingSoon}
    >
      <span className="ls-vision__icon">{icon}</span>
      <span className="ls-vision__body">
        <span className="ls-vision__titlerow">
          <span className="ls-vision__title">{title}</span>
          <span className={`ls-badge ls-badge--${badge.tone}`}>{badge.label}</span>
        </span>
        <span className="ls-vision__desc">{description}</span>
      </span>
      <span className="ls-vision__tail">
        {comingSoon ? (
          <span className="ls-soon">Coming Soon</span>
        ) : included ? (
          <>
            <span className="ls-vision__pricecol">
              <span className="ls-vision__price ls-vision__price--inc">Included</span>
              {subPriceLabel ? (
                <span className="ls-vision__sub">{subPriceLabel}</span>
              ) : null}
            </span>
            <span className={`ls-check${selected ? ' is-on' : ''}`}>
              <CheckIcon />
            </span>
          </>
        ) : (
          <span className="ls-vision__price">{priceLabel}</span>
        )}
      </span>
    </button>
  );
}

/* ---------------- Add-on toggle cards ---------------- */

interface AddonCardProps {
  icon: ReactElement;
  title: string;
  description: string;
  priceLabel: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

function AddonCard({
  icon,
  title,
  description,
  priceLabel,
  checked,
  onChange,
}: AddonCardProps) {
  return (
    <button
      type="button"
      className={`ls-addon${checked ? ' is-on' : ''}`}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span className="ls-addon__icon">{icon}</span>
      <span className="ls-addon__body">
        <span className="ls-addon__title">{title}</span>
        <span className="ls-addon__desc">{description}</span>
      </span>
      <span className="ls-addon__price">{priceLabel}</span>
      <span className="ls-switch" aria-hidden>
        <span className="ls-switch__knob" />
      </span>
    </button>
  );
}

/* ---------------- Page ---------------- */

export default function LensSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addItem = useCartStore((s) => s.addItem);
  const cartSubtotal = useCartStore((s) => s.getSubtotal());
  const cartDiscount = useCartStore((s) => s.getDiscount());
  const [product, setProduct] = useState<Product | null>(null);
  const [visionType, setVisionType] = useState<VisionType>('single');
  const [antiGlare, setAntiGlare] = useState(true);
  const [scratchResistant, setScratchResistant] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [completeLookOpen, setCompleteLookOpen] = useState(false);
  const [cleanerPending, setCleanerPending] = useState(false);
  const [bitzSelected, setBitzSelected] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    let cancelled = false;
    if (!id) return;
    (async () => {
      try {
        const p = await getProductById(decodeURIComponent(id));
        if (!cancelled) setProduct(p);
      } catch {
        if (!cancelled) setProduct(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const lens: LensSelectionT = useMemo(
    () => ({ visionType, antiGlare, scratchResistant }),
    [visionType, antiGlare, scratchResistant]
  );

  const addonsTotal = useMemo(() => {
    return (
      (antiGlare ? ADDON_PRICES.antiGlare : 0) +
      (scratchResistant ? ADDON_PRICES.scratchResistant : 0)
    );
  }, [antiGlare, scratchResistant]);

  const total = useMemo(() => {
    if (!product) return 0;
    return product.price + VISION_PRICES[visionType] + addonsTotal;
  }, [product, visionType, addonsTotal]);

  const pendingUpsellSubtotal = useMemo(() => {
    const bitzN = bitzSelected.size;
    return (cleanerPending ? OFFER_AQUALENS.price : 0) + bitzN * OFFER_BITZ.price;
  }, [cleanerPending, bitzSelected]);

  const modalCartTotal = useMemo(() => {
    const sub = cartSubtotal + pendingUpsellSubtotal;
    const taxable = Math.max(0, sub - cartDiscount);
    return sub - cartDiscount + Math.round(taxable * GST_RATE);
  }, [cartSubtotal, cartDiscount, pendingUpsellSubtotal]);

  const openCompleteLook = () => {
    if (!product) return;
    addItem(product, lens, 1);
    setCleanerPending(false);
    setBitzSelected(new Set());
    setCompleteLookOpen(true);
  };

  const goCart = () => {
    setCompleteLookOpen(false);
    navigate('/cart');
  };

  const skipUpsells = () => {
    goCart();
  };

  const addAllUpsells = () => {
    if (cleanerPending) {
      addItem(OFFER_AQUALENS, ACCESSORY_LENS, 1);
    }
    const n = bitzSelected.size;
    if (n > 0) {
      addItem(OFFER_BITZ, ACCESSORY_LENS, n);
    }
    goCart();
  };

  const toggleBitz = (bitzId: string) => {
    setBitzSelected((prev) => {
      const next = new Set(prev);
      if (next.has(bitzId)) next.delete(bitzId);
      else next.add(bitzId);
      return next;
    });
  };

  const visionLabel =
    visionType === 'single'
      ? 'Single Vision'
      : visionType === 'blue'
        ? 'Blue Light'
        : 'Progressive';

  const selectedAddonsLabel = [
    antiGlare ? 'Anti-glare' : null,
    scratchResistant ? 'Scratch-resistant' : null,
  ]
    .filter(Boolean)
    .join(', ');

  const frameLabel = product
    ? `${product.brand ?? ''}${
        product.name ? ` ${product.name}` : ''
      }`.trim() || 'Selected frame'
    : 'Selected frame';

  const justAddedSku = product?.id ?? '—';
  const justAddedLine2 = product
    ? [product.brand, product.color].filter(Boolean).join(' · ') || product.name
    : '';
  const frameLineUnit = product
    ? computeLineUnitTotal(product, lens)
    : 0;

  return (
    <IonPage className={`ls-ionpage${isScrolled ? ' is-scrolled' : ''}`}>
      <AppHeader
        title="Lens Selection"
        defaultHref={id ? `/product/${id}` : '/home'}
        endSlot={<StepIndicator />}
      />
      <IonContent
        fullscreen
        className="ls-page"
        scrollEvents
        onIonScroll={(e) => {
          const y = e.detail.scrollTop;
          if (y > 12 && !isScrolled) setIsScrolled(true);
          else if (y <= 12 && isScrolled) setIsScrolled(false);
        }}
      >
        <div className="ls-body">
          <section className="ls-intro">
            <p className="ls-intro__eyebrow">STEP 3 · LENS OPTIONS</p>
            <h1 className="ls-intro__title">Build your perfect lens</h1>
            <p className="ls-intro__sub">
              Pick a vision type, then tap any add-ons you want
            </p>
            <span className="ls-intro__underline" aria-hidden />
          </section>

          <section className="ls-section">
            <header className="ls-section__head">
              <h2 className="ls-section__title">Vision type</h2>
              <span className="ls-section__hint">Required · one of three</span>
            </header>

            <div className="ls-stack">
              <VisionOptionCard
                icon={<EyeIcon />}
                title="Single Vision"
                badge={{ label: 'Most common', tone: 'neutral' }}
                description="Clear distance or reading correction · included"
                included
                subPriceLabel="₹0 add-on"
                selected={visionType === 'single'}
                onSelect={() => setVisionType('single')}
              />
              <VisionOptionCard
                icon={<BlueLightIcon />}
                title="Blue Light"
                badge={{ label: 'Great for screens', tone: 'green' }}
                description="Reduces screen strain · 98% UV + blue cut"
                priceLabel={`+ ${formatCurrency(VISION_PRICES.blue)}`}
                selected={false}
                comingSoon
                onSelect={() => {}}
              />
              <VisionOptionCard
                icon={<ProgressiveIcon />}
                title="Progressive"
                badge={{ label: 'Premium lens', tone: 'amber' }}
                description="Distance, mid-range and near — one lens, three zones"
                priceLabel={`+ ${formatCurrency(VISION_PRICES.progressive)}`}
                selected={false}
                comingSoon
                onSelect={() => {}}
              />
            </div>
          </section>

          <section className="ls-section">
            <header className="ls-section__head">
              <h2 className="ls-section__title">Add-ons</h2>
              <span className="ls-section__hint">Optional · tap to enable</span>
            </header>

            <div className="ls-stack">
              <AddonCard
                icon={<AntiGlareIcon />}
                title="Anti-glare"
                description="Cuts reflections · sharper low-light view"
                priceLabel={`+ ${formatCurrency(ADDON_PRICES.antiGlare)}`}
                checked={antiGlare}
                onChange={setAntiGlare}
              />
              <AddonCard
                icon={<ShieldCheckIcon />}
                title="Scratch-resistant"
                description="Hard coat that keeps lenses looking new"
                priceLabel={`+ ${formatCurrency(ADDON_PRICES.scratchResistant)}`}
                checked={scratchResistant}
                onChange={setScratchResistant}
              />
            </div>
          </section>

          <section className="ls-summary">
            <div className="ls-summary__row">
              <span>Frame · {frameLabel}</span>
              <span>{product ? formatCurrency(product.price) : '—'}</span>
            </div>
            <div className="ls-summary__row">
              <span>Lens type · {visionLabel}</span>
              <span>{VISION_PRICES[visionType] === 0 ? 'Included' : formatCurrency(VISION_PRICES[visionType])}</span>
            </div>
            <div className="ls-summary__row">
              <span>
                Add-ons{selectedAddonsLabel ? ` · ${selectedAddonsLabel}` : ''}
              </span>
              <span>+ {formatCurrency(addonsTotal)}</span>
            </div>
            <div className="ls-summary__divider" aria-hidden />
            <div className="ls-summary__row ls-summary__row--total">
              <span>Total</span>
              <span className="ls-summary__totalgroup">
                <span className="ls-summary__tax">inclusive of taxes</span>
                <span className="ls-summary__totalval">{formatCurrency(total)}</span>
              </span>
            </div>
          </section>
        </div>
      </IonContent>

      <IonFooter className="ion-no-border ls-footer-wrap">
        <IonToolbar className="ls-footer">
          <div className="ls-footer__inner">
            <div className="ls-footer__price">
              <span className="ls-footer__label">TOTAL · 1 PAIR</span>
              <div className="ls-footer__priceRow">
                <span className="ls-footer__amount">
                  {formatCurrency(total)}
                </span>
                {product && product.mrp > total ? (
                  <span className="ls-footer__mrp">
                    {formatCurrency(product.mrp)}
                  </span>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              className="ls-footer__cta btn-press"
              disabled={!product}
              onClick={openCompleteLook}
            >
              <span className="ls-footer__cta-bag">
                <BagPlusIcon />
              </span>
              Save &amp; add to cart
              <span className="ls-footer__cta-chev">
                <ChevronRightIcon />
              </span>
            </button>
          </div>
        </IonToolbar>
      </IonFooter>

      {completeLookOpen && product ? (
        <div
          className="cyl-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cyl-title"
        >
          <div className="cyl-sheet">
            <div className="cyl-head">
              <span className="cyl-badge">
                <span className="cyl-badge__dot" aria-hidden />
                Almost there
              </span>
              <button
                type="button"
                className="cyl-close btn-press"
                aria-label="Close"
                onClick={skipUpsells}
              >
                <CloseIcon />
              </button>
              <h2 id="cyl-title" className="cyl-title">
                Complete your look
              </h2>
              <p className="cyl-sub">
                Add personal touches before we drop the frame in your cart
              </p>
              <span className="cyl-goldline" aria-hidden />
            </div>

            <div className="cyl-body">
              <div className="cyl-banner">
                <span className="cyl-banner__check" aria-hidden>
                  <CheckIcon />
                </span>
                <div className="cyl-banner__mid">
                  <p className="cyl-banner__eyebrow">
                    Just added · {justAddedSku}
                  </p>
                  <p className="cyl-banner__name">{justAddedLine2}</p>
                </div>
                <div className="cyl-banner__price">
                  <p className="cyl-banner__amt">{formatCurrency(frameLineUnit)}</p>
                  <p className="cyl-banner__note">In your cart</p>
                </div>
              </div>

              <p className="cyl-section-label">Keep it clean · Recommended</p>
              <div className="cyl-card">
                <img
                  className="cyl-card__img"
                  src={OFFER_AQUALENS.images[0]}
                  alt=""
                />
                <div className="cyl-card__main">
                  <p className="cyl-card__title">{OFFER_AQUALENS.name}</p>
                  <p className="cyl-card__meta">{OFFER_AQUALENS.description}</p>
                  <span className="cyl-stock">
                    <CheckIcon />
                    Store stocked
                  </span>
                  <p className="cyl-card__hint">Lasts ~6 months of daily use</p>
                </div>
                <div className="cyl-card__side">
                  <div className="cyl-card__prices">
                    <span className="cyl-card__sale">
                      {formatCurrency(OFFER_AQUALENS.price)}
                    </span>
                    <span className="cyl-card__mrp">
                      {formatCurrency(OFFER_AQUALENS.mrp)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={
                      'cyl-addbtn btn-press' + (cleanerPending ? ' is-on' : '')
                    }
                    onClick={() => setCleanerPending((v) => !v)}
                  >
                    {cleanerPending ? 'Added' : 'Add+'}
                  </button>
                </div>
              </div>

              <div className="cyl-bitz-head">
                <div>
                  <p className="cyl-section-label">
                    Lenskart Bitz · Stick to your frame
                  </p>
                  <p className="cyl-bitz-sub">
                    Tiny metal charms that clip on to the bridge or temples ·{' '}
                    {formatCurrency(OFFER_BITZ.price)} each
                  </p>
                </div>
                <span className="cyl-bitz-pill">
                  <span className="cyl-bitz-pill__dot" aria-hidden />
                  {bitzSelected.size} selected
                </span>
              </div>

              <div className="cyl-bitz-grid">
                {BITZ_GRID.map((b) => {
                  const on = bitzSelected.has(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={'cyl-bitz-card btn-press' + (on ? ' is-on' : '')}
                      style={{ background: b.cardBg }}
                      onClick={() => toggleBitz(b.id)}
                      aria-pressed={on}
                    >
                      <span className={'cyl-bitz-card__corner' + (on ? ' is-on' : '')}>
                        {on ? <CheckIcon /> : <PlusTinyIcon />}
                      </span>
                      <img
                        className="cyl-bitz-card__img"
                        src={OFFER_BITZ.images[0]}
                        alt=""
                      />
                      <span className="cyl-bitz-card__name">{b.name}</span>
                      <span className="cyl-bitz-card__detail">{b.detail}</span>
                    </button>
                  );
                })}
              </div>
              <p className="cyl-bitz-foot">
                <span className="cyl-bitz-foot__dot" aria-hidden />
                Bitz stick on magnetically · pop on and off anytime
              </p>
            </div>

            <div className="cyl-footer">
              <div className="cyl-footer__tot">
                <span className="cyl-footer__label">Cart total</span>
                <span className="cyl-footer__amt">
                  {formatCurrency(modalCartTotal)}
                </span>
                {pendingUpsellSubtotal > 0 ? (
                  <span className="cyl-footer__addon">
                    + {formatCurrency(pendingUpsellSubtotal)} add-ons
                  </span>
                ) : (
                  <span className="cyl-footer__addon cyl-footer__addon--muted">
                    No add-ons selected
                  </span>
                )}
              </div>
              <div className="cyl-footer__actions">
                <button
                  type="button"
                  className="cyl-btn cyl-btn--ghost btn-press"
                  onClick={skipUpsells}
                >
                  Skip
                </button>
                <button
                  type="button"
                  className="cyl-btn cyl-btn--primary btn-press"
                  onClick={addAllUpsells}
                >
                  Add all
                  <span className="cyl-btn__chev">
                    <ChevronRightIcon />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </IonPage>
  );
}
