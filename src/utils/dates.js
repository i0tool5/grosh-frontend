export function pad(value) {
  return String(value).padStart(2, '0');
}

export function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(left, right) {
  return left.getTime() === right.getTime();
}

export function parseDayValue(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toIsoDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayIso(now = new Date()) {
  return toIsoDate(startOfDay(now));
}

export function currentMonthValue(now = new Date()) {
  const today = startOfDay(now);
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}`;
}

export function currentYearValue(now = new Date()) {
  return String(startOfDay(now).getFullYear());
}
