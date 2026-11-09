export function formatDate(dateString) {
  if (!dateString) return '';
  // Append a time part so the date is parsed as local time, not UTC.
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString();
}

export function formatAmount(amount) {
  const value = Number(amount);
  if (Number.isNaN(value)) return String(amount);
  return value.toLocaleString();
}
