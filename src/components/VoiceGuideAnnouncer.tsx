import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocaleStore } from '../store/useLocaleStore';
import { useVoiceGuideStore } from '../store/useVoiceGuideStore';
import { pickFemaleVoice, waitForVoices } from '../voice/pickFemaleVoice';
import { getVoiceGuideMessage } from '../voice/voiceGuideScript';

/**
 * Speaks a short flow hint when voice guide is on and the route (or locale) changes.
 * Mount inside `<BrowserRouter>` so `useLocation` works.
 */
export function VoiceGuideAnnouncer() {
  const { pathname } = useLocation();
  const enabled = useVoiceGuideStore((s) => s.enabled);
  const locale = useLocaleStore((s) => s.locale);

  useEffect(() => {
    if (!enabled) {
      window.speechSynthesis.cancel();
      return;
    }

    const text = getVoiceGuideMessage(pathname, locale);
    if (!text) return;

    const lang = locale === 'hi' ? 'hi-IN' : 'en-IN';
    let cancelled = false;

    void (async () => {
      const voices = await waitForVoices();
      if (cancelled) return;

      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.9;
      utter.pitch = 1;
      const voice = pickFemaleVoice(lang, voices);
      if (voice) {
        utter.voice = voice;
      }
      window.speechSynthesis.speak(utter);
    })();

    return () => {
      cancelled = true;
      window.speechSynthesis.cancel();
    };
  }, [pathname, enabled, locale]);

  return null;
}
