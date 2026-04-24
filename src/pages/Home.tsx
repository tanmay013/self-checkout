import { IonContent, IonPage } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../i18n/useTranslation';
import {
  DEFAULT_INVENTORY_STORE_CODE,
  fetchStoreInventory,
} from '../services/storeInventoryService';
import { useCartStore } from '../store/useCartStore';
import { useStoreSessionStore } from '../store/useStoreSessionStore';
import { formatCurrency } from '../utils/formatCurrency';
import { VoiceGuideToggle } from '../components/VoiceGuideToggle';
import lkIconUrl from '../../lkIcon.svg?url';
import shoppingIllustrationUrl from '../../shoppingIllustration.webp?url';
import './Home.css';

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M 10 3 L 5 8 L 10 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ScanArt() {
  return (
    <svg className="home-card__art-svg" viewBox="0 0 220 160" aria-hidden>
      <defs>
        <linearGradient id="scanPedTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dcd6c9" />
        </linearGradient>
        <linearGradient id="scanPedFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ece5d6" />
          <stop offset="100%" stopColor="#b8b09e" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="135" rx="80" ry="10" fill="#000" opacity="0.08" />
      <path d="M 50 100 L 170 100 L 160 130 L 60 130 Z" fill="url(#scanPedFront)" />
      <path d="M 50 100 L 60 92 L 180 92 L 170 100 Z" fill="url(#scanPedTop)" />
      <circle cx="95" cy="110" r="8" fill="#c47f42" />
      <circle cx="125" cy="110" r="8" fill="#c47f42" />
      <g stroke="#000042" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M 40 26 L 40 40 M 40 26 L 54 26" />
        <path d="M 180 26 L 180 40 M 180 26 L 166 26" />
        <path d="M 40 78 L 40 64 M 40 78 L 54 78" />
        <path d="M 180 78 L 180 64 M 180 78 L 166 78" />
      </g>
      <g fill="#000042">
        <rect x="62" y="36" width="3" height="32" />
        <rect x="69" y="36" width="2" height="32" />
        <rect x="75" y="36" width="4" height="32" />
        <rect x="83" y="36" width="2" height="32" />
        <rect x="89" y="36" width="3" height="32" />
        <rect x="96" y="36" width="2" height="32" />
        <rect x="102" y="36" width="4" height="32" />
        <rect x="110" y="36" width="2" height="32" />
        <rect x="116" y="36" width="3" height="32" />
        <rect x="123" y="36" width="4" height="32" />
        <rect x="131" y="36" width="2" height="32" />
        <rect x="137" y="36" width="3" height="32" />
        <rect x="144" y="36" width="2" height="32" />
        <rect x="150" y="36" width="4" height="32" />
        <rect x="158" y="36" width="2" height="32" />
      </g>
      <rect x="44" y="50" width="132" height="4" rx="2" fill="#c47f42" />
    </svg>
  );
}

function CartArt({ count }: { count: number }) {
  return (
    <svg className="home-card__art-svg" viewBox="0 0 220 160" aria-hidden>
      <defs>
        <linearGradient id="bagGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8a873" />
          <stop offset="100%" stopColor="#b07840" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="138" rx="70" ry="8" fill="#000" opacity="0.08" />
      <path
        d="M 90 44 Q 90 28 110 28 Q 130 28 130 44"
        fill="none"
        stroke="#3d2a1a"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 70 48 L 150 48 L 158 128 Q 158 134 150 134 L 70 134 Q 62 134 62 128 Z"
        fill="url(#bagGrad)"
      />
      {count > 0 && (
        <g>
          <circle cx="156" cy="46" r="15" fill="#000042" />
          <text
            x="156"
            y="51"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontWeight="800"
            fontSize="16"
            fill="#ffffff"
          >
            {count > 9 ? '9+' : count}
          </text>
        </g>
      )}
    </svg>
  );
}

function PowerLensArt() {
  return (
    <svg className="home-card__art-svg" viewBox="0 0 220 160" aria-hidden>
      <defs>
        <linearGradient id="lensPedTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dcd6c9" />
        </linearGradient>
        <linearGradient id="lensPedFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ece5d6" />
          <stop offset="100%" stopColor="#b8b09e" />
        </linearGradient>
        <linearGradient id="greenGlasses" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d5a48" />
          <stop offset="100%" stopColor="#0f1d16" />
        </linearGradient>
        <radialGradient id="greenLensFill" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#7fb399" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0e2a1d" />
        </radialGradient>
      </defs>
      <text
        x="30"
        y="38"
        fontFamily="Inter, sans-serif"
        fontSize="22"
        fontWeight="700"
        fill="#c47f42"
      >
        +
      </text>
      <ellipse cx="110" cy="138" rx="80" ry="9" fill="#000" opacity="0.08" />
      <path d="M 45 100 L 175 100 L 165 130 L 55 130 Z" fill="url(#lensPedFront)" />
      <path d="M 45 100 L 55 92 L 185 92 L 175 100 Z" fill="url(#lensPedTop)" />
      <g transform="translate(85, 84)">
        <path
          d="M -52 -4 L -70 -10 Q -74 -10 -74 -6 L -72 -2 L -52 4 Z"
          fill="url(#greenGlasses)"
        />
        <circle cx="-26" cy="0" r="22" fill="none" stroke="url(#greenGlasses)" strokeWidth="5" />
        <circle cx="-26" cy="0" r="18" fill="url(#greenLensFill)" />
        <path d="M -6 -2 Q 0 -6 6 -2 L 6 2 Q 0 -2 -6 2 Z" fill="url(#greenGlasses)" />
        <circle cx="26" cy="0" r="22" fill="none" stroke="url(#greenGlasses)" strokeWidth="5" />
        <circle cx="26" cy="0" r="18" fill="url(#greenLensFill)" />
      </g>
      <g transform="translate(144, 54)">
        <rect
          x="-6"
          y="-6"
          width="48"
          height="58"
          rx="4"
          fill="#ffffff"
          stroke="#d4cdbb"
          strokeWidth="1.5"
        />
        <text
          x="2"
          y="14"
          fontFamily="Inter, sans-serif"
          fontWeight="800"
          fontSize="14"
          fill="#000042"
        >
          Rx
        </text>
        <line x1="2" y1="24" x2="36" y2="24" stroke="#c4bdac" strokeWidth="1.5" />
        <line x1="2" y1="32" x2="30" y2="32" stroke="#c4bdac" strokeWidth="1.5" />
        <line x1="2" y1="40" x2="34" y2="40" stroke="#c4bdac" strokeWidth="1.5" />
        <line x1="28" y1="46" x2="38" y2="46" stroke="#c47f42" strokeWidth="2" />
      </g>
    </svg>
  );
}

function BrowseFramesArt() {
  return (
    <img
      src={shoppingIllustrationUrl}
      alt=""
      className="home-card__art-svg home-card__art-img"
      decoding="async"
      loading="eager"
      draggable={false}
    />
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { t, locale, setLocale } = useTranslation();
  const storeId = useStoreSessionStore((s) => s.storeId);
  const items = useCartStore((s) => s.items);
  const getTotal = useCartStore((s) => s.getTotal);
  const itemCount = items.reduce((n, i) => n + i.qty, 0);
  const cartTotal = getTotal();
  const [inventoryTotal, setInventoryTotal] = useState<number | null>(null);
  const [inventoryFailed, setInventoryFailed] = useState(false);

  useEffect(() => {
    const storeCode = (storeId?.trim() || DEFAULT_INVENTORY_STORE_CODE).trim();
    const ac = new AbortController();
    setInventoryTotal(null);
    setInventoryFailed(false);
    fetchStoreInventory({
      storeCode,
      page: 1,
      perPage: 1,
      signal: ac.signal,
    })
      .then((page) => {
        if (!ac.signal.aborted) setInventoryTotal(page.total);
      })
      .catch((e: unknown) => {
        if ((e as { name?: string })?.name === 'AbortError') return;
        if (!ac.signal.aborted) setInventoryFailed(true);
      });
    return () => ac.abort();
  }, [storeId]);

  const framesLabel = inventoryFailed
    ? '—'
    : inventoryTotal === null
      ? '…'
      : inventoryTotal.toLocaleString('en-IN');
  const framesDesc = inventoryFailed
    ? t('home.browseDescUnavailable')
    : inventoryTotal === null
      ? t('home.browseDescLoading')
      : t('home.browseDescLive', {
          count: inventoryTotal.toLocaleString(locale === 'hi' ? 'hi-IN' : 'en-IN'),
        });

  return (
    <IonPage>
      <IonContent fullscreen className="home-page">
        <div className="home-page__frame">
          <header className="home-page__top">
            <button
              type="button"
              className="home-page__back btn-press"
              onClick={() => navigate('/offers')}
              aria-label={t('home.backAria')}
            >
              <span className="home-page__back-icon" aria-hidden>
                <ChevronLeftIcon />
              </span>
              {t('common.back')}
            </button>
            <div className="home-page__pill" role="status">
              <span className="home-page__pill-dot" />
              <span>{t('home.pillStyles')}</span>
            </div>
          </header>

          <div className="home-page__logo-row" aria-hidden={false}>
            <span className="home-page__rule home-page__rule--left" aria-hidden>
              <span className="home-page__rule-dot" />
            </span>
            <div className="home-page__logo">
              <img
                src={lkIconUrl}
                alt=""
                className="home-logo__mark"
                width={80}
                height={80}
                decoding="async"
              />
              <span className="home-page__wordmark">lenskart</span>
            </div>
            <span className="home-page__rule home-page__rule--right" aria-hidden>
              <span className="home-page__rule-dot" />
            </span>
          </div>

          <p className="home-page__sub">
            {t('home.selectOption', { store: storeId ?? 'LK001' })}
          </p>

          <div className="home-page__grid">
            <button
              type="button"
              className="home-card home-card--light btn-press"
              onClick={() => navigate('/scan')}
            >
              <span className="home-card__tag home-card__tag--primary">
                <span className="home-card__tag-dot" />
                {t('home.primary')}
              </span>
              <div className="home-card__art">
                <ScanArt />
              </div>
              <div className="home-card__text">
                <h3 className="home-card__title">{t('home.scanTitle')}</h3>
                <p className="home-card__desc">{t('home.scanDesc')}</p>
              </div>
              <div className="home-card__footer">{t('home.tapToStart')}</div>
            </button>

            <button
              type="button"
              className="home-card home-card--light btn-press"
              onClick={() => navigate('/frames')}
            >
              <span className="home-card__tag home-card__tag--live">
                <span className="home-card__tag-livedot" />
                {t('home.liveInventory')}
              </span>
              <span className="home-card__count" aria-hidden>
                <span className="home-card__count-num">{framesLabel}</span>
                <span className="home-card__count-label">{t('home.framesCount')}</span>
              </span>
              <div className="home-card__art">
                <BrowseFramesArt />
              </div>
              <div className="home-card__text">
                <h3 className="home-card__title">{t('home.browseTitle')}</h3>
                <p className="home-card__desc">{framesDesc}</p>
              </div>
              <div className="home-card__methods home-card__methods--brands">
                <span className="home-card__method home-card__method--featured">
                  VC
                </span>
                <span className="home-card__method">JJ</span>
                <span className="home-card__method">RAY-BAN</span>
                <span className="home-card__method">{t('home.plusMore')}</span>
              </div>
            </button>

            <button
              type="button"
              className="home-card home-card--light btn-press"
              onClick={() => navigate('/cart')}
            >
              <span className="home-card__tag">{t('home.review')}</span>
              <div className="home-card__art">
                <CartArt count={itemCount} />
              </div>
              <div className="home-card__text">
                <h3 className="home-card__title">{t('home.cartTitle')}</h3>
                <p className="home-card__desc">{t('home.cartDesc')}</p>
              </div>
              <div className="home-card__footer">
                {itemCount > 0
                  ? itemCount === 1
                    ? t('home.itemsLine', {
                        amount: formatCurrency(cartTotal),
                        count: String(itemCount),
                      })
                    : t('home.itemsLine_plural', {
                        amount: formatCurrency(cartTotal),
                        count: String(itemCount),
                      })
                  : t('home.empty')}
              </div>
            </button>

            <button
              type="button"
              className="home-card home-card--light home-card--disabled"
              aria-disabled="true"
              disabled
            >
              <span className="home-card__badge">{t('home.comingSoon')}</span>
              <span className="home-card__tag home-card__tag--prescription">
                {t('home.prescription')}
                <span className="home-card__tag-plus">+</span>
              </span>
              <div className="home-card__art">
                <PowerLensArt />
              </div>
              <div className="home-card__text">
                <h3 className="home-card__title">{t('home.powerLensTitle')}</h3>
                <p className="home-card__desc">{t('home.powerLensDesc')}</p>
              </div>
              <div className="home-card__footer">{t('home.powerFooter')}</div>
            </button>
          </div>

          <footer className="home-page__help">
            <div className="home-page__help-text">
              <p className="home-page__help-title">
                <span className="home-page__help-dot" />
                {t('home.helpTitle')}
              </p>
              <p className="home-page__help-sub">{t('home.helpSub')}</p>
            </div>
            <div className="home-page__footer-actions">
              <div className="home-page__voice" role="group" aria-label={t('voice.group')}>
                <VoiceGuideToggle />
              </div>
              <div className="home-page__lang" role="group" aria-label={t('common.language')}>
                <button
                  type="button"
                  className={`home-page__lang-btn${locale === 'en' ? ' is-active' : ''}`}
                  onClick={() => setLocale('en')}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={`home-page__lang-btn${locale === 'hi' ? ' is-active' : ''}`}
                  onClick={() => setLocale('hi')}
                >
                  हिन्दी
                </button>
              </div>
            </div>
          </footer>
        </div>
      </IonContent>
    </IonPage>
  );
}
