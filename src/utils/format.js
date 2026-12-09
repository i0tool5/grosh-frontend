import { parseDayValue, startOfDay } from '@/utils/dates';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function formatDate(dateString) {
  const date = parseDayValue(dateString);
  return date ? date.toLocaleDateString() : (dateString || '');
}

export function formatFullDate(dateString) {
  const date = parseDayValue(dateString);
  if (!date) return dateString || '';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeDate(dateString) {
  const date = parseDayValue(dateString);
  if (!date) return dateString || '';

  const today = startOfDay(new Date());
  const diff = Math.round((today - date) / 86400000);

  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff > 1 && diff < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
  });
}

export function formatAmount(amount) {
  const value = Number(amount);
  if (Number.isNaN(value)) return String(amount);
  return currencyFormatter.format(value);
}

export function formatSpendingAmount(amount) {
  const value = Number(amount);
  if (Number.isNaN(value)) return String(amount);
  return `\u2212${currencyFormatter.format(Math.abs(value))}`;
}
