import { IonContent, IonPage, useIonToast } from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIdleStore } from '../store/useIdleStore';
import {
  getKioskDeviceId,
  useStoreSessionStore,
} from '../store/useStoreSessionStore';
import './Login.css';

const MOCK = { storeId: 'LKST202', passcode: '1234' };

/* ----- Small SVG icons ----- */

function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <circle
        cx="10"
        cy="10"
        r="7.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M10 6v4.4l2.8 1.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IdCardIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="9" cy="11.5" r="1.8" fill="currentColor" />
      <path
        d="M6 16.2c.6-1.3 1.8-2 3-2s2.4.7 3 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M14 10h4M14 13h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect
        x="5"
        y="10.5"
        width="14"
        height="9.5"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M8 10.5V8a4 4 0 0 1 8 0v2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="15" r="1.3" fill="currentColor" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M3 3l18 18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M10.6 6.7C11 6.6 11.5 6.5 12 6.5c6 0 9.5 5.5 9.5 5.5s-1.3 2.1-3.7 3.9M6.2 7.8C3.5 9.6 2.5 12 2.5 12S6 19 12 19c1.4 0 2.6-.3 3.6-.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M9.7 9.7a3 3 0 0 0 4.2 4.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path
        d="M4 4l8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.8"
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

function FingerprintIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M6 11a6 6 0 0 1 12 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8 12a4 4 0 0 1 8 0v2c0 1.5-.3 3-1 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M10 12a2 2 0 0 1 4 0v3c0 1-.3 2-.8 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M4.5 13.5A7.5 7.5 0 0 1 12 6c1.4 0 2.8.4 4 1.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path d="M6.5 4.2 15 10l-8.5 5.8Z" fill="currentColor" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M4 10h12M11 5l5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeviceIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <rect x="4" y="4" width="32" height="32" rx="8" fill="#0a0a4d" />
      <rect
        x="9"
        y="11"
        width="22"
        height="18"
        rx="2"
        fill="none"
        stroke="#f5c84c"
        strokeWidth="1.6"
      />
      <path
        d="M13 16h14M13 20h10M13 24h8"
        stroke="#f5c84c"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect x="18.5" y="30" width="3" height="2" rx="0.6" fill="#f5c84c" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path
        d="M10 2 16 4v5c0 4-2.6 6.4-6 7-3.4-.6-6-3-6-7V4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="m7.4 9.6 1.8 1.8 3.4-3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlassesGlyph() {
  return (
    <svg
      viewBox="0 0 58 24"
      className="login-logo__glasses"
      aria-hidden
      preserveAspectRatio="xMidYMid meet"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="#f5c84c"
        strokeWidth="3"
      />
      <circle
        cx="46"
        cy="12"
        r="9"
        fill="none"
        stroke="#f5c84c"
        strokeWidth="3"
      />
      <path
        d="M21 12c2-1.6 4-1.6 6-1.6s4 0 6 1.6"
        stroke="#f5c84c"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/* ----- Helpers ----- */

function formatTopTime(d = new Date()): { dateLabel: string; timeLabel: string } {
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return {
    dateLabel: `${day} ${month}`,
    timeLabel: `${hh}:${mm}`,
  };
}

function ensureKioskBootTime(): number {
  const key = 'kiosk-boot-ts';
  const existing = Number(sessionStorage.getItem(key));
  if (existing && Number.isFinite(existing)) return existing;
  // Pretend the kiosk has been running for a while already.
  const fakeBoot = Date.now() - (14 * 60 + 23) * 60 * 1000;
  sessionStorage.setItem(key, String(fakeBoot));
  return fakeBoot;
}

function formatUptime(ms: number): string {
  const totalMin = Math.max(0, Math.floor(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h <= 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

const STORE_LOCATION_HINTS: Record<string, string> = {
  LKST202: 'Bengaluru · HSR',
  LK002: 'Mumbai · Andheri',
  LK003: 'Delhi · CP',
};

/* ----- Page ----- */

export default function Login() {
  const navigate = useNavigate();
  const login = useStoreSessionStore((s) => s.login);
  const resetIdle = useIdleStore((s) => s.reset);
  const [present] = useIonToast();

  const [storeId, setStoreId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [remember, setRemember] = useState(true);

  const deviceId = useMemo(() => getKioskDeviceId(), []);
  const bootTs = useMemo(() => ensureKioskBootTime(), []);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30 * 1000);
    return () => clearInterval(t);
  }, []);

  const { dateLabel, timeLabel } = formatTopTime(now);
  const uptimeLabel = formatUptime(now.getTime() - bootTs);

  const canSubmit = storeId.trim().length > 0 && passcode.length > 0;

  const storeHint = STORE_LOCATION_HINTS[storeId.trim().toUpperCase()] ?? '';

  const onSubmit = () => {
    if (!canSubmit) return;
    if (
      storeId.trim().toUpperCase() === MOCK.storeId &&
      passcode === MOCK.passcode
    ) {
      login(MOCK.storeId, 'LKST202 · HSR Layout, Bengaluru');
      resetIdle();
      navigate('/offers', { replace: true });
      return;
    }
    present({
      message: 'Invalid store credentials',
      duration: 2000,
      position: 'bottom',
      color: 'danger',
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && canSubmit) onSubmit();
  };

  const useFingerprint = () => {
    // Demo: auto-fill known credentials for associates enrolled on the kiosk.
    setStoreId(MOCK.storeId);
    setPasscode(MOCK.passcode);
    present({
      message: 'Fingerprint verified · credentials filled',
      duration: 1800,
      position: 'bottom',
      color: 'dark',
    });
  };

  const askManager = () =>
    present({
      message: 'A store manager has been paged to the kiosk',
      duration: 2000,
      position: 'bottom',
      color: 'dark',
    });

  return (
    <IonPage className="login-ionpage">
      <IonContent fullscreen className="login-page">
        <div className="login-body">
          {/* Top bar */}
          <header className="login-top">
            <span className="login-status">
              <span className="login-status__dot" />
              Kiosk online
            </span>
            <span className="login-time">
              <span className="login-time__icon">
                <ClockIcon />
              </span>
              <span className="login-time__date">{dateLabel}</span>
              <span className="login-time__sep">·</span>
              <span className="login-time__time">{timeLabel}</span>
              <span className="login-time__tz">IST</span>
            </span>
          </header>

          {/* Logo */}
          <div className="login-logo-row">
            <span className="login-rule login-rule--left" aria-hidden>
              <span className="login-rule__dot" />
            </span>
            <div className="login-logo">
              <span className="login-logo__staff" aria-hidden>
                STAFF
              </span>
              <span className="login-logo__text">Kiosk LensStore</span>
            </div>
            <span className="login-rule login-rule--right" aria-hidden>
              <span className="login-rule__dot" />
            </span>
          </div>

          {/* Intro */}
          <section className="login-intro">
            <p className="login-intro__eyebrow">BEFORE YOU BEGIN</p>
            <h1 className="login-intro__title">Store login</h1>
            <p className="login-intro__sub">
              Enter your store credentials to start the associate session
            </p>
          </section>

          {/* Store ID */}
          <section className="login-field">
            <header className="login-field__head">
              <label htmlFor="loginStoreId" className="login-field__label">
                STORE ID
              </label>
              <span className="login-field__meta">Required</span>
            </header>
            <div
              className={`login-input${storeId ? ' is-filled' : ''}`}
            >
              <span className="login-input__icon" aria-hidden>
                <IdCardIcon />
              </span>
              <input
                id="loginStoreId"
                className="login-input__field login-input__field--id"
                type="text"
                value={storeId}
                placeholder="LKST202"
                autoComplete="off"
                spellCheck={false}
                inputMode="text"
                onChange={(e) =>
                  setStoreId(e.target.value.toUpperCase().slice(0, 16))
                }
                onKeyDown={onKeyDown}
              />
              {storeHint ? (
                <span className="login-input__hint">{storeHint}</span>
              ) : null}
              {storeId ? (
                <button
                  type="button"
                  className="login-input__clear"
                  aria-label="Clear store ID"
                  onClick={() => setStoreId('')}
                >
                  <XIcon />
                </button>
              ) : null}
            </div>
          </section>

          {/* Passcode */}
          <section className="login-field">
            <header className="login-field__head">
              <label htmlFor="loginPasscode" className="login-field__label">
                STORE PASSCODE
              </label>
              <span className="login-field__meta">
                Forgot?{' '}
                <button
                  type="button"
                  className="login-linkbtn"
                  onClick={askManager}
                >
                  Ask manager
                </button>
              </span>
            </header>
            <div className={`login-input${passcode ? ' is-filled' : ''}`}>
              <span className="login-input__icon" aria-hidden>
                <LockIcon />
              </span>
              <input
                id="loginPasscode"
                className="login-input__field login-input__field--passcode"
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) =>
                  setPasscode(e.target.value.replace(/\s/g, '').slice(0, 6))
                }
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                placeholder="••••••"
                onKeyDown={onKeyDown}
              />
              <button
                type="button"
                className="login-input__eye"
                aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                onClick={() => setShowPasscode((v) => !v)}
              >
                {showPasscode ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </section>

          {/* Options */}
          <div className="login-options">
            <label className="login-check">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span className="login-check__box" aria-hidden>
                <CheckIcon />
              </span>
              <span className="login-check__label">
                Remember this kiosk for 8 hours
              </span>
            </label>

            <button
              type="button"
              className="login-fingerprint"
              onClick={useFingerprint}
            >
              <span className="login-fingerprint__icon">
                <FingerprintIcon />
              </span>
              Use fingerprint
            </button>
          </div>

          {/* Submit */}
          <button
            type="button"
            className="login-cta btn-press"
            disabled={!canSubmit}
            onClick={onSubmit}
          >
            <span className="login-cta__play">
              <PlayIcon />
            </span>
            <span className="login-cta__label">Start session</span>
            <span className="login-cta__arrow">
              <ArrowRightIcon />
            </span>
          </button>

          <p className="login-note">
            Your session ends automatically in 8 hours or when the device is
            idle for 2 minutes
          </p>

          {/* Kiosk info */}
          <section className="login-kiosk">
            <span className="login-kiosk__icon" aria-hidden>
              <DeviceIcon />
            </span>
            <div className="login-kiosk__body">
              <p className="login-kiosk__eyebrow">THIS KIOSK</p>
              <p className="login-kiosk__title">LKST202 · HSR Layout, Bengaluru</p>
              <p className="login-kiosk__meta">
                <span>
                  Device <strong>{deviceId}</strong>
                </span>
                <span className="login-kiosk__divider" aria-hidden>
                  |
                </span>
                <span>v0.0.1</span>
                <span className="login-kiosk__divider" aria-hidden>
                  ·
                </span>
                <span>IP 10.4.22.108</span>
              </p>
            </div>
            <div className="login-kiosk__tags">
              <span className="login-kiosk__tag login-kiosk__tag--green">
                <span className="login-kiosk__tag-icon">
                  <ShieldCheckIcon />
                </span>
                PCI-DSS ready
              </span>
              <span className="login-kiosk__tag login-kiosk__tag--yellow">
                <span className="login-kiosk__tag-icon">
                  <ClockIcon />
                </span>
                Up {uptimeLabel}
              </span>
            </div>
          </section>

          <footer className="login-foot">
            © Lenskart · associate console · support ext. 5410
          </footer>
        </div>
      </IonContent>
    </IonPage>
  );
}
