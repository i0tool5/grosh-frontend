import { ApiError, apiFetch } from '@/utils/api';

export const PERIOD_KINDS = [
  { key: 'day', label: 'Day' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
});

const shortDateYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const longDate = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const monthYear = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

function pad(value) {
  return String(value).padStart(2, '0');
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(left, right) {
  return left.getTime() === right.getTime();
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

export function defaultPeriodSelection(now = new Date()) {
  return {
    day: todayIso(now),
    month: currentMonthValue(now),
    year: currentYearValue(now),
  };
}

function parseDayValue(value, fallback) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }
  return startOfDay(fallback);
}

function parseMonthValue(value, fallback) {
  if (typeof value === 'string' && /^\d{4}-\d{2}$/.test(value)) {
    const [year, month] = value.split('-').map(Number);
    if (month >= 1 && month <= 12) {
      return { year, month: month - 1 };
    }
  }
  const today = startOfDay(fallback);
  return { year: today.getFullYear(), month: today.getMonth() };
}

function parseYearValue(value, fallback) {
  const year = Number(value);
  if (Number.isInteger(year) && year >= 1970 && year <= 2100) {
    return year;
  }
  return startOfDay(fallback).getFullYear();
}

export function getPeriodRange(kind, value, now = new Date()) {
  const today = startOfDay(now);

  if (kind === 'day') {
    const date = parseDayValue(value, today);
    return { kind, from: date, to: date };
  }

  if (kind === 'month') {
    const { year, month } = parseMonthValue(value, today);
    const from = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0);
    return { kind, from, to: end > today ? today : end };
  }

  const year = parseYearValue(value, today);
  const from = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  return { kind, from, to: end > today ? today : end };
}

export function stepPeriodValue(kind, value, direction, now = new Date()) {
  if (kind === 'day') {
    const date = parseDayValue(value, startOfDay(now));
    date.setDate(date.getDate() + direction);
    return toIsoDate(date);
  }

  if (kind === 'month') {
    const { year, month } = parseMonthValue(value, now);
    const next = new Date(year, month + direction, 1);
    return `${next.getFullYear()}-${pad(next.getMonth() + 1)}`;
  }

  return String(parseYearValue(value, now) + direction);
}

export function periodValueMax(kind, now = new Date()) {
  if (kind === 'day') {
    return todayIso(now);
  }
  if (kind === 'month') {
    return currentMonthValue(now);
  }
  return currentYearValue(now);
}

export function isCurrentPeriod(kind, value, now = new Date()) {
  return value === periodValueMax(kind, now);
}

export function formatPeriodRange(range) {
  if (!range?.from || !range?.to) {
    return '';
  }

  if (isSameDay(range.from, range.to)) {
    return shortDateYear.format(range.from);
  }

  return `${shortDate.format(range.from)} – ${shortDateYear.format(range.to)}`;
}

export function formatPeriodLabel(kind, value, now = new Date()) {
  const today = startOfDay(now);

  if (kind === 'day') {
    const date = parseDayValue(value, today);
    if (isSameDay(date, today)) {
      return 'today';
    }
    if (isSameDay(date, new Date(today.getTime() - 24 * 60 * 60 * 1000))) {
      return 'yesterday';
    }
    return longDate.format(date);
  }

  if (kind === 'month') {
    const { year, month } = parseMonthValue(value, today);
    if (year === today.getFullYear() && month === today.getMonth()) {
      return 'this month';
    }
    return monthYear.format(new Date(year, month, 1));
  }

  const year = parseYearValue(value, today);
  return year === today.getFullYear() ? 'this year' : String(year);
}

export function formatComparisonLabel(kind, value, now = new Date()) {
  return formatPeriodLabel(kind, stepPeriodValue(kind, value, -1, now), now);
}

export async function fetchSpendingStats({ from, to, groupBy } = {}) {
  const params = new URLSearchParams();
  if (from) {
    params.set('from', toIsoDate(from));
  }
  if (to) {
    params.set('to', toIsoDate(to));
  }
  if (groupBy) {
    params.set('group_by', groupBy);
  }

  const query = params.toString();
  const data = await apiFetch(`/spendings/stats${query ? `?${query}` : ''}`);

  if (!data || !Array.isArray(data.result)) {
    throw new ApiError('Server returned an unexpected response');
  }

  return data.result;
}

export function sumStats(rows) {
  return rows.reduce((total, row) => total + (Number(row?.sum) || 0), 0);
}

export async function fetchTotalSpent() {
  const rows = await fetchSpendingStats();
  return sumStats(rows);
}