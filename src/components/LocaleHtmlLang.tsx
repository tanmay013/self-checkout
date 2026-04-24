import { useEffect } from 'react';
import { useLocaleStore } from '../store/useLocaleStore';

/** Syncs document lang/dir for accessibility when the kiosk language changes. */
export function LocaleHtmlLang() {
  const locale = useLocaleStore((s) => s.locale);

  useEffect(() => {
    document.documentElement.lang = locale === 'hi' ? 'hi' : 'en';
    document.documentElement.dir = 'ltr';
  }, [locale]);

  return null;
}
