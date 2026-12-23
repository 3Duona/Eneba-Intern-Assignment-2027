const formatters = new Map<string, Intl.NumberFormat>();

function getFormatter(currency: string): Intl.NumberFormat {
  const key = currency.toUpperCase();
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: key,
    });
    formatters.set(key, formatter);
  }
  return formatter;
}

export function formatMoney(amountCents: number, currency = 'EUR'): string {
  return getFormatter(currency).format(amountCents / 100);
}

export function computeDiscountPercent(
  priceCents: number,
  listPriceCents?: number | null
): number | null {
  if (listPriceCents == null || listPriceCents <= 0 || priceCents >= listPriceCents) {
    return null;
  }
  return Math.round(((listPriceCents - priceCents) / listPriceCents) * 100);
}
