import { Capacitor } from '@capacitor/core';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocaleStore } from '../store/useLocaleStore';
import { useVoiceGuideStore } from '../store/useVoiceGuideStore';
import { speakAndroidCapacitorTts, stopAndroidCapacitorTts } from '../voice/androidCapacitorTts';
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
    const useNativeAndroidTts =
      Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

    if (!enabled) {
      if (useNativeAndroidTts) {
        void stopAndroidCapacitorTts();
      } else {
        window.speechSynthesis?.cancel();
      }
      return;
    }

    const text = getVoiceGuideMessage(pathname, locale);
    if (!text) return;

    const lang = locale === 'hi' ? 'hi-IN' : 'en-IN';
    let cancelled = false;

    if (useNativeAndroidTts) {
      void (async () => {
        try {
          await speakAndroidCapacitorTts(text, lang, { isCancelled: () => cancelled });
        } catch {
          // Missing TTS data / engine errors should not break navigation.
        }
      })();
      return () => {
        cancelled = true;
        void stopAndroidCapacitorTts();
      };
    }

    const synth = window.speechSynthesis;
    if (!synth) {
      return;
    }

    void (async () => {
      const voices = await waitForVoices();
      if (cancelled) return;

      synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.9;
      utter.pitch = 1;
      const voice = pickFemaleVoice(lang, voices);
      if (voice) {
        utter.voice = voice;
      }
      synth.speak(utter);
    })();

    return () => {
      cancelled = true;
      synth.cancel();
    };
  }, [pathname, enabled, locale]);

  return null;
}
