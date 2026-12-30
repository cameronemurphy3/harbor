export function formatCurrency(
  value: number,
  opts?: { compact?: boolean; currencyCode?: string },
): string {
  const safe = Number.isFinite(value) ? value : 0;
  const currency = opts?.currencyCode || 'USD';
  try {
    if (opts?.compact && Math.abs(safe) >= 1000) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        notation: 'compact',
        maximumFractionDigits: Math.abs(safe) >= 100000 ? 0 : 1,
      }).format(safe);
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(Math.round(safe));
  } catch {
    const rounded = Math.round(safe).toLocaleString('en-US');
    return `${currency} ${rounded}`;
  }
}

export function formatPct(value: number, digits = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(digits)}%`;
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
