import {
  IonContent,
  IonPage,
  IonSpinner,
  useIonToast,
} from '@ionic/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useTranslation } from '../i18n/useTranslation';
import {
  DEFAULT_INVENTORY_STORE_CODE,
  fetchStoreInventory,
  type StoreInventoryItem,
  type StoreInventoryPage,
} from '../services/storeInventoryService';
import { formatCurrency } from '../utils/formatCurrency';
import './StoreInventory.css';

/* ---------------- Constants ---------------- */

const STORE_CODE = DEFAULT_INVENTORY_STORE_CODE;
const STORE_LOCATION = 'HSR LAYOUT · BENGALURU';
const PER_PAGE = 10;

type SortKey = 'new' | 'price-asc' | 'price-desc';

/* ---------------- Icons ---------------- */

function ShareIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M10 3v11M6 7l4-4 4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 13v3.5A1.5 1.5 0 0 0 5.5 18h9a1.5 1.5 0 0 0 1.5-1.5V13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SortIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M3 6h14M5 10h10M8 14h4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M4 6l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M10 3L5 8l5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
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
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowCircleRightIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M6 10h8M11 6l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------------- Helpers ---------------- */

const PALETTES: Array<{ bg: string; tint: string }> = [
  { bg: 'linear-gradient(180deg, #f0eee8 0%, #e6e1d3 100%)', tint: '#e6e1d3' },
  { bg: 'linear-gradient(180deg, #fff0d8 0%, #f6d7a0 100%)', tint: '#f6d7a0' },
  { bg: 'linear-gradient(180deg, #fde7db 0%, #f3c6ae 100%)', tint: '#f3c6ae' },
  { bg: 'linear-gradient(180deg, #f9e1d7 0%, #ecbfa6 100%)', tint: '#ecbfa6' },
  { bg: 'linear-gradient(180deg, #dfeaf4 0%, #b9cfe2 100%)', tint: '#b9cfe2' },
  { bg: 'linear-gradient(180deg, #e3eee1 0%, #b9d1c0 100%)', tint: '#b9d1c0' },
  { bg: 'linear-gradient(180deg, #f9e0e2 0%, #efb9bd 100%)', tint: '#efb9bd' },
  { bg: 'linear-gradient(180deg, #f5e5e0 0%, #e0c9bd 100%)', tint: '#e0c9bd' },
  { bg: 'linear-gradient(180deg, #e9e1f3 0%, #c8bee1 100%)', tint: '#c8bee1' },
];

const SIZE_SHORT: Record<string, string> = {
  'Extra Wide': 'XL',
  'Large': 'L',
  'Medium': 'M',
  'Small': 'S',
  'Extra Small': 'XS',
  'Narrow': 'S',
  'Wide': 'L',
};

function shortSize(size: string): string {
  return SIZE_SHORT[size] ?? size?.slice(0, 2).toUpperCase() ?? '';
}

function niceProductName(item: StoreInventoryItem): string {
  if (item.collection) return item.collection;
  // Fallback: strip boilerplate words from `product_name`.
  const raw = item.productName || 'Eyeframe';
  return raw
    .replace(/eye(glasses|frames?)/gi, '')
    .replace(/\bfull rim\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 4)
    .join(' ');
}

interface Badge {
  label: string;
  tone: 'stock' | 'bestseller' | 'new' | 'premium' | 'light' | 'sport' | 'last';
}

function deriveBadge(item: StoreInventoryItem): Badge {
  if (item.quantity > 0 && item.quantity <= 2) {
    return { label: `Last ${item.quantity} left`, tone: 'last' };
  }
  if (item.rr7Days > 0.4) return { label: 'BESTSELLER', tone: 'bestseller' };
  if (item.stockInDate) {
    const t = Date.parse(item.stockInDate);
    if (!Number.isNaN(t)) {
      const ageDays = (Date.now() - t) / (1000 * 60 * 60 * 24);
      if (ageDays <= 240) return { label: 'NEW', tone: 'new' };
    }
  }
  if (item.price >= 5000) return { label: 'Premium', tone: 'premium' };
  if (/tr\s*90|ultem/i.test(item.frameMaterial))
    return { label: 'LIGHT', tone: 'light' };
  if (
    /sport/i.test(item.frameType) ||
    /wrap/i.test(item.frameShape) ||
    /flex/i.test(item.productName)
  )
    return { label: 'SPORT', tone: 'sport' };
  return { label: 'In stock', tone: 'stock' };
}

function pageSequence(current: number, last: number): Array<number | '…'> {
  if (last <= 7) {
    const out: Array<number | '…'> = [];
    for (let i = 1; i <= last; i++) out.push(i);
    return out;
  }
  const out: Array<number | '…'> = [1];
  if (current <= 4) {
    for (let i = 2; i <= 5; i++) out.push(i);
    out.push('…');
  } else if (current >= last - 3) {
    out.push('…');
    for (let i = last - 4; i <= last - 1; i++) out.push(i);
  } else {
    out.push('…');
    for (let i = current - 1; i <= current + 1; i++) out.push(i);
    out.push('…');
  }
  out.push(last);
  return out;
}

/* ---------------- Card ---------------- */

function ProductCard({
  item,
  onOpen,
}: {
  item: StoreInventoryItem;
  onOpen: () => void;
}) {
  const palette = PALETTES[item.productId % PALETTES.length];
  const badge = deriveBadge(item);
  const metaParts = [
    item.frameColor,
    item.frameShape,
    shortSize(item.frameSize),
  ].filter(Boolean);

  return (
    <button
      type="button"
      className="si-card btn-press"
      onClick={onOpen}
      aria-label={`View ${niceProductName(item)} by ${item.brand}`}
    >
      <div
        className="si-card__imgwrap"
        style={{ background: palette.bg }}
      >
        <span className={`si-badge si-badge--${badge.tone}`}>
          {badge.tone === 'stock' || badge.tone === 'last' ? (
            <span className="si-badge__dot" aria-hidden />
          ) : null}
          {badge.label}
        </span>
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt=""
            className="si-card__img"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
            }}
          />
        ) : null}
      </div>

      <div className="si-card__body">
        <span className="si-card__brand">{item.brand.toUpperCase()}</span>
        <span className="si-card__name">{niceProductName(item)}</span>
        {metaParts.length ? (
          <span className="si-card__meta">{metaParts.join(' · ')}</span>
        ) : null}

        <span className="si-card__chip">
          {[item.frameMaterial, item.gender].filter(Boolean).join(' · ') || '—'}
        </span>

        <div className="si-card__footer">
          <span className="si-card__price">{formatCurrency(item.price)}</span>
          <span className="si-card__arrow" aria-hidden>
            <ArrowCircleRightIcon />
          </span>
        </div>
      </div>
    </button>
  );
}

/* ---------------- Skeleton ---------------- */

function CardSkeleton() {
  return (
    <div className="si-card si-card--skeleton" aria-hidden>
      <div className="si-card__imgwrap si-skeleton" />
      <div className="si-card__body">
        <span className="si-skel-line si-skel-line--xs" />
        <span className="si-skel-line si-skel-line--md" />
        <span className="si-skel-line si-skel-line--sm" />
        <span className="si-skel-line si-skel-line--chip" />
        <div className="si-card__footer">
          <span className="si-skel-line si-skel-line--price" />
          <span className="si-skel-line si-skel-line--dot" />
        </div>
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function StoreInventory() {
  const navigate = useNavigate();
  const { t, locale } = useTranslation();
  const [present] = useIonToast();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<StoreInventoryPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('new');
  const [sortOpen, setSortOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const sortLabels = useMemo(
    () =>
      ({
        new: t('inventory.sortNew'),
        'price-asc': t('inventory.sortPriceLow'),
        'price-desc': t('inventory.sortPriceHigh'),
      }) satisfies Record<SortKey, string>,
    [t]
  );

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    fetchStoreInventory({
      storeCode: STORE_CODE,
      page,
      perPage: PER_PAGE,
      signal: controller.signal,
    })
      .then((p) => {
        setData(p);
      })
      .catch((e: unknown) => {
        if ((e as { name?: string })?.name === 'AbortError') return;
        setError('generic');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, t]);

  const sortedItems = useMemo(() => {
    if (!data?.items?.length) return [];
    const arr = [...data.items];
    if (sort === 'price-asc') arr.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') arr.sort((a, b) => b.price - a.price);
    else {
      arr.sort((a, b) => {
        const ta = a.stockInDate ? Date.parse(a.stockInDate) : 0;
        const tb = b.stockInDate ? Date.parse(b.stockInDate) : 0;
        return tb - ta;
      });
    }
    return arr;
  }, [data, sort]);

  const pageCount = data?.lastPage ?? 1;
  const rangeFrom = data?.from ?? 0;
  const rangeTo = data?.to ?? 0;
  const total = data?.total ?? 0;

  const goto = (p: number) => {
    if (loading) return;
    if (p < 1 || p > pageCount) return;
    setPage(p);
    // scroll top on page change
    requestAnimationFrame(() => {
      document
        .querySelector('.si-scroll')
        ?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  return (
    <IonPage className="si-ionpage">
      <AppHeader
        title={t('inventory.title')}
        defaultHref="/home"
        endSlot={
          <button
            type="button"
            className="si-share"
            aria-label={t('common.share')}
            onClick={() =>
              present({
                message: t('inventory.shareToast'),
                duration: 1800,
                position: 'bottom',
                color: 'dark',
              })
            }
          >
            <ShareIcon />
          </button>
        }
      />

      <IonContent fullscreen className="si-page si-scroll">
        <div className="si-body">
          <section className="si-intro">
            <p className="si-intro__eyebrow">
              {t('inventory.introEyebrow', { code: STORE_CODE, location: STORE_LOCATION })}
            </p>
            <h1 className="si-intro__title">{t('inventory.introTitle')}</h1>
            <p className="si-intro__sub">{t('inventory.introSub')}</p>
            <span className="si-intro__underline" aria-hidden />
          </section>

          <section className="si-controls">
            <span className="si-controls__count">
              {loading && !data ? (
                <>{t('inventory.loading')}</>
              ) : error ? (
                <>{t('inventory.error')}</>
              ) : (
                <>
                  {t('inventory.showing', {
                    from: rangeFrom,
                    to: rangeTo,
                    total: total.toLocaleString(locale === 'hi' ? 'hi-IN' : 'en-IN'),
                  })}
                </>
              )}
            </span>

            <div className="si-sortwrap">
              <button
                type="button"
                className="si-sort"
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                onClick={() => setSortOpen((v) => !v)}
              >
                <span className="si-sort__icon">
                  <SortIcon />
                </span>
                {t('inventory.sortBy')}&nbsp;<strong>{sortLabels[sort]}</strong>
                <span className="si-sort__chev">
                  <ChevronDownIcon />
                </span>
              </button>

              {sortOpen ? (
                <>
                  <button
                    type="button"
                    className="si-sort__overlay"
                    aria-label={t('inventory.closeSort')}
                    onClick={() => setSortOpen(false)}
                  />
                  <ul className="si-sort__menu" role="listbox">
                    {(Object.keys(sortLabels) as SortKey[]).map((k) => (
                      <li key={k}>
                        <button
                          type="button"
                          className={`si-sort__opt${
                            sort === k ? ' is-active' : ''
                          }`}
                          role="option"
                          aria-selected={sort === k}
                          onClick={() => {
                            setSort(k);
                            setSortOpen(false);
                          }}
                        >
                          {sortLabels[k]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </section>

          {error ? (
            <div className="si-error">
              <p>{t('inventory.error')}</p>
              <button
                type="button"
                className="si-error__retry"
                onClick={() => setPage((p) => p)}
              >
                {t('inventory.tryAgain')}
              </button>
            </div>
          ) : null}

          <section className="si-grid" aria-busy={loading}>
            {loading && !data
              ? Array.from({ length: PER_PAGE }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))
              : sortedItems.map((item) => (
                  <ProductCard
                    key={item.productId}
                    item={item}
                    onOpen={() =>
                      navigate(`/product/${encodeURIComponent(item.productId)}`)
                    }
                  />
                ))}
          </section>

          {loading && data ? (
            <div className="si-inline-loader" aria-live="polite">
              <IonSpinner name="dots" />
              <span>{t('inventory.loadingPage', { page })}</span>
            </div>
          ) : null}

          <nav
            className="si-pager"
            aria-label={t('inventory.paginationAria')}
            hidden={!data || pageCount <= 1}
          >
            <button
              type="button"
              className="si-pager__nav"
              onClick={() => goto(page - 1)}
              disabled={page <= 1 || loading}
            >
              <span className="si-pager__navIcon">
                <ChevronLeftIcon />
              </span>
              {t('inventory.prev')}
            </button>

            <ul className="si-pager__pages">
              {pageSequence(page, pageCount).map((p, i) =>
                p === '…' ? (
                  <li key={`e-${i}`} className="si-pager__ellipsis">
                    …
                  </li>
                ) : (
                  <li key={p}>
                    <button
                      type="button"
                      className={`si-pager__page${
                        p === page ? ' is-active' : ''
                      }`}
                      aria-current={p === page ? 'page' : undefined}
                      onClick={() => goto(p)}
                      disabled={loading}
                    >
                      {p}
                    </button>
                  </li>
                )
              )}
            </ul>

            <button
              type="button"
              className="si-pager__nav si-pager__nav--primary"
              onClick={() => goto(page + 1)}
              disabled={page >= pageCount || loading}
            >
              {t('inventory.next')}
              <span className="si-pager__navIcon">
                <ChevronRightIcon />
              </span>
            </button>
          </nav>
        </div>
      </IonContent>
    </IonPage>
  );
}
