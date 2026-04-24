import {
  IonContent,
  IonFooter,
  IonPage,
  IonToolbar,
  useIonToast,
  useIonViewDidEnter,
} from '@ionic/react';
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useTranslation } from '../i18n/useTranslation';
import { useCartStore } from '../store/useCartStore';
import { useCustomerSignInStore } from '../store/useCustomerSignInStore';
import { formatCurrency } from '../utils/formatCurrency';
import './SignIn.css';

/* ---------------- Icons ---------------- */

function LockShieldIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M10 2 16 4v5c0 4-2.6 6.4-6 7-3.4-.6-6-3-6-7V4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect
        x="7.5"
        y="8"
        width="5"
        height="4.4"
        rx="0.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M8.6 8V6.8a1.4 1.4 0 0 1 2.8 0V8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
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
        strokeWidth="2.6"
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

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 14 14" aria-hidden>
      <path
        d="M3 5l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#ffffff" stroke="#1e8a5b" strokeWidth="1.6" />
      <path
        d="M8 12h16l-1 3H9l-1-3ZM9 15h14v8H9z"
        fill="none"
        stroke="#126c44"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="13" y="17.5" width="6" height="5.5" rx="0.6" fill="#126c44" />
    </svg>
  );
}

function HomeBoxIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#ffffff" stroke="rgba(0,0,68,0.18)" strokeWidth="1.4" />
      <path
        d="M8 15l8-6 8 6v9H8z"
        fill="none"
        stroke="rgba(0,0,68,0.55)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect
        x="13"
        y="17"
        width="6"
        height="7"
        rx="0.6"
        fill="none"
        stroke="rgba(0,0,68,0.55)"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function AddressIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M5 11l7-6 7 6v9H5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect
        x="10"
        y="13"
        width="4"
        height="7"
        rx="0.6"
        fill="currentColor"
        opacity="0.2"
      />
    </svg>
  );
}

function LockSmallIcon() {
  return (
    <svg viewBox="0 0 14 16" aria-hidden>
      <rect
        x="2"
        y="7"
        width="10"
        height="8"
        rx="1.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M4.5 7V5a2.5 2.5 0 0 1 5 0v2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IndianFlag() {
  return (
    <svg viewBox="0 0 24 16" aria-hidden>
      <rect x="0" y="0" width="24" height="5.3" fill="#ff9933" />
      <rect x="0" y="5.3" width="24" height="5.4" fill="#ffffff" />
      <rect x="0" y="10.7" width="24" height="5.3" fill="#138808" />
      <circle cx="12" cy="8" r="1.7" fill="none" stroke="#000080" strokeWidth="0.6" />
      <circle cx="12" cy="8" r="0.4" fill="#000080" />
    </svg>
  );
}

/* ---------------- Demo / mock sign-in ---------------- */

const MOBILE_PREFIX = '+91';
/** Mock kiosk: any 6-digit OTP is accepted. */
const OTP_LENGTH = 6;
const OTP_COUNTDOWN_SEC = 300;

function formatMobile10(digits: string): string {
  const d = digits.replace(/\D/g, '').slice(0, 10);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)} ${d.slice(5)}`;
}

function isValidIndianMobile10(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits.replace(/\D/g, ''));
}

function maskMobileHint(digits: string): string {
  const d = digits.replace(/\D/g, '');
  if (d.length < 4) return d;
  return `···· ${d.slice(-4)}`;
}

interface DeliveryOption {
  id: 'pickup' | 'home';
  icon: ReactElement;
  eyebrow: string;
  title: string;
  subtitle: string;
  tag?: { label: string; tone: 'default' | 'comingSoon' };
}

const SAVED_ADDRESSES_META = [
  {
    id: 'home' as const,
    tag: 'default' as const,
    line: '12A Koramangala 5th Block, Bengaluru 560095',
  },
  {
    id: 'office' as const,
    line: 'WeWork Galaxy, Residency Rd, Bengaluru',
  },
];

/* ---------------- Countdown hook (OTP phase only) ---------------- */

function useCountdown(totalSeconds: number, active: boolean, resetKey: number) {
  const [remaining, setRemaining] = useState(totalSeconds);
  useEffect(() => {
    if (!active) return;
    setRemaining(totalSeconds);
    const t = setInterval(() => {
      setRemaining((r) => (r <= 0 ? 0 : r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [totalSeconds, active, resetKey]);
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

type SignInPhase = 'mobile' | 'otp' | 'verified';

const emptyOtp = (): string[] => Array.from({ length: OTP_LENGTH }, () => '');

/* ---------------- Page ---------------- */

export default function SignIn() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const items = useCartStore((s) => s.items);
  const total = useCartStore((s) => s.getTotal());
  const [present] = useIonToast();
  const [phase, setPhase] = useState<SignInPhase>('mobile');
  const [mobileDigits, setMobileDigits] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(emptyOtp);
  const [resendKey, setResendKey] = useState(0);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [delivery, setDelivery] = useState<DeliveryOption['id']>('pickup');
  const [isScrolled, setIsScrolled] = useState(false);
  const expiresIn = useCountdown(OTP_COUNTDOWN_SEC, phase === 'otp', resendKey);

  const deliveryOptions = useMemo<DeliveryOption[]>(
    () => [
      {
        id: 'pickup',
        icon: <StoreIcon />,
        eyebrow: t('signIn.pickupEyebrow'),
        title: t('signIn.pickupTitle'),
        subtitle: t('signIn.pickupSub'),
        tag: { label: t('signIn.defaultTag'), tone: 'default' },
      },
      {
        id: 'home',
        icon: <HomeBoxIcon />,
        eyebrow: t('signIn.homeEyebrow'),
        title: t('signIn.homeTitle'),
        subtitle: t('signIn.homeSub'),
        tag: { label: t('signIn.comingSoonTag'), tone: 'comingSoon' },
      },
    ],
    [t]
  );

  const pairs = items.reduce((n, i) => n + i.qty, 0);
  const mrpTotal = items.reduce((sum, i) => sum + i.product.mrp * i.qty, 0);
  const frameSubtotal = items.reduce(
    (sum, i) => sum + i.product.price * i.qty,
    0
  );
  const savings = Math.max(0, mrpTotal - frameSubtotal);

  const hasItems = items.length > 0;
  const mobileClean = mobileDigits.replace(/\D/g, '').slice(0, 10);
  const otpFilled = otpDigits.join('').length === OTP_LENGTH;

  const canProceed =
    phase === 'verified' && hasItems && delivery === 'pickup';

  useIonViewDidEnter(() => {
    void Promise.resolve(useCustomerSignInStore.persist.rehydrate()).then(() => {
      const { isSignedIn, mobileDigits: stored } = useCustomerSignInStore.getState();
      if (!isSignedIn || !stored) return;
      setMobileDigits(stored);
      setPhase('verified');
      setOtpDigits(Array.from({ length: OTP_LENGTH }, () => '•'));
      const cartHasItems = useCartStore.getState().items.length > 0;
      if (cartHasItems) {
        navigate('/checkout', { replace: true });
      }
    });
  });

  useEffect(() => {
    if (phase !== 'otp') return;
    const t = window.setTimeout(() => otpInputRefs.current[0]?.focus(), 180);
    return () => window.clearTimeout(t);
  }, [phase]);

  const handleSendOtp = () => {
    if (!isValidIndianMobile10(mobileClean)) {
      present({
        message: t('signIn.invalidMobile'),
        duration: 2600,
        position: 'bottom',
        color: 'warning',
      });
      return;
    }
    setOtpDigits(emptyOtp());
    setPhase('otp');
    setResendKey((k) => k + 1);
    present({
      message: t('signIn.otpSentDemo'),
      duration: 2200,
      position: 'bottom',
      color: 'dark',
    });
  };

  const handleVerifyOtp = () => {
    if (!otpFilled) {
      present({
        message: t('signIn.enterAllDigits', { n: OTP_LENGTH }),
        duration: 2000,
        position: 'bottom',
        color: 'warning',
      });
      return;
    }
    /* Mock: always accept */
    useCustomerSignInStore.getState().setSignedIn(mobileClean);
    setPhase('verified');
    present({
      message: t('signIn.signedIn'),
      duration: 2000,
      position: 'bottom',
      color: 'success',
    });
  };

  const handleChangeNumber = () => {
    useCustomerSignInStore.getState().clearSignedIn();
    setPhase('mobile');
    setOtpDigits(emptyOtp());
  };

  const setOtpAt = (index: number, char: string) => {
    const d = char.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = d;
      return next;
    });
    if (d && index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (text.length < 2) return;
    e.preventDefault();
    const chars = text.split('');
    setOtpDigits(() => {
      const next = emptyOtp();
      for (let i = 0; i < chars.length; i++) next[i] = chars[i] ?? '';
      return next;
    });
    const focusIdx = Math.min(chars.length, OTP_LENGTH - 1);
    window.setTimeout(() => otpInputRefs.current[focusIdx]?.focus(), 0);
  };

  return (
    <IonPage className={`si-ionpage${isScrolled ? ' is-scrolled' : ''}`}>
      <AppHeader
        title={t('signIn.title')}
        defaultHref="/cart"
        endSlot={
          <span className="si-safe-chip" aria-hidden>
            <span className="si-safe-chip__icon">
              <LockShieldIcon />
            </span>
            {t('signIn.safeChip')}
          </span>
        }
      />
      <IonContent
        fullscreen
        className="si-page"
        scrollEvents
        onIonScroll={(e) => {
          const y = e.detail.scrollTop;
          if (y > 12 && !isScrolled) setIsScrolled(true);
          else if (y <= 12 && isScrolled) setIsScrolled(false);
        }}
      >
        <div className="si-body">
          <section className="si-intro">
            <p className="si-intro__eyebrow">{t('signIn.introEyebrow')}</p>
            <h1 className="si-intro__title">{t('signIn.introTitle')}</h1>
            <p className="si-intro__sub">{t('signIn.introSub')}</p>
            <span className="si-intro__underline" aria-hidden />
          </section>

          {/* ---- Mobile number ---- */}
          <section className="si-section">
            <header className="si-section__head">
              <h2 className="si-section__title">{t('signIn.mobileTitle')}</h2>
              {phase === 'verified' ? (
                <span className="si-section__hint si-section__hint--verified">
                  {t('common.verified')}
                </span>
              ) : phase === 'otp' ? (
                <span className="si-section__hint">{t('signIn.codeSent')}</span>
              ) : (
                <span className="si-section__hint">{t('common.required')}</span>
              )}
            </header>

            <div className="si-mobile-stack">
              <div
                className={`si-mobile si-mobile--phase-${phase}`}
              >
                <button type="button" className="si-mobile__cc" aria-label={t('signIn.countryAria')}>
                  <span className="si-mobile__flag">
                    <IndianFlag />
                  </span>
                  {MOBILE_PREFIX}
                  <span className="si-mobile__cc-chev">
                    <ChevronDownIcon />
                  </span>
                </button>
                {phase === 'mobile' ? (
                  <input
                    className="si-mobile__input"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="9xxxx xxxxx"
                    maxLength={14}
                    aria-label={t('signIn.mobileAria')}
                    value={formatMobile10(mobileDigits)}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setMobileDigits(raw);
                    }}
                  />
                ) : (
                  <>
                    <span className="si-mobile__value">{formatMobile10(mobileClean)}</span>
                    <button type="button" className="si-mobile__change" onClick={handleChangeNumber}>
                      {t('common.change')}
                    </button>
                  </>
                )}
                {phase === 'verified' ? (
                  <span className="si-mobile__check" aria-hidden>
                    <CheckIcon />
                  </span>
                ) : null}
              </div>
              {phase === 'mobile' ? (
                <button type="button" className="si-primary-btn btn-press" onClick={handleSendOtp}>
                  {t('signIn.sendOtp')}
                </button>
              ) : null}
            </div>
          </section>

          {/* ---- OTP (after number submitted) ---- */}
          {phase === 'otp' || phase === 'verified' ? (
            <section className="si-section">
              <header className="si-section__head">
                <div className="si-otp__titlerow">
                  <h2 className="si-section__title">{t('signIn.otpTitle')}</h2>
                  {phase === 'verified' ? (
                    <span className="si-otp__auto">
                      <span className="si-otp__auto-dot" />
                      {t('common.verified')}
                    </span>
                  ) : (
                    <span className="si-otp__pending">{t('signIn.enterCodeBelow')}</span>
                  )}
                </div>
                <span className="si-section__hint">
                  {t('signIn.sentTo', {
                    prefix: MOBILE_PREFIX,
                    masked: maskMobileHint(mobileClean),
                  })}
                </span>
              </header>

              <div className="si-otp" role="group" aria-label={t('signIn.otpGroupAria')}>
                {otpDigits.map((d, i) =>
                  phase === 'verified' ? (
                    <div key={i} className="si-otp__cell si-otp__cell--locked" aria-hidden>
                      {d}
                    </div>
                  ) : (
                    <div key={i} className="si-otp__cell si-otp__cell--inputwrap">
                      <input
                        ref={(el) => {
                          otpInputRefs.current[i] = el;
                        }}
                        className="si-otp__input"
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        autoComplete="one-time-code"
                        aria-label={t('signIn.otpDigitAria', { n: i + 1, total: OTP_LENGTH })}
                        value={d}
                        onChange={(e) => setOtpAt(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        onPaste={i === 0 ? handleOtpPaste : undefined}
                      />
                    </div>
                  )
                )}
              </div>

              {phase === 'otp' ? (
                <>
                  <button
                    type="button"
                    className="si-primary-btn si-primary-btn--narrow btn-press"
                    onClick={handleVerifyOtp}
                  >
                    {t('signIn.verifyContinue')}
                  </button>
                  <div className="si-otp__foot">
                    <span>
                      {t('signIn.didntGet')}{' '}
                      <button
                        type="button"
                        className="si-linkbtn"
                        onClick={() => {
                          setResendKey((k) => k + 1);
                          present({
                            message: t('signIn.resendDemo'),
                            duration: 1800,
                            position: 'bottom',
                            color: 'dark',
                          });
                        }}
                      >
                        {t('signIn.resend')}
                      </button>
                    </span>
                    <span className="si-otp__expires">
                      {t('signIn.expires', { time: expiresIn })}
                    </span>
                  </div>
                </>
              ) : null}
            </section>
          ) : null}

          {/* ---- Delivery method (after OTP success) ---- */}
          {phase === 'verified' ? (
          <section className="si-section">
            <header className="si-section__head">
              <h2 className="si-section__title">{t('signIn.deliveryTitle')}</h2>
              <span className="si-section__hint">{t('signIn.deliveryHint')}</span>
            </header>

            <div className="si-stack">
              {deliveryOptions.map((opt) => {
                const isComingSoon = opt.tag?.tone === 'comingSoon';
                const isActive = !isComingSoon && delivery === opt.id;
                const cls =
                  'si-dm' +
                  (isActive ? ' is-active' : '') +
                  (isComingSoon ? ' is-disabled' : '');
                return (
                  <div
                    key={opt.id}
                    className={cls}
                    role="button"
                    tabIndex={isComingSoon ? -1 : 0}
                    aria-pressed={isActive}
                    aria-disabled={isComingSoon}
                    onClick={() => {
                      if (!isComingSoon) setDelivery(opt.id);
                    }}
                    onKeyDown={(e) => {
                      if (isComingSoon) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setDelivery(opt.id);
                      }
                    }}
                  >
                    <div className="si-dm__row">
                      <span className="si-dm__icon">{opt.icon}</span>
                      <div className="si-dm__body">
                        <div className="si-dm__eyebrowrow">
                          <span className="si-dm__eyebrow">{opt.eyebrow}</span>
                          {opt.tag ? (
                            <span
                              className={`si-dm__tag si-dm__tag--${opt.tag.tone}`}
                            >
                              {opt.tag.label}
                            </span>
                          ) : null}
                        </div>
                        <p className="si-dm__title">{opt.title}</p>
                        <p className="si-dm__sub">{opt.subtitle}</p>
                      </div>
                      {isComingSoon ? null : (
                        <span
                          className={`si-dm__radio${isActive ? ' is-on' : ''}`}
                        >
                          {isActive ? <CheckIcon /> : null}
                        </span>
                      )}
                    </div>

                    {/* Home delivery extras shown inside disabled card */}
                    {opt.id === 'home' ? (
                      <>
                        <div className="si-dm__rule" aria-hidden />
                        <p className="si-dm__addrlabel">
                          {t('signIn.addrsOnAccount', { count: SAVED_ADDRESSES_META.length })}
                        </p>
                        <div className="si-dm__addrs">
                          {SAVED_ADDRESSES_META.map((a) => (
                            <div key={a.id} className="si-addr">
                              <span className="si-addr__icon">
                                <AddressIcon />
                              </span>
                              <div className="si-addr__body">
                                <div className="si-addr__titlerow">
                                  <span className="si-addr__label">
                                    {a.id === 'home' ? t('signIn.addrHome') : t('signIn.addrOffice')}
                                  </span>
                                  {'tag' in a && a.tag ? (
                                    <span className="si-addr__tag">
                                      · {t('signIn.addrDefaultTag')}
                                    </span>
                                  ) : null}
                                </div>
                                <p className="si-addr__line">{a.line}</p>
                              </div>
                              <span className="si-addr__lock" aria-hidden>
                                <LockSmallIcon />
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="si-notify">
              <span>
                {t('signIn.notifyCopy', {
                  phone: `${MOBILE_PREFIX} ${formatMobile10(mobileClean)}`,
                })}
              </span>
              <button
                type="button"
                className="si-linkbtn si-notify__cta"
                onClick={() =>
                  present({
                    message: t('signIn.notifyToast'),
                    duration: 2000,
                    position: 'bottom',
                    color: 'dark',
                  })
                }
              >
                {t('signIn.notifyMe')}
              </button>
            </div>
          </section>
          ) : null}
        </div>
      </IonContent>

      <IonFooter className="ion-no-border si-footer-wrap">
        <IonToolbar className="si-footer">
          <div className="si-footer__inner">
            <div className="si-footer__price">
              <span className="si-footer__label">
                {t('signIn.footerLabel', {
                  pairs,
                  pairWord: pairs === 1 ? t('signIn.pair') : t('signIn.pairs'),
                })}
              </span>
              <div className="si-footer__priceRow">
                <span className="si-footer__amount">{formatCurrency(total)}</span>
                {savings > 0 ? (
                  <span className="si-footer__save">
                    {t('signIn.youSaved', { amount: formatCurrency(savings) })}
                  </span>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              className="si-footer__cta btn-press"
              disabled={!canProceed}
              onClick={() => navigate('/checkout')}
            >
              <span className="si-footer__cta-check">
                <CheckIcon />
              </span>
              {t('signIn.continuePay')}
              <span className="si-footer__cta-chev">
                <ChevronRightIcon />
              </span>
            </button>
          </div>
        </IonToolbar>
      </IonFooter>
    </IonPage>
  );
}
