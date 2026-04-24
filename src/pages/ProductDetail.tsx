import {
  IonContent,
  IonFooter,
  IonPage,
  IonSkeletonText,
  IonToolbar,
} from '@ionic/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useTranslation } from '../i18n/useTranslation';
import {
  extractLenskartPid,
  fetchLenskartProductRaw,
  getProductById,
  type LenskartPriceEntry,
  type LenskartProductRaw,
  type LenskartSpecItem,
  type LenskartSpecSection,
} from '../services/productService';
import type { Product } from '../types';
import { formatMoney } from '../utils/formatCurrency';
import './ProductDetail.css';

type PdView =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'rich'; raw: LenskartProductRaw }
  | { kind: 'basic'; product: Product };

const isNonEmpty = (v?: string | null): v is string =>
  !!v && v.trim().length > 0;

function pickPrice(
  prices: LenskartPriceEntry[] | undefined,
  names: string[]
): LenskartPriceEntry | null {
  if (!prices) return null;
  for (const n of names) {
    const lc = n.toLowerCase();
    const hit = prices.find(
      (p) => typeof p.name === 'string' && p.name.toLowerCase() === lc
    );
    if (hit && Number.isFinite(Number(hit.price))) return hit;
  }
  return null;
}

/* ==================== Inline icons ==================== */

const IChevronRight = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path
      d="M 6 3 L 11 8 L 6 13"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IStar = () => (
  <svg viewBox="0 0 20 20" aria-hidden>
    <path
      d="M 10 2 L 12.6 7.3 L 18.4 8.1 L 14.2 12.2 L 15.3 18 L 10 15.2 L 4.7 18 L 5.8 12.2 L 1.6 8.1 L 7.4 7.3 Z"
      fill="currentColor"
    />
  </svg>
);

const ICheckCircle = () => (
  <svg viewBox="0 0 20 20" aria-hidden>
    <circle cx="10" cy="10" r="9" fill="currentColor" />
    <path
      d="M 5.5 10.3 L 8.5 13 L 14.5 7"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ICheckBold = () => (
  <svg viewBox="0 0 20 20" aria-hidden>
    <path
      d="M 4 10.5 L 8.5 15 L 16 6.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IPlus = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path
      d="M 8 3 V 13 M 3 8 H 13"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const IMeasure = () => (
  <svg viewBox="0 0 20 16" aria-hidden>
    <path
      d="M 3 3 V 13 M 17 3 V 13 M 3 8 H 17"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const IBookmark = () => (
  <svg viewBox="0 0 20 20" aria-hidden>
    <path
      d="M 6 3 H 14 V 17 L 10 14 L 6 17 Z"
      fill="currentColor"
    />
  </svg>
);

const ITruck = () => (
  <svg viewBox="0 0 32 24" aria-hidden>
    <rect
      x="2"
      y="5"
      width="15"
      height="11"
      rx="1.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M 17 9 H 24 L 28 13 V 16 H 17 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="9" cy="18" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="22" cy="18" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

const IShield = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path
      d="M 12 2 L 21 5 V 11 Q 21 18 12 22 Q 3 18 3 11 V 5 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M 8 12 L 11 15 L 16 9.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IExchange = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path
      d="M 4 9 H 18 L 15 6 M 20 15 H 6 L 9 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IGlobe = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <ellipse cx="12" cy="12" rx="4" ry="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="M 3 12 H 21" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

const ILenskartMark = () => (
  <svg viewBox="0 0 40 20" aria-hidden>
    <circle cx="12" cy="10" r="7" fill="none" stroke="#ffc24a" strokeWidth="2.2" />
    <circle cx="28" cy="10" r="7" fill="none" stroke="#ffc24a" strokeWidth="2.2" />
    <circle cx="20" cy="10" r="1.6" fill="#ffc24a" />
  </svg>
);

/* ==================== Subcomponents ==================== */

function StatPills({
  purchaseCount,
  qty,
  tagLabel,
}: {
  purchaseCount?: number;
  qty?: number;
  tagLabel?: string;
}) {
  return (
    <div className="pd-stats">
      {typeof purchaseCount === 'number' && purchaseCount > 0 ? (
        <span className="pd-stat pd-stat--white">
          <span className="pd-stat__icon pd-stat__icon--amber">
            <IStar />
          </span>
          {purchaseCount.toLocaleString()} purchases
        </span>
      ) : null}
      {typeof qty === 'number' && qty > 0 ? (
        <span className="pd-stat pd-stat--green">
          <span className="pd-stat__icon pd-stat__icon--check">
            <ICheckCircle />
          </span>
          In stock · {qty} left
        </span>
      ) : null}
      {tagLabel ? (
        <span className="pd-stat pd-stat--amber">
          <span className="pd-stat__icon pd-stat__icon--star-amber">
            <IStar />
          </span>
          {tagLabel}
        </span>
      ) : null}
    </div>
  );
}

/* ==================== Swipe hook for hero carousel ==================== */

function useHeroSwipe(opts: {
  enabled: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);
  const lockedAxis = useRef<'x' | 'y' | null>(null);
  const SWIPE_THRESHOLD = 40;

  const reset = () => {
    startX.current = null;
    startY.current = null;
    lockedAxis.current = null;
  };

  return {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!opts.enabled) return;
      startX.current = e.clientX;
      startY.current = e.clientY;
      lockedAxis.current = null;
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!opts.enabled || startX.current === null || startY.current === null)
        return;
      if (lockedAxis.current) return;
      const dx = Math.abs(e.clientX - startX.current);
      const dy = Math.abs(e.clientY - startY.current);
      if (dx > 8 || dy > 8) {
        lockedAxis.current = dx > dy ? 'x' : 'y';
      }
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!opts.enabled || startX.current === null || startY.current === null) {
        reset();
        return;
      }
      const dx = e.clientX - startX.current;
      const dy = e.clientY - startY.current;
      reset();
      if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) opts.onNext();
      else opts.onPrev();
    },
    onPointerCancel: reset,
    onPointerLeave: reset,
  };
}

/** Centers the active thumb inside the horizontal strip only — never scrolls the page. */
function scrollThumbsStripToActive(
  strip: HTMLDivElement,
  activeIdx: number,
  behavior: ScrollBehavior = 'smooth'
) {
  const thumb = strip.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`);
  if (!thumb) return;
  const sr = strip.getBoundingClientRect();
  const tr = thumb.getBoundingClientRect();
  const delta = tr.left + tr.width / 2 - (sr.left + sr.width / 2);
  if (Math.abs(delta) < 2) return;
  strip.scrollBy({ left: delta, behavior });
}

function useHeroCardInView(heroKey: string | number | undefined) {
  const heroCardRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = heroCardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setInView(Boolean(e?.isIntersecting)),
      { threshold: 0.08, rootMargin: '0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [heroKey]);
  return { heroCardRef, inView };
}

/* ==================== Rich (Lenskart) view ==================== */

function RichView({ raw }: { raw: LenskartProductRaw }) {
  const navigate = useNavigate();

  const mainImages = useMemo(() => {
    const a = Array.isArray(raw.imageUrls) ? raw.imageUrls : [];
    const b = Array.isArray(raw.imageUrlsDetail)
      ? raw.imageUrlsDetail.map((i) => i.url).filter(Boolean)
      : [];
    const all = Array.from(new Set([...a, ...b]));
    if (all.length) return all;
    if (isNonEmpty(raw.image)) return [raw.image];
    if (isNonEmpty(raw.thumbnailImage)) return [raw.thumbnailImage];
    return [];
  }, [raw]);

  const [activeImg, setActiveImg] = useState(0);
  const [manualTs, setManualTs] = useState(0);
  const thumbsRef = useRef<HTMLDivElement | null>(null);
  const { heroCardRef, inView: heroInView } = useHeroCardInView(raw.id);
  useEffect(() => {
    setActiveImg(0);
    setManualTs(0);
  }, [raw.id]);

  // Auto-advance only while hero carousel is visible (avoids stray scroll + wasted ticks)
  useEffect(() => {
    if (mainImages.length <= 1 || !heroInView) return;
    const t = setInterval(() => {
      setActiveImg((i) => (i + 1) % mainImages.length);
    }, 5000);
    return () => clearInterval(t);
  }, [mainImages.length, manualTs, heroInView]);

  // Keep active thumb centered in the strip (strip scroll only — never scrollIntoView on document)
  useEffect(() => {
    const el = thumbsRef.current;
    if (!el || !heroInView) return;
    scrollThumbsStripToActive(el, activeImg);
  }, [activeImg, heroInView]);

  const swipeHandlers = useHeroSwipe({
    enabled: mainImages.length > 1,
    onPrev: () => {
      setActiveImg((i) => (i - 1 + mainImages.length) % mainImages.length);
      setManualTs(Date.now());
    },
    onNext: () => {
      setActiveImg((i) => (i + 1) % mainImages.length);
      setManualTs(Date.now());
    },
  });

  const sales = pickPrice(raw.prices, ['Sales Price']);
  const lenskart = pickPrice(raw.prices, ['Lenskart Price', 'Final Price']);
  const market = pickPrice(raw.prices, ['Market Price', 'Mrp']);
  const primary = sales ?? lenskart ?? market;
  const currencyCode = primary?.currencyCode || market?.currencyCode || 'INR';
  const discountedVsMarket =
    market && primary && (market.price ?? 0) > (primary.price ?? 0);

  const colorOptions = (raw.colorOptions ?? []).filter((c) => c && c.id);
  const selectedColor = colorOptions.find((o) => String(o.id) === String(raw.id)) ?? null;
  const currentColorName =
    selectedColor?.colorName ||
    raw.colorName ||
    raw.frameColour ||
    raw.color ||
    '';

  const frameDetails = raw.frameDetails ?? [];
  const sizeDetail = frameDetails.find(
    (d) => (d.name_en ?? d.name ?? '').toLowerCase() === 'size'
  );
  const colorDetail = frameDetails.find(
    (d) => (d.name_en ?? d.name ?? '').toLowerCase() === 'color'
  );
  const measureDetail = frameDetails.find(
    (d) => (d.name_en ?? d.name ?? '').toLowerCase() === 'measure'
  );

  const specSections: LenskartSpecSection[] = raw.specifications ?? [];

  const rawRxList =
    raw.powerTypes?.[0]?.prescriptionType ??
    raw.prescriptionType ??
    [];

  // This kiosk only sells Zero Power. Any option that isn't zero-power
  // (Single Vision, Bifocal, Progressive, etc.) is shown as coming soon.
  const isZeroPowerRx = (title?: string) =>
    /zero\s*power|non[-\s]?prescription|plano|no\s*power/i.test(title ?? '');

  // Hide the "Without Power" / "Regular sunglasses" tile — that case is the
  // product itself (sunglasses without any lens power), so showing it as a
  // separate "Coming Soon" option is confusing.
  const rxList = [...rawRxList]
    .filter((r) => !/without\s*power|\bregular\b/i.test(r.title ?? ''))
    .sort((a, b) => {
      const az = isZeroPowerRx(a.title) ? 0 : 1;
      const bz = isZeroPowerRx(b.title) ? 0 : 1;
      return az - bz;
    });

  const dsTag = raw.dsTags?.[0];
  const dsTagBackground = dsTag?.gradient
    ? `linear-gradient(135deg, ${dsTag.gradient.startColor ?? '#f1b74e'}, ${
        dsTag.gradient.midColor ?? '#cc3d48'
      }, ${dsTag.gradient.endColor ?? '#7c23b4'})`
    : 'linear-gradient(135deg, #f1b74e, #cc3d48, #7c23b4)';
  const dsTagLabel = dsTag?.id ? `#${dsTag.id.replace(/^#/, '')}` : null;
  const prettyTagLabel = dsTag
    ? dsTag.id
        .replace(/^#/, '')
        .replace(/([A-Z])/g, ' $1')
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .trim() || null
    : null;

  const productName =
    raw.productTitle || raw.fullName || raw.title || `Product ${raw.id ?? ''}`;



  return (
    <div className="pd-scroll">
      {/* ---------------- Hero card ---------------- */}
      <section className="pd-hero">
        <div ref={heroCardRef} className="pd-hero__card">
          <div
            className={`pd-hero__imgwrap${
              mainImages.length > 1 ? ' pd-hero__imgwrap--swipable' : ''
            }`}
            {...swipeHandlers}
          >
            {raw.type ? <span className="pd-hero__type">{raw.type}</span> : null}
            {dsTagLabel ? (
              <span className="pd-hero__dstag" style={{ background: dsTagBackground }}>
                {dsTag?.imageUrl ? <img src={dsTag.imageUrl} alt="" /> : null}
                <span>{dsTagLabel}</span>
              </span>
            ) : null}
            {mainImages[activeImg] ? (
              <img
                key={mainImages[activeImg]}
                className="pd-hero__img"
                src={mainImages[activeImg]}
                alt={productName}
              />
            ) : (
              <div className="pd-hero__placeholder" />
            )}
          </div>

          {mainImages.length > 0 ? (
            <div
              ref={thumbsRef}
              className="pd-hero__thumbs"
              role="tablist"
              aria-label="Product images"
            >
              {mainImages.map((src, i) => {
                const isActive = i === activeImg;
                return (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    role="tab"
                    data-idx={i}
                    aria-selected={isActive}
                    className={`pd-thumb${isActive ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveImg(i);
                      setManualTs(Date.now());
                    }}
                  >
                    <img
                      className="pd-thumb__img"
                      src={src}
                      alt=""
                      loading="lazy"
                    />
                  </button>
                );
              })}
            </div>
          ) : null}

          {mainImages.length > 1 ? (
            <p className="pd-hero__counter">
              {Math.min(activeImg + 1, mainImages.length)} / {mainImages.length}
            </p>
          ) : null}
        </div>
      </section>

      {/* ---------------- Title + meta ---------------- */}
      <div className="pd-body">
        <section className="pd-title">
          {isNonEmpty(raw.brandName) ? (
            <p className="pd-title__brand">{raw.brandName}</p>
          ) : null}
          <h1 className="pd-title__name">{productName}</h1>
          <p className="pd-title__meta">
            {isNonEmpty(raw.modelName) ? (
              <>
                Model <b>{raw.modelName}</b>
              </>
            ) : null}
            {isNonEmpty(raw.colorCode) ? (
              <>
                <span className="pd-title__dot">·</span>
                {raw.colorCode}
              </>
            ) : null}
            {isNonEmpty(raw.sku) ? (
              <>
                <span className="pd-title__dot">·</span>
                SKU <span className="pd-title__sku">{raw.sku}</span>
              </>
            ) : null}
          </p>
        </section>

        <StatPills
          purchaseCount={raw.purchaseCount}
          qty={raw.qty}
          tagLabel={prettyTagLabel ?? undefined}
        />

        {/* ---------------- Price card ---------------- */}
        <section className="pd-price">
          <div className="pd-price__top">
            <span className="pd-price__amount">
              {formatMoney(primary?.price ?? 0, currencyCode)}
            </span>
            {discountedVsMarket || !market ? (
              <span className="pd-price__badge">BEST PRICE</span>
            ) : null}
          </div>
          <p className="pd-price__sub">
            Frame only · Select lens type at the next step
          </p>

          <ul className="pd-price__list">
            {market ? (
              <li>
                <span>Market price</span>
                <span className="pd-price__strike">
                  {formatMoney(market.price ?? 0, market.currencyCode ?? currencyCode)}
                </span>
              </li>
            ) : null}
            {lenskart ? (
              <li>
                <span>Lenskart price</span>
                <strong>
                  {formatMoney(
                    lenskart.price ?? 0,
                    lenskart.currencyCode ?? currencyCode
                  )}
                </strong>
              </li>
            ) : null}
            {sales ? (
              <li>
                <strong>Sales price</strong>
                <strong className="pd-price__sales">
                  {formatMoney(sales.price ?? 0, sales.currencyCode ?? currencyCode)}
                </strong>
              </li>
            ) : null}
          </ul>

          <div className="pd-price__meta">
            <span className="pd-meta-chip pd-meta-chip--green">Incl. of all taxes</span>
            <span className="pd-meta-chip pd-meta-chip--amber">
              Free standard delivery
            </span>
          </div>
        </section>

        {/* ---------------- Offer banner ---------------- */}
        {/* {offer &&
        (isNonEmpty(offer.headline1) || isNonEmpty(offer.headline2)) ? (
          <section
            className="pd-offer"
            style={offer.colorCode ? { background: offer.colorCode } : undefined}
          >
            <div className="pd-offer__icon">
              <IPairIcon />
            </div>
            <div className="pd-offer__copy">
              {isNonEmpty(offer.headline1) ? (
                <p
                  className="pd-offer__h1"
                  style={offer.headingColor ? { color: offer.headingColor } : undefined}
                >
                  {offer.headline1}
                </p>
              ) : null}
              {isNonEmpty(offer.headline2) ? (
                <p className="pd-offer__h2">{offer.headline2}</p>
              ) : null}
            </div>
            <button type="button" className="pd-offer__cta">
              ADD
            </button>
          </section>
        ) : null} */}

        {/* ---------------- Colour picker ---------------- */}
        {colorOptions.length > 0 ? (
          <section className="pd-section">
            <div className="pd-section__head">
              <h2 className="pd-section__title">Colour</h2>
              <span className="pd-section__sub">{currentColorName || ''}</span>
            </div>

            <div className="pd-colors">
              {colorOptions.map((opt) => {
                const isSel = String(opt.id) === String(raw.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`pd-color${isSel ? ' is-active' : ''}`}
                    onClick={() => {
                      if (!isSel)
                        navigate(`/product/${encodeURIComponent(opt.id)}`);
                    }}
                    aria-pressed={isSel}
                  >
                    {isSel ? (
                      <span className="pd-color__check" aria-hidden>
                        <ICheckBold />
                      </span>
                    ) : null}
                    <span
                      className="pd-color__swatch"
                      style={{ background: opt.color || '#c7b9a8' }}
                    >
                      {opt.frameColorImage ? (
                        <img src={opt.frameColorImage} alt="" />
                      ) : null}
                    </span>
                    <span className="pd-color__label">
                      {opt.colorName || 'Colour'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Currently viewing bar */}
            <div className="pd-current">
              <span
                className="pd-current__dot"
                style={{ background: selectedColor?.color || raw.color || '#a7896b' }}
              />
              <div className="pd-current__text">
                <p className="pd-current__title">
                  Currently viewing: {currentColorName || 'Selected'}
                </p>
                <p className="pd-current__sub">
                  {isNonEmpty(raw.modelName) ? `Model ${raw.modelName}` : ''}
                  {isNonEmpty(raw.colorCode) ? ` · ${raw.colorCode}` : ''}
                  {typeof raw.qty === 'number' && raw.qty > 0
                    ? ` · ${raw.qty} in stock`
                    : ''}
                </p>
              </div>
              <button type="button" className="pd-current__bookmark" aria-label="Save">
                <IBookmark />
              </button>
            </div>

            {/* Frequently paired */}
            <p className="pd-fp__eyebrow">FREQUENTLY PAIRED</p>
            <div className="pd-fp">
              <div className="pd-fp__card pd-fp__card--beige">
                <div className="pd-fp__art pd-fp__art--glasses">
                  <svg viewBox="0 0 80 40" aria-hidden>
                    <circle cx="20" cy="20" r="14" fill="none" stroke="#1d2250" strokeWidth="2" />
                    <circle cx="60" cy="20" r="14" fill="none" stroke="#1d2250" strokeWidth="2" />
                    <path d="M 34 20 H 46" stroke="#1d2250" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <p className="pd-fp__title">Premium Anti Glare</p>
                <p className="pd-fp__sub">Adds $68 · saves $32</p>
              </div>
              <div className="pd-fp__card pd-fp__card--blue">
                <div className="pd-fp__art pd-fp__art--case">
                  <svg viewBox="0 0 80 50" aria-hidden>
                    <rect x="18" y="8" width="44" height="34" rx="5" fill="none" stroke="#1d2250" strokeWidth="2" />
                    <rect x="26" y="16" width="10" height="8" rx="1" fill="#ffc24a" stroke="#1d2250" strokeWidth="1.2" />
                  </svg>
                </div>
                <p className="pd-fp__title">Hard case kit</p>
                <p className="pd-fp__sub">Free with this frame</p>
              </div>
            </div>
          </section>
        ) : null}

        {/* ---------------- Frame details ---------------- */}
        {sizeDetail || colorDetail || measureDetail ? (
          <section className="pd-section">
            <h2 className="pd-section__title pd-section__title--plain">Frame details</h2>
            <div className="pd-fd">
              {sizeDetail ? (
                <div className="pd-fd__row">
                  <span className="pd-fd__icon pd-fd__icon--blue">
                    <IPlus />
                  </span>
                  <span className="pd-fd__label">Size</span>
                  <span className="pd-fd__value">
                    {sizeDetail.value_en ?? sizeDetail.value}
                    {sizeDetail.tFrameSizeLabel ? (
                      <span className="pd-fd__chip">{sizeDetail.tFrameSizeLabel}</span>
                    ) : null}
                  </span>
                </div>
              ) : null}
              {colorDetail ? (
                <div className="pd-fd__row">
                  <span
                    className="pd-fd__icon pd-fd__icon--color"
                    style={{ background: raw.color || '#a7896b' }}
                  />
                  <span className="pd-fd__label">Color</span>
                  <span className="pd-fd__value">
                    {colorDetail.value_en ?? colorDetail.value}
                  </span>
                </div>
              ) : null}
              {measureDetail ? (
                <div className="pd-fd__row">
                  <span className="pd-fd__icon pd-fd__icon--green">
                    <IMeasure />
                  </span>
                  <span className="pd-fd__label">Measure</span>
                  <span className="pd-fd__value">
                    {measureDetail.value_en ?? measureDetail.value}
                  </span>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* ---------------- Specifications ---------------- */}
        {specSections.length ? (
          <section className="pd-section">
            <h2 className="pd-section__title pd-section__title--plain">
              Specifications
            </h2>
            {specSections.map((sec) => (
              <div key={sec.name} className="pd-spec">
                <p className="pd-spec__eyebrow">
                  {(sec.name ?? 'details').replace(/_/g, ' ')}
                </p>
                <div className="pd-spec__card">
                  {(sec.items ?? [])
                    .filter((it) => isNonEmpty(it.value_en ?? it.value))
                    .map((it) => (
                      <SpecRow
                        key={`${sec.name}-${it.name_en ?? it.name}`}
                        item={it}
                        colorHex={raw.color}
                      />
                    ))}
                </div>
              </div>
            ))}
          </section>
        ) : null}

        {/* ---------------- Prescription options ---------------- */}
        {rxList.length ? (
          <section className="pd-section">
            <div className="pd-rx-head">
              <h2 className="pd-section__title pd-section__title--plain">
                Lens options
              </h2>
              <p className="pd-section__sub">
                Only Zero Power is available at this kiosk — prescription
                options are coming soon.
              </p>
            </div>
            <div className="pd-rx">
              {rxList.map((rx) => {
                const isZP = isZeroPowerRx(rx.title);
                // Only Zero Power is available in this kiosk flow.
                const available = isZP && rx.isPackageAvailable !== false;
                const isActive = available;
                return (
                  <div
                    key={rx.id}
                    className={[
                      'pd-rx__item',
                      isActive ? 'is-active' : '',
                      !available ? 'is-off' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <span className="pd-rx__check" aria-hidden>
                      {available ? (
                        <ICheckCircle />
                      ) : (
                        <svg viewBox="0 0 20 20">
                          <circle
                            cx="10"
                            cy="10"
                            r="8.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                          />
                          <circle cx="10" cy="10" r="2" fill="currentColor" />
                        </svg>
                      )}
                    </span>
                    <div className="pd-rx__body">
                      <div className="pd-rx__top">
                        <span className="pd-rx__title">{rx.title}</span>
                        {available && rx.tags?.label ? (
                          <span
                            className="pd-rx__tag"
                            style={{
                              color: rx.tags.textColor ?? '#333368',
                              background: rx.tags.bgColor ?? '#f0f0f6',
                            }}
                          >
                            {rx.tags.label}
                          </span>
                        ) : null}
                        {available ? (
                          <span className="pd-rx__tag pd-rx__tag--default">
                            Default
                          </span>
                        ) : null}
                        {!available ? (
                          <span className="pd-rx__tag pd-rx__tag--soon">
                            COMING SOON
                          </span>
                        ) : null}
                      </div>
                      {isNonEmpty(rx.subTitle) ? (
                        <p className="pd-rx__desc">{rx.subTitle}</p>
                      ) : null}
                      {!available ? (
                        <p className="pd-rx__na">
                          Prescription lenses are not available yet — only Zero
                          Power is offered at this kiosk.
                        </p>
                      ) : null}
                    </div>
                    <RxPricing available={available} />
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* ---------------- Description ---------------- */}
        {isNonEmpty(raw.description) ? (
          <section className="pd-section">
            <h2 className="pd-section__title pd-section__title--plain">Description</h2>
            <div className="pd-desc">
              <h3 className="pd-desc__title">{raw.description}</h3>
              <p className="pd-desc__p">
                A lightweight {specLookup(specSections, 'Frame Material') || 'Ultem'}{' '}
                frame in a classic {specLookup(specSections, 'Frame Shape') || 'Wellington'} silhouette
                {isNonEmpty(currentColorName) ? ` — soft ${currentColorName.toLowerCase()} finish` : ''},
                unisex cut, built for everyday wear.
              </p>
            </div>
          </section>
        ) : null}

        {/* ---------------- Delivery card ---------------- */}
        <section className="pd-delivery">
          <span className="pd-delivery__icon">
            <ITruck />
          </span>
          <div className="pd-delivery__body">
            <p className="pd-delivery__title">Standard delivery · in 5–7 days</p>
            {isNonEmpty(raw.sellerLabel) ? (
              <p className="pd-delivery__seller">{raw.sellerLabel}</p>
            ) : null}
            {isNonEmpty(raw.url) ? (
              <p className="pd-delivery__url">{raw.url}</p>
            ) : null}
          </div>
          <button type="button" className="pd-delivery__arrow" aria-label="Delivery details">
            <IChevronRight />
          </button>
        </section>

        {/* ---------------- Trust chips ---------------- */}
        <div className="pd-trust">
          <div className="pd-trust__item">
            <span className="pd-trust__icon">
              <IShield />
            </span>
            <div>
              <p className="pd-trust__t">1-year warranty</p>
              <p className="pd-trust__s">Manufacturer-backed</p>
            </div>
          </div>
          <div className="pd-trust__item">
            <span className="pd-trust__icon">
              <IExchange />
            </span>
            <div>
              <p className="pd-trust__t">14-day returns</p>
              <p className="pd-trust__s">Hassle free exchange</p>
            </div>
          </div>
          <div className="pd-trust__item">
            <span className="pd-trust__icon">
              <IGlobe />
            </span>
            <div>
              <p className="pd-trust__t">Free shipping</p>
              <p className="pd-trust__s">On all frames</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

function RxPricing({ available }: { available: boolean }) {
  if (!available) return null;
  return (
    <div className="pd-rx__pricing">
      <span className="pd-rx__uv">UV 400</span>
      <span className="pd-rx__price-main pd-rx__price-main--inc">Included</span>
      <span className="pd-rx__price-note">from $0</span>
    </div>
  );
}

function specLookup(sections: LenskartSpecSection[], key: string): string {
  for (const s of sections) {
    const hit = (s.items ?? []).find(
      (it) => (it.name_en ?? it.name ?? '').toLowerCase() === key.toLowerCase()
    );
    if (hit) return (hit.value_en ?? hit.value) ?? '';
  }
  return '';
}

function SpecRow({ item, colorHex }: { item: LenskartSpecItem; colorHex?: string }) {
  const name = item.name_en ?? item.name ?? '';
  const value = item.value_en ?? item.value ?? '';
  const lower = name.toLowerCase();

  let valueNode: React.ReactNode = value;

  if (lower === 'frame material') {
    valueNode = <span className="pd-spec__pill pd-spec__pill--amber">{value}</span>;
  } else if (lower === 'condition') {
    valueNode = <span className="pd-spec__pill pd-spec__pill--green">{value}</span>;
  } else if (lower === 'frame colour') {
    valueNode = (
      <span className="pd-spec__value">
        <span
          className="pd-spec__dot"
          style={{ background: colorHex || '#a7896b' }}
        />
        {value}
      </span>
    );
  } else if (lower === 'height' && /^\d/.test(value)) {
    valueNode = <>{value} mm</>;
  } else if (lower === 'frame type' || lower === 'frame shape') {
    valueNode = <span className="pd-spec__value pd-spec__value--strong">{value}</span>;
  } else {
    valueNode = <span className="pd-spec__value pd-spec__value--strong">{value}</span>;
  }

  return (
    <div className="pd-spec__row">
      <span className="pd-spec__label">{name}</span>
      <span className="pd-spec__cell">
        {valueNode}
        {item.urlDetails?.label ? (
          <a
            href={item.urlDetails.url || '#'}
            target="_blank"
            rel="noreferrer"
            className="pd-spec__link"
            onClick={(e) => e.preventDefault()}
          >
            {item.urlDetails.label}
          </a>
        ) : null}
      </span>
    </div>
  );
}

/* ==================== Basic (mock) view ==================== */

function BasicView({ product }: { product: Product }) {
  const images = product.images ?? [];
  const [activeImg, setActiveImg] = useState(0);
  const [manualTs, setManualTs] = useState(0);
  const thumbsRef = useRef<HTMLDivElement | null>(null);
  const { heroCardRef, inView: heroInView } = useHeroCardInView(product.id);
  useEffect(() => {
    setActiveImg(0);
    setManualTs(0);
  }, [product.id]);
  useEffect(() => {
    if (images.length <= 1 || !heroInView) return;
    const t = setInterval(() => {
      setActiveImg((i) => (i + 1) % images.length);
    }, 5000);
    return () => clearInterval(t);
  }, [images.length, manualTs, heroInView]);
  useEffect(() => {
    const el = thumbsRef.current;
    if (!el || !heroInView) return;
    scrollThumbsStripToActive(el, activeImg);
  }, [activeImg, heroInView]);

  const swipeHandlers = useHeroSwipe({
    enabled: images.length > 1,
    onPrev: () => {
      setActiveImg((i) => (i - 1 + images.length) % images.length);
      setManualTs(Date.now());
    },
    onNext: () => {
      setActiveImg((i) => (i + 1) % images.length);
      setManualTs(Date.now());
    },
  });

  return (
    <div className="pd-scroll">
      <section className="pd-hero">
        <div ref={heroCardRef} className="pd-hero__card">
          <div
            className={`pd-hero__imgwrap${
              images.length > 1 ? ' pd-hero__imgwrap--swipable' : ''
            }`}
            {...swipeHandlers}
          >
            {images[activeImg] ? (
              <img
                className="pd-hero__img"
                src={images[activeImg]}
                alt={product.name}
              />
            ) : (
              <div className="pd-hero__placeholder" />
            )}
          </div>
          {images.length > 0 ? (
            <div ref={thumbsRef} className="pd-hero__thumbs">
              {images.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  data-idx={i}
                  className={`pd-thumb${i === activeImg ? ' is-active' : ''}`}
                  onClick={() => {
                    setActiveImg(i);
                    setManualTs(Date.now());
                  }}
                >
                  <img className="pd-thumb__img" src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          ) : null}
          {images.length > 1 ? (
            <p className="pd-hero__counter">
              {activeImg + 1} / {images.length}
            </p>
          ) : null}
        </div>
      </section>
      <div className="pd-body">
        <section className="pd-title">
          <p className="pd-title__brand">{product.brand}</p>
          <h1 className="pd-title__name">{product.name}</h1>
          <p className="pd-title__meta">
            SKU <span className="pd-title__sku">{product.id}</span>
          </p>
        </section>
        <section className="pd-price">
          <div className="pd-price__top">
            <span className="pd-price__amount">
              {formatMoney(product.price, 'INR')}
            </span>
            <span className="pd-price__badge">BEST PRICE</span>
          </div>
          <p className="pd-price__sub">
            Frame only · Select lens type at the next step
          </p>
          {product.mrp > product.price ? (
            <ul className="pd-price__list">
              <li>
                <span>Market price</span>
                <span className="pd-price__strike">
                  {formatMoney(product.mrp, 'INR')}
                </span>
              </li>
              <li>
                <strong>Sales price</strong>
                <strong className="pd-price__sales">
                  {formatMoney(product.price, 'INR')}
                </strong>
              </li>
            </ul>
          ) : null}
        </section>
      </div>
    </div>
  );
}

/* ==================== Page ==================== */

function getFooterData(
  view: PdView
): { price: number; currency: string; id: string } | null {
  if (view.kind === 'rich') {
    const raw = view.raw;
    const primary =
      pickPrice(raw.prices, ['Sales Price']) ??
      pickPrice(raw.prices, ['Lenskart Price', 'Final Price']) ??
      pickPrice(raw.prices, ['Market Price', 'Mrp']);
    return {
      price: primary?.price ?? 0,
      currency: primary?.currencyCode || 'INR',
      id: raw.id ? String(raw.id) : '',
    };
  }
  if (view.kind === 'basic') {
    return { price: view.product.price, currency: 'INR', id: view.product.id };
  }
  return null;
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [view, setView] = useState<PdView>({ kind: 'loading' });
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!id) return;
    const decoded = decodeURIComponent(id);
    setView({ kind: 'loading' });

    (async () => {
      const pid =
        extractLenskartPid(decoded) ?? (/^\d{3,}$/.test(decoded) ? decoded : null);

      if (pid) {
        try {
          const raw = await fetchLenskartProductRaw(pid);
          if (!cancelled) setView({ kind: 'rich', raw });
          return;
        } catch {
          /* fall through */
        }
      }
      try {
        const product = await getProductById(decoded);
        if (!cancelled) setView({ kind: 'basic', product });
      } catch {
        if (!cancelled) setView({ kind: 'error' });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <IonPage className={`pd-ionpage${isScrolled ? ' is-scrolled' : ''}`}>
      <AppHeader title={t('product.header')} defaultHref="/home" />
      <IonContent
        fullscreen
        className="pd-page"
        scrollEvents
        onIonScroll={(e) => {
          const y = e.detail.scrollTop;
          if (y > 12 && !isScrolled) setIsScrolled(true);
          else if (y <= 12 && isScrolled) setIsScrolled(false);
        }}
      >
        {view.kind === 'loading' ? (
          <div className="pd-body pd-skeleton">
            <IonSkeletonText
              animated
              style={{ width: '100%', height: '360px', borderRadius: '24px' }}
            />
            <IonSkeletonText animated style={{ width: '50%', height: '18px' }} />
            <IonSkeletonText animated style={{ width: '80%', height: '28px' }} />
            <IonSkeletonText animated style={{ width: '100%', height: '120px' }} />
          </div>
        ) : view.kind === 'error' ? (
          <div className="pd-body pd-empty">
            <h2>Product not found</h2>
            <p>We couldn&apos;t load product details for this code.</p>
          </div>
        ) : view.kind === 'rich' ? (
          <RichView raw={view.raw} />
        ) : (
          <BasicView product={view.product} />
        )}
      </IonContent>

      {(() => {
        const f = getFooterData(view);
        if (!f) return null;
        return (
          <IonFooter className="ion-no-border pd-footer-wrap">
            <IonToolbar className="pd-footer">
              <div className="pd-footer__inner">
                <div className="pd-footer__price">
                  <span className="pd-footer__label">FRAME PRICE</span>
                  <div className="pd-footer__priceRow">
                    <span className="pd-footer__amount">
                      {formatMoney(f.price, f.currency)}
                    </span>
                    <span className="pd-footer__excl">Excl. lens</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="pd-footer__cta btn-press"
                  onClick={() => {
                    if (f.id) navigate(`/lens/${encodeURIComponent(f.id)}`);
                  }}
                >
                  <span className="pd-footer__cta-mark">
                    <ILenskartMark />
                  </span>
                  Select Lens Type
                  <span className="pd-footer__cta-chev">
                    <IChevronRight />
                  </span>
                </button>
              </div>
            </IonToolbar>
          </IonFooter>
        );
      })()}
    </IonPage>
  );
}
