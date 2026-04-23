const formatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number): string {
  return formatter.format(Math.round(amount));
}

const CURRENCY_LOCALES: Record<string, string> = {
  INR: 'en-IN',
  SGD: 'en-SG',
  USD: 'en-US',
  AED: 'en-AE',
  MYR: 'en-MY',
  PHP: 'en-PH',
  IDR: 'id-ID',
  THB: 'en-TH',
  EUR: 'en-IE',
  GBP: 'en-GB',
};

/** Format a money amount using any ISO currency code (falls back to code + number). */
export function formatMoney(amount: number, currencyCode = 'INR'): string {
  const code = (currencyCode || 'INR').toUpperCase();
  const locale = CURRENCY_LOCALES[code] ?? 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: Math.round(amount) === amount ? 0 : 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString(locale)}`;
  }
}
