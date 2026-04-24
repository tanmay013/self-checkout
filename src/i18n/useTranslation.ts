import { useCallback } from 'react';
import { useLocaleStore, type AppLocale } from '../store/useLocaleStore';
import { translate, type MessageKey } from './messages';

export function useTranslation() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);

  const t = useCallback(
    (key: MessageKey, params?: Record<string, string | number>) =>
      translate(locale, key, params),
    [locale]
  );

  return { t, locale, setLocale } as const;
}

export type { AppLocale, MessageKey };
