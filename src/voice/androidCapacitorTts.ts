import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { pickFemaleVoice } from './pickFemaleVoice';

/** Best-effort stop; never throws to the caller. */
export async function stopAndroidCapacitorTts(): Promise<void> {
  try {
    await TextToSpeech.stop();
  } catch {
    // Engine may not be initialized yet.
  }
}

export type SpeakAndroidTtsOptions = {
  /** When true, abort before starting playback (e.g. route changed). */
  isCancelled?: () => boolean;
};

/**
 * Speaks using the native Android TTS engine (Capacitor plugin).
 * WebView {@link window.speechSynthesis} is often missing on Android; this path is reliable on device.
 */
export async function speakAndroidCapacitorTts(
  text: string,
  lang: string,
  options?: SpeakAndroidTtsOptions
): Promise<void> {
  await stopAndroidCapacitorTts();
  if (options?.isCancelled?.()) return;

  const { voices } = await TextToSpeech.getSupportedVoices();
  if (options?.isCancelled?.()) return;

  const picked = pickFemaleVoice(lang, voices);
  const voiceIndex =
    picked == null
      ? -1
      : voices.findIndex(
          (v) => v.voiceURI === picked.voiceURI && v.lang === picked.lang && v.name === picked.name
        );

  if (options?.isCancelled?.()) return;

  await TextToSpeech.speak({
    text,
    lang,
    rate: 0.92,
    pitch: 1,
    volume: 1,
    ...(voiceIndex >= 0 ? { voice: voiceIndex } : {}),
  });
}
