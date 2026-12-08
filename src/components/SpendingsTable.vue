<script setup>
import {
  computed,
  nextTick,
  ref,
  useTemplateRef,
  watch,
} from 'vue';

import AppIcon from '@/components/AppIcon.vue';
import {
  entryTags,
  entryTypeLabel,
  entryVisual,
} from '@/utils/entryVisuals';
import {
  formatFullDate,
  formatRelativeDate,
  formatSpendingAmount,
} from '@/utils/format';

const props = defineProps({
  entries: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  hasMore: {
    type: Boolean,
    default: false,
  },
  total: {
    type: Number,
    default: 0,
  },
  search: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['add', 'edit', 'delete', 'load-more', 'clear-search']);

const tableBody = useTemplateRef('spendings-body');

const filterType = ref('all');
const filterTag = ref('all');
const filterPeriod = ref('all');
const sortKey = ref('date');
const sortDir = ref('desc');

const initialLoading = computed(() => props.loading && props.entries.length === 0);

const typeOptions = computed(() => {
  const types = new Set(
    props.entries.map((entry) => entryTypeLabel(entry)),
  );
  return [...types].sort((a, b) => a.localeCompare(b));
});

const tagOptions = computed(() => {
  const tags = new Set(
    props.entries.flatMap((entry) => entryTags(entry)),
  );
  return [...tags].sort((a, b) => a.localeCompare(b));
});

watch(typeOptions, (types) => {
  if (filterType.value !== 'all' && !types.includes(filterType.value)) {
    filterType.value = 'all';
  }
});

watch(tagOptions, (tags) => {
  if (filterTag.value !== 'all' && !tags.includes(filterTag.value)) {
    filterTag.value = 'all';
  }
});

const hasSearch = computed(() => Boolean(props.search.trim()));

const filtersActive = computed(
  () => filterType.value !== 'all'
    || filterTag.value !== 'all'
    || filterPeriod.value !== 'all'
    || hasSearch.value,
);

function inPeriod(dateString) {
  if (filterPeriod.value === 'all') {
    return true;
  }
  if (!dateString) {
    return false;
  }

  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  if (filterPeriod.value === 'this') {
    return date >= startOfMonth && date <= startOfToday;
  }
  if (filterPeriod.value === 'last') {
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return date >= startOfLastMonth && date < startOfMonth;
  }
  if (filterPeriod.value === 'quarter') {
    const startOfQuarter = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    return date >= startOfQuarter && date <= startOfToday;
  }
  if (filterPeriod.value === 'year') {
    return date.getFullYear() === now.getFullYear();
  }
  return true;
}

function compareEntries(a, b) {
  const direction = sortDir.value === 'asc' ? 1 : -1;
  let result = 0;

  if (sortKey.value === 'amount') {
    result = Number(a.amount) - Number(b.amount);
  } else if (sortKey.value === 'description') {
    const left = String(a.description || entryTypeLabel(a));
    const right = String(b.description || entryTypeLabel(b));
    result = left.localeCompare(right);
  } else {
    result = String(a.date || '').localeCompare(String(b.date || ''));
  }

  return result * direction;
}

const filteredEntries = computed(() => {
  const matches = props.entries.filter((entry) => {
    if (filterType.value !== 'all' && entryTypeLabel(entry) !== filterType.value) {
      return false;
    }
    if (filterTag.value !== 'all' && !entryTags(entry).includes(filterTag.value)) {
      return false;
    }
    if (!inPeriod(entry.date)) {
      return false;
    }
    return true;
  });

  return [...matches].sort(compareEntries);
});

const displayRows = computed(() => filteredEntries.value.map((entry, index) => ({
  ...entry,
  position: index + 1,
  visual: entryVisual(entry),
  typeLabel: entryTypeLabel(entry),
  tags: entryTags(entry),
})));

const filteredTotal = computed(() => filteredEntries.value.reduce(
  (sum, entry) => sum + (Number(entry.amount) || 0),
  0,
));

function toggleSort(key) {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
    return;
  }
  sortKey.value = key;
  sortDir.value = key === 'date' ? 'desc' : 'asc';
}

function ariaSort(key) {
  if (sortKey.value !== key) {
    return 'none';
  }
  return sortDir.value === 'asc' ? 'ascending' : 'descending';
}

function clearFilters() {
  filterType.value = 'all';
  filterTag.value = 'all';
  filterPeriod.value = 'all';
}

function clearSearch() {
  emit('clear-search');
}

function resetAll() {
  filterType.value = 'all';
  filterTag.value = 'all';
  filterPeriod.value = 'all';
  emit('clear-search');
}

watch(
  () => props.entries.length,
  async (newLength, oldLength) => {
    if (oldLength === 0 || newLength <= oldLength) {
      return;
    }
    await nextTick();
    tableBody.value?.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
);
</script>

<template>
  <div class="spendings">
    <div class="toolbar">
      <div class="select-wrap">
        <select v-model="filterType" aria-label="Filter by type">
          <option value="all">All types</option>
          <option v-for="type in typeOptions" :key="type" :value="type">{{ type }}</option>
        </select>
      </div>

      <div class="select-wrap">
        <select v-model="filterTag" aria-label="Filter by tag">
          <option value="all">All tags</option>
          <option v-for="tag in tagOptions" :key="tag" :value="tag">#{{ tag }}</option>
        </select>
      </div>

      <div class="select-wrap">
        <select v-model="filterPeriod" aria-label="Filter by period">
          <option value="all">All time</option>
          <option value="this">This month</option>
          <option value="last">Last month</option>
          <option value="quarter">Last 3 months</option>
          <option value="year">This year</option>
        </select>
      </div>

      <button v-if="hasSearch" class="clear-filters clear-search" @click="clearSearch">
        <AppIcon name="x" :size="12" />
        Clear search
      </button>

      <button v-if="filtersActive" class="clear-filters" @click="clearFilters">
        <AppIcon name="x" :size="12" />
        Clear filters
      </button>

      <span class="toolbar-spacer" />
      <span class="toolbar-count mono">{{ filteredEntries.length }} shown</span>
    </div>

    <div class="card table-card">
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th class="c-index">№</th>
              <th class="c-date" :aria-sort="ariaSort('date')">
                <button class="sort-btn" @click="toggleSort('date')">
                  Date
                  <span class="arr" :class="{ on: sortKey === 'date', up: sortDir === 'asc' }">▼</span>
                </button>
              </th>
              <th :aria-sort="ariaSort('description')">
                <button class="sort-btn" @click="toggleSort('description')">
                  Description
                  <span class="arr" :class="{ on: sortKey === 'description', up: sortDir === 'asc' }">▼</span>
                </button>
              </th>
              <th class="c-type">Type</th>
              <th class="c-amt" :aria-sort="ariaSort('amount')">
                <button class="sort-btn amount-sort" @click="toggleSort('amount')">
                  Amount
                  <span class="arr" :class="{ on: sortKey === 'amount', up: sortDir === 'asc' }">▼</span>
                </button>
              </th>
              <th class="c-act"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>

          <tbody ref="spendings-body">
            <template v-if="initialLoading">
              <tr v-for="row in 7" :key="`skeleton-${row}`" class="skeleton-row">
                <td><span class="sk sk-xs" /></td>
                <td><span class="sk sk-sm" /></td>
                <td>
                  <div class="sk-desc">
                    <span class="sk sk-tile" />
                    <div class="sk-lines">
                      <span class="sk sk-md" />
                      <span class="sk sk-xs" />
                    </div>
                  </div>
                </td>
                <td><span class="sk sk-chip" /></td>
                <td><span class="sk sk-amount" /></td>
                <td />
              </tr>
            </template>

            <tr v-else-if="displayRows.length === 0" class="empty-row">
              <td colspan="6">
                <div class="empty-state">
                  <span class="empty-art">
                    <AppIcon :name="filtersActive ? 'search' : 'wallet'" :size="30" />
                  </span>
                  <h3>{{ filtersActive ? 'No matching spendings' : 'No spendings yet' }}</h3>
                  <p>
                    {{ filtersActive
                      ? 'Try loosening the filters — your records are hiding behind them.'
                      : 'Add your first spending and start building your ledger.' }}
                  </p>
                  <button v-if="filtersActive" class="tool-btn" @click="resetAll">
                    Clear filters
                  </button>
                  <button v-else class="primary-btn" @click="emit('add')">
                    <AppIcon name="plus" :size="16" />
                    Add spending
                  </button>
                </div>
              </td>
            </tr>

            <template v-else>
              <tr
                v-for="row in displayRows"
                :key="row.id"
                class="tx-row"
              >
                <td class="c-index">
                  <span class="row-index mono">{{ row.position }}</span>
                </td>

                <td class="c-date">
                  <span :title="formatFullDate(row.date)">{{ formatRelativeDate(row.date) }}</span>
                </td>

                <td>
                  <div class="desc-wrap">
                    <span class="tile" :style="{ '--c': row.visual.color }">
                      <AppIcon :name="row.visual.icon" :size="16" />
                    </span>
                    <div class="desc">
                      <div class="d-note">{{ row.description || row.typeLabel }}</div>
                      <div class="d-sub">
                        <span class="mobile-date">{{ formatRelativeDate(row.date) }}</span>
                        <span v-if="row.tags.length" class="mobile-sep">·</span>
                        <template v-if="row.tags.length">
                          <span v-for="tag in row.tags.slice(0, 3)" :key="tag" class="d-tag">#{{ tag }}</span>
                          <span v-if="row.tags.length > 3" class="d-more">+{{ row.tags.length - 3 }}</span>
                        </template>
                        <span v-else class="dim">No tags</span>
                      </div>
                    </div>
                  </div>
                </td>

                <td class="c-type">
                  <span class="cat-chip" :style="{ '--c': row.visual.color }">
                    <i />
                    {{ row.typeLabel }}
                  </span>
                </td>

                <td class="c-amt">
                  <span class="amount mono">{{ formatSpendingAmount(row.amount) }}</span>
                </td>

                <td class="c-act">
                  <button
                    class="row-act"
                    :aria-label="`Edit ${row.description || row.typeLabel}`"
                    title="Edit spending"
                    @click.stop="emit('edit', row)"
                  >
                    <AppIcon name="pen" :size="15" />
                  </button>
                  <button
                    class="row-act danger"
                    :aria-label="`Delete ${row.description || row.typeLabel}`"
                    title="Delete spending"
                    @click.stop="emit('delete', row)"
                  >
                    <AppIcon name="trash" :size="15" />
                  </button>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <div v-if="props.entries.length || props.loading" class="table-foot">
        <span class="foot-summary">
          <b>{{ filteredEntries.length }}</b>
          {{ filteredEntries.length === 1 ? 'record' : 'records' }} shown
          <span class="dot-sep">·</span>
          <b class="exp">{{ formatSpendingAmount(filteredTotal) }}</b>
        </span>

        <span class="foot-spacer" />

        <span class="pager">
          <span class="pager-info mono">{{ props.entries.length }} / {{ props.total }}</span>
          <button v-if="props.hasMore" class="load-more" :disabled="props.loading" @click="emit('load-more')">
            <span v-if="props.loading" class="spinner sm" />
            <template v-else>
              Load more
              <AppIcon name="chevronDown" :size="15" />
            </template>
          </button>
          <span v-else class="all-loaded">
            <AppIcon name="check" :size="13" />
            All loaded
          </span>
        </span>
      </div>
    </div>
  </div>
</template>

<style lang="css" scoped>
.spendings {
  animation: fade-up 0.5s 0.05s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

/* ---------- toolbar ---------- */

.toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.clear-filters {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 9px;
  border-radius: 8px;
  color: var(--mint);
  font-size: 11.5px;
  font-weight: 600;
  transition: 0.15s;
}

.clear-filters:hover {
  background: rgba(59, 227, 162, 0.09);
}

.toolbar-spacer {
  flex: 1;
}

.toolbar-count {
  color: var(--dim);
  font-size: 11.5px;
}

/* ---------- card / table ---------- */

.table-card {
  overflow: hidden;
}

.table-scroll {
  max-height: calc(100vh - 350px);
  overflow: auto;
}

table {
  width: 100%;
  min-width: 720px;
  border-collapse: collapse;
  table-layout: fixed;
}

thead {
  position: sticky;
  top: 0;
  z-index: 3;
  background: linear-gradient(180deg, #16201d, #121a18);
}

thead th {
  padding: 12px 10px;
  border-bottom: 1px solid var(--line);
  color: var(--dim);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-align: left;
  text-transform: uppercase;
  white-space: nowrap;
  user-select: none;
}

.sort-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  transition: color 0.13s;
}

.sort-btn:hover {
  color: var(--mut);
}

.arr {
  display: inline-block;
  font-size: 9px;
  opacity: 0;
  transition: opacity 0.13s, transform 0.13s;
}

.arr.on {
  opacity: 1;
}

.arr.up {
  transform: rotate(180deg);
}

th[aria-sort="ascending"] .sort-btn,
th[aria-sort="descending"] .sort-btn {
  color: var(--mint2);
}

.amount-sort {
  margin-left: auto;
}

tbody td {
  padding: 10px;
  border-bottom: 1px solid rgba(35, 48, 41, 0.55);
  vertical-align: middle;
}

tbody tr:last-child td {
  border-bottom: none;
}

.tx-row {
  cursor: default;
  transition: background 0.12s;
}

.tx-row:hover {
  background: rgba(28, 40, 36, 0.55);
}

.c-index {
  width: 48px;
  text-align: center;
}

.row-index {
  color: var(--dim);
  font-size: 10.5px;
}

.c-date {
  width: 108px;
  color: var(--mut);
  font-size: 12.5px;
  white-space: nowrap;
}

.c-type {
  width: 158px;
  white-space: nowrap;
}

.c-amt {
  width: 132px;
  text-align: right;
  white-space: nowrap;
}

.c-act {
  width: 92px;
  text-align: right;
  white-space: nowrap;
}

.row-act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--dim);
  opacity: 0;
  transition: 0.13s;
}

.tx-row:hover .row-act,
.tx-row:focus-within .row-act,
.row-act:focus-visible {
  opacity: 1;
}

.row-act + .row-act {
  margin-left: 6px;
}

.row-act:not(.danger):hover {
  border-color: rgba(59, 227, 162, 0.32);
  background: rgba(59, 227, 162, 0.1);
  color: var(--mint2);
}

.row-act.danger:hover {
  border-color: rgba(255, 107, 122, 0.32);
  background: rgba(255, 107, 122, 0.1);
  color: var(--coral);
}

.desc-wrap {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 220px;
}

.tile {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid color-mix(in srgb, var(--c) 26%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--c) 13%, transparent);
  color: var(--c);
}

.desc {
  min-width: 0;
}

.d-note {
  overflow: hidden;
  color: var(--ink);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.d-sub {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
  overflow: hidden;
  font-size: 11px;
  white-space: nowrap;
}

.d-tag {
  color: var(--dim);
}

.mobile-date,
.mobile-sep {
  display: none;
}

.d-more {
  color: var(--mint2);
  font-family: var(--mono);
  font-size: 10px;
}

.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 100%;
  padding: 3px 10px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--bg1);
  color: var(--mut);
  font-size: 12px;
  text-overflow: ellipsis;
}

.cat-chip i {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--c);
}

.amount {
  color: var(--coral);
  font-size: 13.5px;
  font-weight: 600;
}

/* ---------- skeleton ---------- */

.skeleton-row td {
  padding: 15px 10px;
}

.sk {
  display: block;
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, var(--surf2), var(--surf3), var(--surf2));
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.sk-xs { width: 34px; }
.sk-sm { width: 58px; }
.sk-md { width: 150px; }
.sk-chip { width: 88px; height: 22px; border-radius: 20px; }
.sk-amount { width: 72px; margin-left: auto; }
.sk-tile { flex: none; width: 36px; height: 36px; border-radius: 10px; }

.sk-desc {
  display: flex;
  align-items: center;
  gap: 11px;
}

.sk-lines {
  display: grid;
  gap: 7px;
}

.sk-lines .sk-xs {
  width: 80px;
}

@keyframes shimmer {
  to { background-position: -200% 0; }
}

/* ---------- empty ---------- */

.empty-row td {
  padding: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56px 20px;
  text-align: center;
}

.empty-art {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  border: 1px dashed var(--line2);
  border-radius: 22px;
  background: var(--surf3);
  color: var(--dim);
}

.empty-state h3 {
  margin: 14px 0 5px;
  font-family: var(--disp);
  font-size: 17px;
  font-weight: 600;
}

.empty-state p {
  max-width: 360px;
  margin: 0 0 18px;
  color: var(--mut);
  font-size: 13px;
}

/* ---------- footer ---------- */

.table-foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 12px 16px;
  border-top: 1px solid var(--line);
  color: var(--mut);
  font-size: 12px;
}

.foot-summary b {
  font-family: var(--mono);
  font-weight: 600;
}

.dot-sep {
  margin: 0 3px;
  color: var(--dim);
}

.foot-spacer {
  flex: 1;
}

.pager {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.pager-info {
  color: var(--dim);
  font-size: 11.5px;
}

.load-more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--bg1);
  color: var(--mint2);
  font-size: 12px;
  font-weight: 600;
  transition: 0.15s;
}

.load-more:hover:not(:disabled) {
  border-color: rgba(59, 227, 162, 0.38);
  background: var(--surf3);
}

.load-more:disabled {
  color: var(--dim);
  cursor: default;
}

.all-loaded {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--dim);
  font-size: 11.5px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 880px) {
  .c-index,
  .c-type {
    display: none;
  }

  table {
    min-width: 560px;
  }

  .amount-sort {
    margin-left: 0;
  }
}

@media (max-width: 700px) {
  .table-scroll {
    max-height: none;
  }

  table {
    min-width: 0;
  }

  .desc-wrap {
    min-width: 0;
  }

  .row-act {
    opacity: 1;
  }

  .c-date {
    width: 72px;
  }

  .c-amt {
    width: 96px;
  }

  .c-act {
    width: 68px;
  }

  .toolbar {
    gap: 8px;
  }

  .toolbar .select-wrap {
    flex: 1 1 0;
    min-width: 0;
  }

  .toolbar .select-wrap select {
    width: 100%;
    max-width: none;
  }

  .table-foot {
    gap: 8px;
  }

  .toolbar-count {
    display: none;
  }
}

@media (max-width: 560px) {
  .c-date {
    display: none;
  }

  .mobile-date,
  .mobile-sep {
    display: inline;
  }

  .mobile-date {
    color: var(--dim);
  }

  .mobile-sep {
    margin: 0 2px;
    color: var(--dim);
  }
}
</style>
