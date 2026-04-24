import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { IonContent, IonPage, useIonToast, useIonViewWillLeave } from '@ionic/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WebBarcodeCamera } from '../components/WebBarcodeCamera';
import { useTranslation } from '../i18n/useTranslation';
import { getProductById } from '../services/productService';
import { scanWithNativePlugin, stopCameraScan } from '../services/barcodeScan';
import './Scan.css';

type ScannerStatus = 'idle' | 'searching' | 'unavailable' | 'error';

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

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M 4 4 L 12 12 M 12 4 L 4 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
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
}

function KeyboardIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <rect
        x="2"
        y="5"
        width="16"
        height="11"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <g fill="currentColor">
        <rect x="4.5" y="7.5" width="1.6" height="1.6" rx="0.4" />
        <rect x="7.2" y="7.5" width="1.6" height="1.6" rx="0.4" />
        <rect x="9.9" y="7.5" width="1.6" height="1.6" rx="0.4" />
        <rect x="12.6" y="7.5" width="1.6" height="1.6" rx="0.4" />
        <rect x="6" y="12.2" width="8" height="1.6" rx="0.4" />
      </g>
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M 3 14.5 L 3 17 L 5.5 17 L 14 8.5 L 11.5 6 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M 13 4.5 L 15.5 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GlassesTagArt() {
  return (
    <svg className="scan-vf__art" viewBox="0 0 440 260" aria-hidden>
      <defs>
        <radialGradient id="scanFlare" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#ffcc66" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#ff9a33" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ff9a33" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="amberRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3b96e" />
          <stop offset="60%" stopColor="#c47f42" />
          <stop offset="100%" stopColor="#7a4b22" />
        </linearGradient>
        <radialGradient id="amberFill" cx="40%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#ffd9a8" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#c47f42" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#4a2d10" stopOpacity="0.9" />
        </radialGradient>
        <linearGradient id="tagPaper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f3ecda" />
        </linearGradient>
      </defs>

      <ellipse cx="220" cy="130" rx="210" ry="90" fill="url(#scanFlare)" />

      <g transform="translate(220, 132)">
        <circle cx="-58" cy="0" r="48" fill="none" stroke="url(#amberRim)" strokeWidth="11" />
        <circle cx="-58" cy="0" r="42" fill="url(#amberFill)" />
        <path
          d="M -88 -30 Q -75 -44 -52 -42 Q -66 -32 -75 -14 Q -84 -24 -88 -30 Z"
          fill="#ffffff"
          opacity="0.5"
        />
        <path d="M -12 -4 Q 0 -12 12 -4 L 12 4 Q 0 -2 -12 4 Z" fill="url(#amberRim)" />
        <circle cx="58" cy="0" r="48" fill="none" stroke="url(#amberRim)" strokeWidth="11" />
        <circle cx="58" cy="0" r="42" fill="url(#amberFill)" />
        <path
          d="M 30 -30 Q 44 -44 66 -42 Q 52 -32 44 -14 Q 34 -24 30 -30 Z"
          fill="#ffffff"
          opacity="0.45"
        />
        <path
          d="M -104 -2 L -124 -8 Q -132 -8 -132 -2 L -130 3 L -106 8 Z"
          fill="url(#amberRim)"
        />
        <path d="M 104 -2 L 124 -8 Q 132 -8 132 -2 L 130 3 L 106 8 Z" fill="url(#amberRim)" />
      </g>

      <rect x="0" y="122" width="440" height="4" fill="#ffc24a" opacity="0.75" />
      <rect x="0" y="122" width="440" height="18" fill="url(#scanFlare)" opacity="0.9" />

      <g transform="translate(322, 186) rotate(18)">
        <rect
          x="-6"
          y="-6"
          width="110"
          height="54"
          rx="4"
          fill="url(#tagPaper)"
          stroke="#c4bdac"
          strokeWidth="1"
        />
        <circle cx="-2" cy="-2" r="2.5" fill="none" stroke="#8a8aa3" strokeWidth="1" />
        <text
          x="10"
          y="14"
          fontFamily="Inter, sans-serif"
          fontWeight="800"
          fontSize="12"
          fill="#000042"
        >
          VC S11748
        </text>
        <g fill="#000042">
          <rect x="10" y="22" width="2" height="18" />
          <rect x="14" y="22" width="1.4" height="18" />
          <rect x="17" y="22" width="2.6" height="18" />
          <rect x="22" y="22" width="1.4" height="18" />
          <rect x="26" y="22" width="2" height="18" />
          <rect x="30" y="22" width="3" height="18" />
          <rect x="35" y="22" width="1.4" height="18" />
          <rect x="39" y="22" width="2.2" height="18" />
          <rect x="44" y="22" width="1.6" height="18" />
          <rect x="48" y="22" width="2.6" height="18" />
          <rect x="53" y="22" width="1.4" height="18" />
          <rect x="57" y="22" width="2.2" height="18" />
          <rect x="62" y="22" width="1.6" height="18" />
          <rect x="66" y="22" width="2.6" height="18" />
          <rect x="71" y="22" width="1.6" height="18" />
          <rect x="75" y="22" width="2.2" height="18" />
          <rect x="80" y="22" width="1.4" height="18" />
          <rect x="84" y="22" width="2.6" height="18" />
          <rect x="90" y="22" width="1.6" height="18" />
          <rect x="94" y="22" width="2.2" height="18" />
        </g>
      </g>
    </svg>
  );
}

const STEPS = [1, 2, 3, 4] as const;

export default function Scan() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const contentRef = useRef<HTMLIonContentElement>(null);
  const manualFormRef = useRef<HTMLFormElement>(null);
  const manualInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<ScannerStatus>('idle');
  const [manualId, setManualId] = useState('');
  const [webCameraOn, setWebCameraOn] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [present] = useIonToast();
  const platform = Capacitor.getPlatform();
  /** Web + native shells: in-WebView camera + BarcodeDetector/jsQR (reliable vs full-screen plugin on mobile). */
  const useEmbeddedCamera =
    platform === 'web' || platform === 'android' || platform === 'ios';

  const openProduct = useCallback(
    async (rawId: string, source: 'scan' | 'manual' = 'manual') => {
      const id = rawId.trim();
      if (!id) return false;
      try {
        const product = await getProductById(id);
        navigate(`/product/${encodeURIComponent(product.id)}`);
        return true;
      } catch {
        present({
          message: source === 'scan' ? t('scan.invalidQr') : t('scan.invalidPid'),
          duration: 2400,
          position: 'bottom',
          color: 'danger',
        });
        return false;
      }
    },
    [navigate, present, t]
  );

  const handleWebDecoded = useCallback(
    async (text: string) => {
      const raw = text.trim();
      setWebCameraOn(false);
      setStatus('idle');
      await openProduct(raw, 'scan');
    },
    [openProduct]
  );

  const handleWebCameraError = useCallback(
    (reason: 'permission' | 'unavailable') => {
      setWebCameraOn(false);
      setStatus('unavailable');
      if (reason === 'permission') {
        present({
          message: t('scan.permDenied'),
          duration: 2400,
          position: 'bottom',
          color: 'warning',
        });
      }
    },
    [present, t]
  );

  const startScan = useCallback(async () => {
    setStatus('searching');
    if (useEmbeddedCamera) {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable');
        return;
      }
      setWebCameraOn(true);
      return;
    }

    const result = await scanWithNativePlugin();
    if (result.ok) {
      await openProduct(result.value, 'scan');
      setStatus('idle');
      return;
    }
    if (result.reason === 'cancelled') {
      setStatus('idle');
      return;
    }
    if (result.reason === 'plugin') {
      setStatus('unavailable');
      return;
    }
    if (result.reason === 'permission') {
      setStatus('unavailable');
      present({
        message: t('scan.permDenied'),
        duration: 2400,
        position: 'bottom',
        color: 'warning',
      });
      return;
    }
    setStatus('error');
  }, [useEmbeddedCamera, openProduct, present, t]);

  useIonViewWillLeave(() => {
    setWebCameraOn(false);
    setHasInteracted(false);
    setStatus('idle');
    void stopCameraScan();
  });

  useEffect(() => {
    return () => {
      setWebCameraOn(false);
      void stopCameraScan();
    };
  }, []);

  /** Keep manual PID field above the iOS keyboard (ionic resize shrinks ion-content; we still need to scroll). */
  const scrollManualEntryIntoView = useCallback(async () => {
    const content = contentRef.current;
    const form = manualFormRef.current;
    if (!content || !form) return;
    try {
      const scrollEl = await content.getScrollElement();
      const pad = 20;
      const formRect = form.getBoundingClientRect();
      const scrollRect = scrollEl.getBoundingClientRect();
      if (formRect.bottom > scrollRect.bottom - pad) {
        const delta = formRect.bottom - scrollRect.bottom + pad;
        await content.scrollToPoint(0, scrollEl.scrollTop + delta, 220);
      }
    } catch {
      form.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }
  }, []);

  const kickScrollForKeyboard = useCallback(() => {
    void scrollManualEntryIntoView();
    window.setTimeout(() => void scrollManualEntryIntoView(), 140);
    window.setTimeout(() => void scrollManualEntryIntoView(), 420);
  }, [scrollManualEntryIntoView]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    let removed = false;
    let handle: { remove: () => void } | undefined;
    void Keyboard.addListener('keyboardDidShow', () => {
      if (removed) return;
      if (document.activeElement === manualInputRef.current) {
        kickScrollForKeyboard();
      }
    }).then((h) => {
      if (removed) {
        h.remove();
        return;
      }
      handle = h;
    });
    return () => {
      removed = true;
      handle?.remove();
    };
  }, [kickScrollForKeyboard]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    let debounce: number | undefined;
    const onVvChange = () => {
      if (document.activeElement !== manualInputRef.current) return;
      if (debounce !== undefined) window.clearTimeout(debounce);
      debounce = window.setTimeout(() => {
        debounce = undefined;
        void scrollManualEntryIntoView();
      }, 72);
    };
    vv.addEventListener('resize', onVvChange);
    vv.addEventListener('scroll', onVvChange);
    return () => {
      if (debounce !== undefined) window.clearTimeout(debounce);
      vv.removeEventListener('resize', onVvChange);
      vv.removeEventListener('scroll', onVvChange);
    };
  }, [scrollManualEntryIntoView]);

  const statusLabel = useMemo(() => {
    switch (status) {
      case 'searching':
        return webCameraOn
          ? t('scan.statusPoint')
          : useEmbeddedCamera
            ? t('scan.statusOpening')
            : t('scan.statusLooking');
      case 'unavailable':
        return t('scan.statusUnavailable');
      case 'error':
        return t('scan.statusRetry');
      default:
        return hasInteracted ? t('scan.statusReady') : t('scan.statusTap');
    }
  }, [status, webCameraOn, useEmbeddedCamera, hasInteracted, t]);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualId.trim();
    if (!trimmed) return;
    await openProduct(trimmed, 'manual');
  };

  return (
    <IonPage>
      <IonContent
        ref={contentRef}
        fullscreen
        className="scan-page scan-page--safe"
        scrollY
      >
        <div className="scan-page__frame">
          <header className="scan-page__nav">
            <button
              type="button"
              className="scan-nav-btn scan-nav-btn--left"
              onClick={() => navigate('/home')}
            >
              <span className="scan-nav-btn__icon">
                <ChevronLeftIcon />
              </span>
              {t('scan.back')}
            </button>

            <div className="scan-steps" role="group" aria-label={t('scan.stepAria')}>
              {STEPS.map((n, idx) => (
                <div key={n} className="scan-steps__group">
                  <div
                    className={`scan-steps__dot${n === 1 ? ' is-active' : ''}`}
                    aria-current={n === 1 ? 'step' : undefined}
                  >
                    {n}
                  </div>
                  {idx < STEPS.length - 1 ? <span className="scan-steps__line" /> : null}
                </div>
              ))}
            </div>

            <button
              type="button"
              className="scan-nav-btn scan-nav-btn--right"
              onClick={() => navigate('/home')}
            >
              <span className="scan-nav-btn__icon scan-nav-btn__icon--danger">
                <XIcon />
              </span>
              {t('scan.cancel')}
            </button>
          </header>

          <section className="scan-page__title">
            <p className="scan-page__eyebrow">{t('scan.eyebrow')}</p>
            <h1 className="scan-page__heading">{t('scan.title')}</h1>
            <p className="scan-page__subtitle">{t('scan.subtitle')}</p>
          </section>

          <div
            className={`scan-vf${webCameraOn ? ' scan-vf--live' : ''}${
              !hasInteracted ? ' scan-vf--idle' : ''
            }`}
            role="button"
            tabIndex={0}
            aria-label={webCameraOn ? undefined : t('scan.vfAria')}
            onClick={() => {
              if (!webCameraOn && status !== 'searching') {
                setHasInteracted(true);
                startScan();
              }
            }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              if (!webCameraOn && status !== 'searching') {
                setHasInteracted(true);
                startScan();
              }
            }}
          >
            {useEmbeddedCamera && webCameraOn ? (
              <WebBarcodeCamera
                onDecoded={handleWebDecoded}
                onCameraError={handleWebCameraError}
              />
            ) : (
              <>
                <div className="scan-vf__grid" aria-hidden />
                <div className="scan-vf__bokeh scan-vf__bokeh--1" aria-hidden />
                <div className="scan-vf__bokeh scan-vf__bokeh--2" aria-hidden />
                <div className="scan-vf__bokeh scan-vf__bokeh--3" aria-hidden />
                <div className="scan-vf__bokeh scan-vf__bokeh--4" aria-hidden />
                <span className="scan-vf__corner scan-vf__corner--tl" aria-hidden />
                <span className="scan-vf__corner scan-vf__corner--tr" aria-hidden />
                <span className="scan-vf__corner scan-vf__corner--bl" aria-hidden />
                <span className="scan-vf__corner scan-vf__corner--br" aria-hidden />
                <div className="scan-vf__scene">
                  <GlassesTagArt />
                </div>
                {!hasInteracted && (
                  <div className="scan-vf__cta" aria-hidden>
                    <span className="scan-vf__cta-ring">
                      <svg viewBox="0 0 24 24" aria-hidden>
                        <path
                          d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2M8 12h8"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="scan-vf__cta-title">{t('scan.statusTap')}</span>
                    <span className="scan-vf__cta-sub">{t('scan.tapCtaSub')}</span>
                  </div>
                )}
              </>
            )}

            <div className={`scan-vf__status${webCameraOn ? ' scan-vf__status--live' : ''}`}>
              <span
                className={`scan-vf__status-dot${status === 'searching' ? ' is-pulsing' : ''}`}
              />
              <span className="scan-vf__status-text">{statusLabel}</span>
              {!webCameraOn && (
                <span className="scan-vf__status-ellipsis" aria-hidden>
                  <span />
                  <span />
                  <span />
                </span>
              )}
            </div>

            <div className="scan-vf__meta scan-vf__meta--left">
              <span className="scan-vf__live-dot" />
              {t('scan.live')}
            </div>
            <div className="scan-vf__meta scan-vf__meta--right">{t('scan.metaZoom')}</div>
          </div>

          <div className="scan-or" aria-hidden>
            <span className="scan-or__line" />
            <span className="scan-or__text">{t('scan.or')}</span>
            <span className="scan-or__line" />
          </div>

          <form
            ref={manualFormRef}
            className="scan-entry"
            onSubmit={handleManualSubmit}
          >
            <label className="scan-entry__field">
              <span className="scan-entry__leading">
                <KeyboardIcon />
              </span>
              <span className="scan-entry__body">
                <span className="scan-entry__label">{t('scan.productId')}</span>
                <input
                  ref={manualInputRef}
                  className="scan-entry__input"
                  type="text"
                  inputMode="text"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={manualId}
                  onChange={(e) => setManualId(e.target.value)}
                  onFocus={() => kickScrollForKeyboard()}
                  placeholder={t('scan.pidPlaceholder')}
                  aria-label={t('scan.pidAria')}
                />
              </span>
              <button
                type="button"
                className="scan-entry__trailing"
                onClick={() => navigate('/enter-id')}
                aria-label={t('scan.keypadAria')}
              >
                <EditIcon />
              </button>
            </label>

            <button
              type="submit"
              className="scan-proceed btn-press"
              disabled={!manualId.trim()}
            >
              {t('scan.proceed')}
              <span className="scan-proceed__icon">
                <ChevronRightIcon />
              </span>
            </button>
          </form>

          <p className="scan-page__helper">{t('scan.helper')}</p>

        </div>
      </IonContent>
    </IonPage>
  );
}
