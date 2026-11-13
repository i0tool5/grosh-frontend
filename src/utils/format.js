const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function parseDate(dateString) {
  if (!dateString) return null;
  // Append a time part so the date is parsed as local time, not UTC.
  const date = new Date(`${dateString}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(dateString) {
  const date = parseDate(dateString);
  return date ? date.toLocaleDateString() : (dateString || '');
}

export function formatFullDate(dateString) {
  const date = parseDate(dateString);
  if (!date) return dateString || '';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeDate(dateString) {
  const date = parseDate(dateString);
  if (!date) return dateString || '';

  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.round((startOfToday - date) / 86400000);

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
