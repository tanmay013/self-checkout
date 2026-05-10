import { Capacitor } from '@capacitor/core';

/** Substrings that usually indicate a female voice in system / browser TTS names. */
const FEMALE_HINTS = [
  'female',
  'woman',
  'zira',
  'samantha',
  'karen',
  'tessa',
  'moira',
  'veena',
  'fiona',
  'victoria',
  'alice',
  'susan',
  'martha',
  'lekha',
  'aarthi',
  'swara',
  'english female',
  'google uk english female',
  'google english female',
  'microsoft zira',
  'microsoft hannah',
  'microsoft sonia',
  'microsoft heera',
];

/**
 * Indian English / Hindi female system voices (Apple Veena/Lekha, Google हिंदी, Windows Heera/Kalpana, etc.).
 * Scored on top of {@link FEMALE_HINTS} so kiosk en-IN / hi-IN prefers them.
 */
const INDIAN_FEMALE_HINTS = [
  'veena',
  'lekha',
  'aarthi',
  'swara',
  'heera',
  'kalpana',
  'pallavi',
  'vaani',
  'kavya',
  'google हिन्दी',
  'google हिंदी',
  'google hindi',
  'microsoft heera',
  'english india',
  'hindi india',
];

/** Substrings that usually indicate a male voice — deprioritized. */
const MALE_HINTS = [
  'male',
  'daniel',
  'fred',
  'david',
  'james',
  'arthur',
  'aaron',
  'thomas',
  'brian',
  'rishi',
  'google uk english male',
  'microsoft mark',
  'microsoft george',
  'microsoft ravi',
];

function voiceLabel(v: SpeechSynthesisVoice): string {
  return `${v.name} ${v.voiceURI}`.toLowerCase();
}

function isLikelyMale(v: SpeechSynthesisVoice): boolean {
  return MALE_HINTS.some((h) => voiceLabel(v).includes(h));
}

function femaleScore(v: SpeechSynthesisVoice): number {
  const label = voiceLabel(v);
  let s = 0;
  for (const h of FEMALE_HINTS) {
    if (label.includes(h)) s += 6;
  }
  for (const h of MALE_HINTS) {
    if (label.includes(h)) s -= 25;
  }
  return s;
}

function indianFemaleHintScore(v: SpeechSynthesisVoice): number {
  const label = voiceLabel(v);
  let s = 0;
  for (const h of INDIAN_FEMALE_HINTS) {
    if (label.includes(h)) s += 12;
  }
  return s;
}

function wantsIndianLocale(targetLang: string): boolean {
  const t = targetLang.toLowerCase().replace('_', '-');
  return t === 'en-in' || t === 'hi-in' || t.endsWith('-in');
}

/** Extra weight when the app asks for en-IN / hi-IN and the voice uses the matching Indian locale. */
function regionalIndianBonus(v: SpeechSynthesisVoice, targetLang: string): number {
  if (!wantsIndianLocale(targetLang) || isLikelyMale(v)) return 0;
  const vl = v.lang.toLowerCase().replace('_', '-');
  const wantHi = targetLang.toLowerCase().startsWith('hi');
  const wantEn = targetLang.toLowerCase().startsWith('en');
  if (wantHi && (vl === 'hi-in' || vl.startsWith('hi-in'))) return 14;
  if (wantEn && (vl === 'en-in' || vl.startsWith('en-in'))) return 14;
  return 0;
}

function preferenceScore(v: SpeechSynthesisVoice, targetLang: string): number {
  const base = femaleScore(v) + indianFemaleHintScore(v) + regionalIndianBonus(v, targetLang);
  return isLikelyMale(v) ? base - 40 : base;
}

function langPrefix(lang: string): string {
  return lang.split('-')[0]?.toLowerCase() ?? lang.toLowerCase();
}

function langMatchesTarget(voiceLang: string, targetLang: string): boolean {
  const t = targetLang.toLowerCase();
  const v = voiceLang.toLowerCase();
  if (v === t || v.startsWith(`${t}-`)) return true;
  return langPrefix(voiceLang) === langPrefix(targetLang);
}

function isNativeIos(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
}

/** Apple Lekha (hi-IN) / Veena (en-IN) — best defaults on iOS kiosks. */
function pickAppleDefaultVoice(targetLang: string, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const wantHi = targetLang.toLowerCase().startsWith('hi');

  if (wantHi) {
    const lekha =
      voices.find((v) => /^lekha$/i.test(v.name.trim())) ??
      voices.find((v) => /\blekha\b/i.test(v.name) && langMatchesTarget(v.lang, targetLang)) ??
      voices.find((v) => /\blekha\b/i.test(v.name));
    if (lekha && !isLikelyMale(lekha)) return lekha;
    return null;
  }

  const veena =
    voices.find((v) => /^veena$/i.test(v.name.trim())) ??
    voices.find((v) => /\bveena\b/i.test(v.name) && langMatchesTarget(v.lang, 'en-IN')) ??
    voices.find((v) => /\bveena\b/i.test(v.name));
  if (veena && !isLikelyMale(veena)) return veena;
  return null;
}

/**
 * Google Assistant–style TTS on Android / Chrome: Hindi female, English (India) / English female.
 */
function pickGoogleDefaultVoice(targetLang: string, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const wantHi = targetLang.toLowerCase().startsWith('hi');
  const ok = (v: SpeechSynthesisVoice) => !isLikelyMale(v);

  if (wantHi) {
    const googleHindi = voices.find((v) => {
      if (!ok(v)) return false;
      const l = voiceLabel(v);
      return (
        (l.includes('google') && (l.includes('हिंदी') || l.includes('हिन्दी') || /\bhindi\b/.test(l))) ||
        l.includes('google hindi')
      );
    });
    if (googleHindi) return googleHindi;
    return null;
  }

  const googleEnIndiaOrFemale = voices.find((v) => {
    if (!ok(v)) return false;
    const l = voiceLabel(v);
    if (!l.includes('google') || !l.includes('english')) return false;
    if (l.includes('male')) return false;
    return (
      l.includes('india') ||
      l.includes('(india)') ||
      l.includes('female') ||
      l.includes('en-in') ||
      l.includes('en_in')
    );
  });
  if (googleEnIndiaOrFemale) return googleEnIndiaOrFemale;

  const googleEnFemaleLoose = voices.find((v) => {
    if (!ok(v)) return false;
    const l = voiceLabel(v);
    return l.includes('google') && l.includes('english') && l.includes('female');
  });
  return googleEnFemaleLoose ?? null;
}

/**
 * Resolves when `speechSynthesis.getVoices()` is populated (Chromium loads voices asynchronously).
 */
export function waitForVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  if (!synth) {
    return Promise.resolve([]);
  }
  const immediate = synth.getVoices();
  if (immediate.length > 0) {
    return Promise.resolve(immediate);
  }
  return new Promise((resolve) => {
    let finished = false;
    const finish = (voices: SpeechSynthesisVoice[]) => {
      if (finished) return;
      finished = true;
      synth.removeEventListener('voiceschanged', onVoices);
      window.clearTimeout(timeoutId);
      resolve(voices);
    };
    const tryVoices = () => {
      const voices = synth.getVoices();
      if (voices.length > 0) finish(voices);
    };
    const onVoices = () => tryVoices();
    const timeoutId = window.setTimeout(() => finish(synth.getVoices()), 4000);
    synth.addEventListener('voiceschanged', onVoices);
    void synth.getVoices();
    requestAnimationFrame(() => tryVoices());
  });
}

/**
 * Picks a likely-female voice for the given BCP-47 tag (e.g. en-IN, hi-IN).
 * Defaults: **iOS native** → Apple Veena (English) / Lekha (Hindi). **Android & web** → Google Hindi / Google English (India) female.
 * Falls back to scored hints (Heera, Veena-like URIs, …) if tier-1 voices are missing.
 */
export function pickFemaleVoice(targetLang: string, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  if (isNativeIos()) {
    const apple = pickAppleDefaultVoice(targetLang, voices);
    if (apple) return apple;
  } else {
    const google = pickGoogleDefaultVoice(targetLang, voices);
    if (google) return google;
  }

  const primary = voices.filter((v) => langMatchesTarget(v.lang, targetLang));
  const pool = primary.length > 0 ? primary : voices;

  const sorted = [...pool].sort((a, b) => preferenceScore(b, targetLang) - preferenceScore(a, targetLang));
  const top = sorted[0]!;
  if (preferenceScore(top, targetLang) > 0) return top;

  const bestGlobal = [...voices].sort((a, b) => preferenceScore(b, targetLang) - preferenceScore(a, targetLang))[0]!;
  if (preferenceScore(bestGlobal, targetLang) > 0) return bestGlobal;

  const nonMale = sorted.find((v) => !isLikelyMale(v));
  return nonMale ?? top;
}
