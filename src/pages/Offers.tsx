import { IonContent, IonPage, useIonAlert } from '@ionic/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { VoiceGuideToggle } from '../components/VoiceGuideToggle';
import { useTranslation } from '../i18n/useTranslation';
import { getOffers } from '../services/productService';
import { useCartStore } from '../store/useCartStore';
import { useStoreSessionStore } from '../store/useStoreSessionStore';
import type { Offer } from '../types';
import lkIconUrl from '../../lkIcon.svg?url';
import 'swiper/css';
import 'swiper/css/pagination';
import './Offers.css';

function PedestalScene() {
  return (
    <svg
      className="offers-scene__svg"
      viewBox="0 0 820 900"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      <defs>
        <linearGradient id="pedTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dcd6c9" />
        </linearGradient>
        <linearGradient id="pedSide" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c4bdac" />
          <stop offset="100%" stopColor="#a69f8d" />
        </linearGradient>
        <linearGradient id="pedFront" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ece5d6" />
          <stop offset="100%" stopColor="#b8b09e" />
        </linearGradient>

        <linearGradient id="amberFrame" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e8a873" />
          <stop offset="50%" stopColor="#c47f42" />
          <stop offset="100%" stopColor="#8e5a2b" />
        </linearGradient>
        <radialGradient id="amberLens" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f4c896" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#b07840" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#6a4220" stopOpacity="0.8" />
        </radialGradient>

        <linearGradient id="greenFrame" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3d5a48" />
          <stop offset="50%" stopColor="#22382c" />
          <stop offset="100%" stopColor="#0f1d16" />
        </linearGradient>
        <radialGradient id="greenLens" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#7fb399" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#2d5a44" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#0e2a1d" stopOpacity="0.85" />
        </radialGradient>

        <linearGradient id="lensGloss" x1="0%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <filter id="frameShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="8" />
          <feOffset dx="4" dy="12" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.35" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="14" />
          <feOffset dx="0" dy="8" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.25" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="10" />
          <feOffset dx="0" dy="6" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.18" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse cx="410" cy="60" rx="420" ry="160" fill="#ffffff" opacity="0.35" />

      <g filter="url(#softShadow)">
        <ellipse cx="500" cy="420" rx="200" ry="22" fill="#000000" opacity="0.18" />
        <path d="M 340 200 L 660 200 L 660 410 L 340 410 Z" fill="url(#pedFront)" />
        <path d="M 660 200 L 720 170 L 720 380 L 660 410 Z" fill="url(#pedSide)" />
        <path d="M 340 200 L 400 170 L 720 170 L 660 200 Z" fill="url(#pedTop)" />
        <path
          d="M 340 200 L 400 170 L 720 170"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          opacity="0.9"
        />
      </g>

      <g filter="url(#softShadow)">
        <ellipse cx="290" cy="680" rx="220" ry="22" fill="#000000" opacity="0.2" />
        <path d="M 100 500 L 480 500 L 480 660 L 100 660 Z" fill="url(#pedFront)" />
        <path d="M 480 500 L 540 470 L 540 630 L 480 660 Z" fill="url(#pedSide)" />
        <path d="M 100 500 L 160 470 L 540 470 L 480 500 Z" fill="url(#pedTop)" />
        <path
          d="M 100 500 L 160 470 L 540 470"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          opacity="0.9"
        />
      </g>

      <g transform="translate(530, 150) rotate(6)" filter="url(#frameShadow)">
        <path
          d="M -152 -5 L -212 -22 Q -218 -22 -218 -15 L -216 -9 Q -212 -5 -206 -5 L -150 8 Z"
          fill="url(#greenFrame)"
        />
        <path
          d="M -130 -5 Q -128 -50 -85 -58 Q -45 -58 -25 -38 Q -15 -10 -30 25 Q -55 55 -95 52 Q -130 42 -135 15 Z"
          fill="url(#greenFrame)"
        />
        <path
          d="M -126 -3 Q -124 -45 -85 -52 Q -48 -52 -30 -34 Q -21 -10 -34 22 Q -56 50 -92 47 Q -124 38 -128 14 Z"
          fill="url(#greenLens)"
        />
        <path
          d="M -115 -35 Q -100 -48 -78 -46 Q -90 -38 -98 -20 Q -108 -30 -115 -35 Z"
          fill="url(#lensGloss)"
        />
        <path d="M -22 -12 Q 0 -20 22 -12 L 22 0 Q 0 -8 -22 0 Z" fill="url(#greenFrame)" />
        <path
          d="M 130 -5 Q 128 -50 85 -58 Q 45 -58 25 -38 Q 15 -10 30 25 Q 55 55 95 52 Q 130 42 135 15 Z"
          fill="url(#greenFrame)"
        />
        <path
          d="M 126 -3 Q 124 -45 85 -52 Q 48 -52 30 -34 Q 21 -10 34 22 Q 56 50 92 47 Q 124 38 128 14 Z"
          fill="url(#greenLens)"
        />
        <path
          d="M 40 -35 Q 55 -48 78 -46 Q 65 -38 58 -20 Q 48 -30 40 -35 Z"
          fill="url(#lensGloss)"
        />
        <path
          d="M 135 8 Q 145 6 148 12 L 150 18 Q 148 22 142 20 L 132 17 Z"
          fill="url(#greenFrame)"
        />
        <rect x="-142" y="0" width="8" height="8" rx="1.5" fill="#c9a96a" />
        <rect x="134" y="10" width="8" height="8" rx="1.5" fill="#c9a96a" />
      </g>

      <g transform="translate(290, 450) rotate(-8)" filter="url(#frameShadow)">
        <path
          d="M -150 -15 L -210 -35 Q -218 -35 -218 -28 L -216 -22 Q -214 -18 -208 -18 L -152 -2 Z"
          fill="url(#amberFrame)"
        />
        <circle cx="-75" cy="0" r="62" fill="none" stroke="url(#amberFrame)" strokeWidth="14" />
        <circle cx="-75" cy="0" r="55" fill="url(#amberLens)" />
        <path
          d="M -110 -35 Q -95 -50 -70 -48 Q -85 -38 -95 -18 Q -105 -30 -110 -35 Z"
          fill="url(#lensGloss)"
        />
        <path d="M -15 -8 Q 0 -18 15 -8 L 15 5 Q 0 -4 -15 5 Z" fill="url(#amberFrame)" />
        <path d="M -13 -6 Q 0 -14 13 -6 L 13 2 Q 0 -4 -13 2 Z" fill="#8e5a2b" />
        <circle cx="75" cy="0" r="62" fill="none" stroke="url(#amberFrame)" strokeWidth="14" />
        <circle cx="75" cy="0" r="55" fill="url(#amberLens)" />
        <path
          d="M 40 -35 Q 55 -50 80 -48 Q 65 -38 55 -18 Q 45 -30 40 -35 Z"
          fill="url(#lensGloss)"
        />
        <path
          d="M 135 0 Q 148 -2 150 5 L 152 12 Q 150 16 142 14 L 132 10 Z"
          fill="url(#amberFrame)"
        />
        <rect x="-142" y="-4" width="8" height="8" rx="1.5" fill="#6a4220" />
        <rect x="134" y="-4" width="8" height="8" rx="1.5" fill="#6a4220" />
      </g>

      <g filter="url(#cardShadow)">
        <rect x="560" y="280" width="230" height="60" rx="12" fill="#ffffff" opacity="0.96" />
        <circle cx="590" cy="310" r="16" fill="#22382c" />
        <text
          x="615"
          y="304"
          fontFamily="Inter, Helvetica, Arial, sans-serif"
          fontWeight="700"
          fontSize="15"
          fill="#000042"
        >
          Vincent Hex
        </text>
        <text
          x="615"
          y="324"
          fontFamily="Inter, Helvetica, Arial, sans-serif"
          fontSize="12"
          fill="#6b6b6b"
        >
          Forest · UV 400
        </text>
      </g>

      <g filter="url(#cardShadow)">
        <rect x="30" y="560" width="230" height="60" rx="12" fill="#ffffff" opacity="0.96" />
        <circle cx="60" cy="590" r="16" fill="#e8a873" />
        <text
          x="85"
          y="584"
          fontFamily="Inter, Helvetica, Arial, sans-serif"
          fontWeight="700"
          fontSize="15"
          fill="#000042"
        >
          Hustlr Round
        </text>
        <text
          x="85"
          y="604"
          fontFamily="Inter, Helvetica, Arial, sans-serif"
          fontSize="12"
          fill="#6b6b6b"
        >
          Amber · Polarized
        </text>
      </g>
    </svg>
  );
}

export default function Offers() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const logout = useStoreSessionStore((s) => s.logout);
  const storeName = useStoreSessionStore((s) => s.storeName);
  const clearCart = useCartStore((s) => s.clearCart);
  const [presentAlert] = useIonAlert();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const data = await getOffers();
      if (!cancelled) setOffers(data);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const goHome = () => navigate('/home');

  const handleFrameKey: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      goHome();
    }
  };

  const handleLogout: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    presentAlert({
      header: t('offers.endSessionHeader'),
      message: storeName
        ? t('offers.endSessionMsgWithStore', { store: storeName })
        : t('offers.endSessionMsg'),
      buttons: [
        { text: t('common.cancel'), role: 'cancel' },
        {
          text: t('offers.signOut'),
          role: 'destructive',
          handler: () => {
            clearCart();
            logout();
            navigate('/login', { replace: true });
          },
        },
      ],
    });
  };

  const handleLogoutKey: React.KeyboardEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
  };

  return (
    <IonPage>
      <IonContent fullscreen className="offers-page">
        <div
          className="offers-page__frame"
          role="button"
          tabIndex={0}
          aria-label={t('offers.touchAria')}
          onClick={goHome}
          onKeyDown={handleFrameKey}
        >
          <header className="offers-page__top">
            <div className="offers-page__logo" aria-label="Lenskart">
              <img
                src={lkIconUrl}
                alt=""
                className="offers-page__logo-mark"
                width={64}
                height={64}
                decoding="async"
              />
              <span className="offers-page__wordmark">lenskart</span>
            </div>

            <div
              className="offers-page__actions"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              role="presentation"
            >
              <VoiceGuideToggle variant="compact" stopPropagation />
              <button
                type="button"
                className="offers-page__pill offers-page__pill--btn"
                onClick={handleLogout}
                onKeyDown={handleLogoutKey}
                aria-label={t('offers.logoutAria')}
              >
                <span className="offers-page__pill-icon" aria-hidden>
                  <svg viewBox="0 0 24 24">
                    <path
                      d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M10 17l-5-5 5-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M5 12h11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span>{t('offers.logout')}</span>
              </button>
            </div>
          </header>

          <section className="offers-page__headline" aria-live="polite">
            {offers ? (
              <Swiper
                modules={[Autoplay, Pagination]}
                slidesPerView={1}
                spaceBetween={0}
                autoplay={{ delay: 4000, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                loop
                className="offers-headline-swiper"
              >
                {offers.map((o) => (
                  <SwiperSlide key={o.id}>
                    <div className="offers-headline">
                      <div className="offers-headline__eyebrow">{t('offers.newArrivals')}</div>
                      <h1 className="offers-headline__title">{o.title}</h1>
                      <p className="offers-headline__sub">{o.subtitle}</p>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="offers-headline offers-headline--placeholder">
                <div className="offers-headline__eyebrow">{t('offers.newArrivals')}</div>
              </div>
            )}
          </section>

          <div className="offers-scene">
            <PedestalScene />
          </div>

          <div className="offers-tap" aria-hidden>
            <div className="offers-tap__ring">
              <span className="offers-tap__pulse offers-tap__pulse--1" />
              <span className="offers-tap__pulse offers-tap__pulse--2" />
              <span className="offers-tap__pulse offers-tap__pulse--3" />
              <div className="offers-tap__core">
                <svg viewBox="-24 -24 48 48">
                  <path
                    d="M -2 -10 L -2 4 L -8 4 Q -10 4 -10 6 L -10 14 Q -10 16 -8 16 L 10 16 Q 12 16 12 14 L 12 2 Q 12 0 10 0 L 4 0 L 4 -10 Q 4 -12 2 -12 L 0 -12 Q -2 -12 -2 -10 Z"
                    fill="none"
                    stroke="#FFC200"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <path
                    d="M -14 -16 Q -18 -12 -18 -6"
                    fill="none"
                    stroke="#FFC200"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <path
                    d="M 14 -16 Q 18 -12 18 -6"
                    fill="none"
                    stroke="#FFC200"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                </svg>
              </div>
            </div>

            <div className="offers-tap__text">
              <p className="offers-tap__title">{t('offers.touchTitle')}</p>
              <p className="offers-tap__sub">
                {t('offers.tapContinue')}
                <svg className="offers-tap__arrow" viewBox="0 0 16 16" aria-hidden>
                  <path
                    d="M 4 6 L 8 10 L 12 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </p>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}
