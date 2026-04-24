import type { KeyboardEvent, SyntheticEvent } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { useVoiceGuideStore } from '../store/useVoiceGuideStore';
import './VoiceGuideToggle.css';

function SpeakerOnIcon() {
  return (
    <svg className="voice-guide-toggle__svg" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M11 5L6 9H3v6h3l5 4V5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 8.5c1.5 1.5 1.5 6.5 0 8M18 6c2.5 2.5 2.5 9.5 0 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SpeakerOffIcon() {
  return (
    <svg className="voice-guide-toggle__svg" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M11 5L6 9H3v6h3l5 4V5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M22 9l-6 6M16 9l6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

type VoiceGuideToggleProps = {
  /** Smaller hit target for dense headers (e.g. offers). */
  variant?: 'default' | 'compact';
  /** Stop parent click handlers (e.g. full-screen tap target on offers). */
  stopPropagation?: boolean;
};

export function VoiceGuideToggle({ variant = 'default', stopPropagation }: VoiceGuideToggleProps) {
  const { t } = useTranslation();
  const enabled = useVoiceGuideStore((s) => s.enabled);
  const toggle = useVoiceGuideStore((s) => s.toggle);

  const bubble = (e: SyntheticEvent) => {
    if (stopPropagation) {
      e.stopPropagation();
    }
  };

  return (
    <button
      type="button"
      className={`voice-guide-toggle${variant === 'compact' ? ' voice-guide-toggle--compact' : ''}${
        enabled ? ' voice-guide-toggle--on' : ''
      }`}
      aria-pressed={enabled}
      aria-label={enabled ? t('voice.toggleOff') : t('voice.toggleOn')}
      title={enabled ? t('voice.shortOff') : t('voice.shortOn')}
      onClick={(e) => {
        bubble(e);
        toggle();
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (stopPropagation) e.stopPropagation();
      }}
    >
      {enabled ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
      {variant === 'compact' ? null : (
        <span className="voice-guide-toggle__label">
          {enabled ? t('voice.shortOn') : t('voice.shortOff')}
        </span>
      )}
    </button>
  );
}
