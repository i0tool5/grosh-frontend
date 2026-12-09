<script setup>
import {
  computed,
  onMounted,
  ref,
  watch,
} from 'vue';
import { useRouter } from 'vue-router';

import { apiFetch, handleApiError } from '@/utils/api';
import { useStaleRequest } from '@/composables/useStaleRequest';
import { entryTypeLabel } from '@/utils/entryVisuals';
import { formatAmount } from '@/utils/format';
import {
  PERIOD_KINDS,
  defaultPeriodSelection,
  fetchSpendingStats,
  formatComparisonLabel,
  formatPeriodLabel,
  formatPeriodRange,
  getPeriodRange,
  periodValueMax,
  stepPeriodValue,
  sumStats,
} from '@/utils/spendingStats';
import AppIcon from '@/components/AppIcon.vue';

const router = useRouter();

const CARD_META = [
  {
    kind: 'day',
    label: 'Day',
    icon: 'zap',
    accent: 'var(--mint)',
  },
  {
    kind: 'month',
    label: 'Month',
    icon: 'wallet',
    accent: 'var(--coral)',
  },
  {
    kind: 'year',
    label: 'Year',
    icon: 'trend',
    accent: 'var(--gold)',
  },
];

const DONUT_RADIUS = 78;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;
const DONUT_PALETTE = [
  '#5B8DEF',
  '#3BE3A2',
  '#9D7BFF',
  '#F2C14E',
  '#FF9F45',
  '#C9D64F',
  '#FF6B7A',
  '#4DD6D2',
  '#E85FD0',
];

const now = new Date();

const selection = ref(defaultPeriodSelection(now));
const YEAR_OPTIONS = Array.from(
  { length: now.getFullYear() - 1969 },
  (_, index) => String(now.getFullYear() - index),
);

const totals = ref({});
const totalsLoading = ref(false);
const totalsError = ref('');

const breakdownKind = ref('month');
const breakdownRows = ref([]);
const breakdownLoading = ref(false);
const breakdownError = ref('');

const totalsRequests = useStaleRequest();
const breakdownRequests = useStaleRequest();

const hasTotals = computed(() => Object.keys(totals.value).length > 0);

const cards = computed(() => CARD_META.map((meta) => {
  const value = Number(totals.value[meta.kind]?.value) || 0;
  const previous = Number(totals.value[meta.kind]?.previous) || 0;
  const range = getPeriodRange(meta.kind, selection.value[meta.kind], now);
  const scale = Math.max(value, previous);

  return {
    ...meta,
    value,
    rangeLabel: formatPeriodRange(range),
    compareLabel: formatComparisonLabel(meta.kind, selection.value[meta.kind], now),
    delta: previous > 0 ? Math.round(((value - previous) / previous) * 100) : null,
    barPercent: scale > 0 ? Math.max(3, Math.min(100, (value / scale) * 100)) : 0,
    max: periodValueMax(meta.kind, now),
  };
}));

const breakdownRange = computed(() => getPeriodRange(
  breakdownKind.value,
  selection.value[breakdownKind.value],
  now,
));
const breakdownRangeLabel = computed(() => formatPeriodRange(breakdownRange.value));
const breakdownPeriodLabel = computed(() => formatPeriodLabel(
  breakdownKind.value,
  selection.value[breakdownKind.value],
  now,
));

const breakdownTotal = computed(() => breakdownRows.value.reduce(
  (total, row) => total + row.amount,
  0,
));

const breakdownSegments = computed(() => {
  let offset = 0;

  return breakdownRows.value.map((row) => {
    const fraction = breakdownTotal.value > 0 ? row.amount / breakdownTotal.value : 0;
    const gap = breakdownRows.value.length > 1 ? 3 : 0;
    const length = Math.max(fraction * DONUT_CIRCUMFERENCE - gap, 0.5);
    const segment = {
      ...row,
      percent: Math.round(fraction * 100),
      dasharray: `${length.toFixed(2)} ${(DONUT_CIRCUMFERENCE - length).toFixed(2)}`,
      dashoffset: (-offset).toFixed(2),
    };

    offset += fraction * DONUT_CIRCUMFERENCE;
    return segment;
  });
});

const donutTotalLabel = computed(() => formatAmount(breakdownTotal.value));

const donutTotalFontSize = computed(() => {
  const length = donutTotalLabel.value.length;
  if (length <= 11) {
    return 19;
  }
  if (length <= 14) {
    return 15.5;
  }
  if (length <= 17) {
    return 13.5;
  }
  return 12;
});

const topTypeLabel = computed(() => {
  const [top] = breakdownRows.value;
  if (!top) {
    return '';
  }
  const percent = breakdownTotal.value > 0
    ? Math.round((top.amount / breakdownTotal.value) * 100)
    : 0;
  return `Top: ${top.label} · ${percent}%`;
});

function handleRequestError(error, target) {
  const message = handleApiError(router, error, target === 'totals'
    ? 'Could not load spending totals.'
    : 'Could not load the type breakdown.');

  if (!message) {
    return;
  }

  if (target === 'totals') {
    totalsError.value = message;
  } else {
    breakdownError.value = message;
  }
}

async function loadTotals() {
  const request = totalsRequests.begin();
  totalsLoading.value = true;
  totalsError.value = '';

  try {
    const results = await Promise.all(CARD_META.map(async (meta) => {
      const range = getPeriodRange(meta.kind, selection.value[meta.kind], now);
      const previousValue = stepPeriodValue(meta.kind, selection.value[meta.kind], -1, now);
      const previousRange = getPeriodRange(meta.kind, previousValue, now);

      const [rows, previousRows] = await Promise.all([
        fetchSpendingStats(range),
        fetchSpendingStats(previousRange),
      ]);

      return [meta.kind, { value: sumStats(rows), previous: sumStats(previousRows) }];
    }));

    if (totalsRequests.isStale(request)) {
      return;
    }

    totals.value = Object.fromEntries(results);
  } catch (error) {
    if (!totalsRequests.isStale(request)) {
      handleRequestError(error, 'totals');
    }
  } finally {
    if (!totalsRequests.isStale(request)) {
      totalsLoading.value = false;
    }
  }
}

function buildBreakdownRows(rows) {
  const byType = new Map();

  for (const row of rows) {
    const label = entryTypeLabel({ type: row?.spending_type });
    const amount = Number(row?.sum) || 0;
    byType.set(label, (byType.get(label) || 0) + amount);
  }

  const sorted = [...byType.entries()]
    .filter(([, amount]) => amount > 0)
    .sort((left, right) => right[1] - left[1]);

  const visible = sorted.slice(0, 7);
  const rest = sorted.slice(7).reduce((total, [, amount]) => total + amount, 0);

  const result = visible.map(([label, amount], index) => ({
    label,
    amount,
    color: DONUT_PALETTE[index % DONUT_PALETTE.length],
  }));

  if (rest > 0) {
    result.push({
      label: 'Other',
      amount: rest,
      color: '#5E7168',
    });
  }

  return result;
}

async function loadBreakdown() {
  const request = breakdownRequests.begin();
  breakdownLoading.value = true;
  breakdownError.value = '';

  try {
    const rows = await fetchSpendingStats({
      ...breakdownRange.value,
      groupBy: 'type',
    });

    if (breakdownRequests.isStale(request)) {
      return;
    }

    breakdownRows.value = buildBreakdownRows(rows);
  } catch (error) {
    if (!breakdownRequests.isStale(request)) {
      handleRequestError(error, 'breakdown');
    }
  } finally {
    if (!breakdownRequests.isStale(request)) {
      breakdownLoading.value = false;
    }
  }
}

function refresh() {
  loadTotals();
  loadBreakdown();
}

watch(breakdownKind, loadBreakdown);

watch(
  () => selection.value[breakdownKind.value],
  loadBreakdown,
);

watch(selection, loadTotals, { deep: true });

onMounted(refresh);

defineExpose({ refresh });
</script>

<template>
  <section class="overview" aria-label="Spending overview">
    <div class="overview-head">
      <div>
        <h2>Spending pulse</h2>
        <p>Pick the day, month, or year you want to look at.</p>
      </div>

      <span v-if="totalsLoading" class="live-chip">
        <span class="spinner sm" />
        Syncing
      </span>
      <span v-else class="live-chip">
        <i class="live-dot" />
        Live totals
      </span>
    </div>

    <div v-if="totalsError" class="dash-error">
      <AppIcon name="alert" :size="15" />
      <span>{{ totalsError }}</span>
      <button type="button" @click="loadTotals">Retry</button>
    </div>

    <div class="stat-grid">
      <article
        v-for="card in cards"
        :key="card.kind"
        class="card stat-card"
        :style="{ '--accent': card.accent }"
      >
        <div class="stat-top">
          <span class="stat-tile">
            <AppIcon :name="card.icon" :size="16" />
          </span>
          <span class="overline">{{ card.label }}</span>
          <span
            v-if="card.delta !== null"
            class="delta"
            :class="card.delta > 0 ? 'bad' : card.delta < 0 ? 'good' : 'flat'"
            :title="`vs ${card.compareLabel}`"
          >
            <AppIcon
              :name="card.delta > 0 ? 'arrowUpRight' : card.delta < 0 ? 'arrowDownRight' : 'minus'"
              :size="11"
            />
            {{ Math.abs(card.delta) }}%
          </span>
        </div>

        <div class="stat-value mono">
          <span v-if="totalsLoading && !hasTotals" class="sk sk-value" />
          <template v-else>{{ formatAmount(card.value) }}</template>
        </div>

        <div class="stat-foot">
          <label class="period-picker">
            <input
              v-if="card.kind === 'day'"
              v-model="selection.day"
              type="date"
              :max="card.max"
              aria-label="Pick a day"
            >
            <input
              v-else-if="card.kind === 'month'"
              v-model="selection.month"
              type="month"
              :max="card.max"
              aria-label="Pick a month"
            >
            <select
              v-else
              v-model="selection.year"
              aria-label="Pick a year"
            >
              <option v-for="year in YEAR_OPTIONS" :key="year" :value="year">
                {{ year }}
              </option>
            </select>
          </label>
          <span class="stat-range">{{ card.rangeLabel }}</span>
        </div>

        <div class="pulse-bar" :title="`${card.label}: ${formatAmount(card.value)}`">
          <i :style="{ width: `${card.barPercent}%` }" />
        </div>
      </article>
    </div>

    <div class="card breakdown-card">
      <div class="card-head">
        <div>
          <h3>Spent by type</h3>
          <p>{{ breakdownLoading ? 'Crunching the ledger…' : topTypeLabel || 'Spending by category' }}</p>
        </div>

        <div class="select-wrap">
          <select v-model="breakdownKind" aria-label="Period for spending by type">
            <option v-for="kind in PERIOD_KINDS" :key="kind.key" :value="kind.key">
              {{ kind.label }}
            </option>
          </select>
        </div>
      </div>

      <div class="breakdown-body">
        <div class="donut-wrap">
          <div v-if="breakdownLoading && !breakdownRows.length" class="donut-loading">
            <span class="spinner" />
          </div>

          <svg
            v-else
            class="donut"
            viewBox="0 0 220 220"
            role="img"
            :aria-label="`Spending by type for ${breakdownRangeLabel}`"
          >
            <g transform="rotate(-90 110 110)">
              <circle
                v-if="!breakdownSegments.length"
                cx="110"
                cy="110"
                :r="DONUT_RADIUS"
                fill="none"
                stroke="var(--line)"
                stroke-width="24"
                stroke-dasharray="4 7"
              />
              <circle
                v-for="segment in breakdownSegments"
                :key="segment.label"
                class="donut-seg"
                cx="110"
                cy="110"
                :r="DONUT_RADIUS"
                fill="none"
                :stroke="segment.color"
                stroke-width="24"
                :stroke-dasharray="segment.dasharray"
                :stroke-dashoffset="segment.dashoffset"
              >
                <title>{{ segment.label }} · {{ formatAmount(segment.amount) }}</title>
              </circle>
            </g>

            <text
              x="110"
              y="105"
              class="donut-total"
              :style="{ fontSize: `${donutTotalFontSize}px` }"
            >{{ donutTotalLabel }}</text>
            <text x="110" y="123" class="donut-label">spent · {{ breakdownPeriodLabel }}</text>
            <text x="110" y="139" class="donut-range">{{ breakdownRangeLabel }}</text>
          </svg>
        </div>

        <div class="breakdown-legend">
          <div v-if="breakdownError" class="legend-message">
            <AppIcon name="alert" :size="15" />
            <span>{{ breakdownError }}</span>
            <button type="button" @click="loadBreakdown">Retry</button>
          </div>

          <template v-else-if="breakdownLoading && !breakdownRows.length">
            <div v-for="row in 4" :key="`legend-sk-${row}`" class="legend-row is-skeleton">
              <span class="sk sk-dot" />
              <span class="sk sk-name" />
              <span class="sk sk-amount" />
            </div>
          </template>

          <div v-else-if="!breakdownRows.length" class="legend-message">
            <AppIcon name="wallet" :size="15" />
            <span>No spending recorded for this period.</span>
          </div>

          <template v-else>
            <div
              v-for="segment in breakdownSegments"
              :key="segment.label"
              class="legend-row"
            >
              <span class="legend-dot" :style="{ background: segment.color }" />
              <span class="legend-name">{{ segment.label }}</span>
              <span class="legend-pct mono">{{ segment.percent }}%</span>
              <span class="legend-amount mono">{{ formatAmount(segment.amount) }}</span>
            </div>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="css" scoped>
.overview {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 22px;
  animation: fade-up 0.5s 0.03s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.overview-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.overview-head h2 {
  margin: 0;
  font-family: var(--disp);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.overview-head p {
  margin: 3px 0 0;
  color: var(--mut);
  font-size: 12.5px;
}

.live-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 10px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surf);
  color: var(--dim);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 3px rgba(59, 227, 162, 0.12);
}

/* ---------- stat cards ---------- */

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.stat-card {
  padding: 15px 16px 12px;
  overflow: hidden;
  transition: border-color 0.18s, transform 0.18s;
}

.stat-card:hover {
  border-color: var(--line2);
  transform: translateY(-1px);
}

.stat-top {
  display: flex;
  align-items: center;
  gap: 9px;
}

.stat-tile {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
}

.stat-top .overline {
  min-width: 0;
  overflow: hidden;
  color: var(--dim);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delta {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 3px;
  margin-left: auto;
  padding: 2px 7px;
  border-radius: 20px;
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.delta.bad {
  border: 1px solid rgba(255, 107, 122, 0.25);
  background: rgba(255, 107, 122, 0.1);
  color: var(--coral);
}

.delta.good {
  border: 1px solid rgba(59, 227, 162, 0.25);
  background: rgba(59, 227, 162, 0.1);
  color: var(--mint);
}

.delta.flat {
  border: 1px solid var(--line);
  background: var(--surf3);
  color: var(--mut);
}

.stat-value {
  min-height: 36px;
  margin: 9px 0 2px;
  color: var(--ink);
  font-family: var(--disp);
  font-size: clamp(20px, 2vw, 25px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.stat-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 32px;
}

.period-picker {
  display: inline-flex;
  flex: none;
  align-items: center;
}

.period-picker input,
.period-picker select {
  height: 30px;
  max-width: 160px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surf2);
  color: var(--ink);
  font-family: var(--mono);
  font-size: 11.5px;
  cursor: pointer;
  transition: border-color 0.15s;
}

.period-picker input:hover,
.period-picker select:hover {
  border-color: var(--line2);
}

.period-picker input:focus-visible,
.period-picker select:focus-visible {
  border-color: rgba(59, 227, 162, 0.55);
  outline: none;
}

.stat-range {
  min-width: 0;
  overflow: hidden;
  color: var(--dim);
  font-size: 10.5px;
  text-align: right;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pulse-bar {
  height: 4px;
  margin-top: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--surf3);
}

.pulse-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--accent) 60%, transparent),
    var(--accent)
  );
  box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 45%, transparent);
  transition: width 0.6s cubic-bezier(0.3, 0.7, 0.2, 1);
}

/* ---------- breakdown ---------- */

.breakdown-card {
  padding: 17px 19px 18px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.card-head h3 {
  margin: 0;
  font-family: var(--disp);
  font-size: 15.5px;
  font-weight: 600;
}

.card-head p {
  margin: 2px 0 0;
  color: var(--mut);
  font-size: 12px;
}

.breakdown-body {
  display: grid;
  grid-template-columns: minmax(210px, 290px) minmax(0, 1fr);
  gap: 30px;
  align-items: center;
  margin-top: 8px;
}

.donut-wrap {
  position: relative;
  display: flex;
  justify-content: center;
  padding: 8px 0 2px;
}

.donut {
  width: min(240px, 100%);
  height: auto;
  overflow: visible;
}

.donut-seg {
  cursor: default;
  transition: stroke-width 0.18s, opacity 0.18s;
}

.donut-seg:hover {
  stroke-width: 28;
}

.donut-total {
  fill: var(--ink);
  font-family: var(--mono);
  font-size: 19px;
  font-weight: 600;
  text-anchor: middle;
}

.donut-label {
  fill: var(--dim);
  font-family: var(--body);
  font-size: 10.5px;
  text-anchor: middle;
}

.donut-range {
  fill: var(--dim);
  font-family: var(--mono);
  font-size: 9px;
  text-anchor: middle;
  opacity: 0.8;
}

.donut-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(240px, 100%);
  aspect-ratio: 1;
}

.breakdown-legend {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.legend-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 9px;
  border-radius: 9px;
  font-size: 12.5px;
  transition: background 0.13s;
}

.legend-row:not(.is-skeleton):hover {
  background: var(--surf3);
}

.legend-dot {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 3px;
  box-shadow: 0 0 10px color-mix(in srgb, currentColor 30%, transparent);
}

.legend-name {
  min-width: 0;
  overflow: hidden;
  color: var(--ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend-pct {
  flex: none;
  width: 38px;
  color: var(--dim);
  font-size: 10.5px;
  text-align: right;
}

.legend-amount {
  flex: none;
  margin-left: auto;
  color: var(--mut);
  font-size: 12px;
  font-weight: 600;
}

.legend-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 6px;
  color: var(--mut);
  font-size: 12.5px;
}

.legend-message button,
.dash-error button {
  margin-left: auto;
  color: var(--mint);
  font-size: 11.5px;
  font-weight: 600;
}

/* ---------- errors / skeletons ---------- */

.dash-error {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 13px;
  border: 1px solid rgba(255, 107, 122, 0.28);
  border-radius: 11px;
  background: rgba(255, 107, 122, 0.07);
  color: var(--coral);
  font-size: 12.5px;
}

.sk {
  display: block;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--surf2), var(--surf3), var(--surf2));
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.sk-value {
  width: 58%;
  height: 22px;
  margin: 4px 0;
}

.sk-dot {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 3px;
}

.sk-name {
  width: 34%;
  height: 11px;
}

.sk-amount {
  width: 64px;
  height: 11px;
  margin-left: auto;
}

@keyframes shimmer {
  to { background-position: -200% 0; }
}

/* ---------- responsive ---------- */

@media (max-width: 1060px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .breakdown-body {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }
}

@media (max-width: 640px) {
  .stat-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .stat-value {
    font-size: 24px;
  }

  .stat-foot {
    flex-wrap: wrap;
  }

  .stat-range {
    text-align: left;
  }
}
</style>
