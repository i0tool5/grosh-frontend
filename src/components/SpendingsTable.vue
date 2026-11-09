<script setup>
import { nextTick, useTemplateRef, watch } from 'vue';

import { formatAmount, formatDate } from '@/utils/format';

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
});

const emit = defineEmits(['delete', 'load-more']);

const spendings_table = useTemplateRef('spendings-table');

watch(
  () => props.entries.length,
  async (newLength, oldLength) => {
    if (oldLength === 0 || newLength <= oldLength) {
      return;
    }
    await nextTick();
    spendings_table.value?.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
);
</script>

<template>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th class="spending-index">№</th>
          <th class="col-date">Date</th>
          <th class="col-type">Type</th>
          <th class="col-tags">Tags</th>
          <th class="col-amount">Amount</th>
          <th>Description</th>
          <th class="col-actions"></th>
        </tr>
      </thead>
      <tbody ref="spendings-table">
        <tr v-if="!props.loading && props.entries.length === 0" class="empty-row">
          <td colspan="7">No spendings yet — add your first one!</td>
        </tr>
        <tr v-for="(entry, idx) in props.entries" :key="entry.id">
          <td>{{ idx + 1 }}</td>
          <td>{{ formatDate(entry.date) }}</td>
          <td>{{ entry.type }}</td>
          <td>{{ entry.tags.join(", ") }}</td>
          <td class="spending-amount">{{ formatAmount(entry.amount) }}</td>
          <td><div class="spending-description">{{ entry.description }}</div></td>
          <td>
            <button class="trash-can" aria-label="Delete spending" @click="emit('delete', entry)">
              <svg
                viewBox="0 0 1024 1024"
                class="icon"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg">
                  <path d="M891.985346 118.062169H132.453901c-21.242549 0 7.385285 95.748636 7.385285 95.748636l81.566801 673.649991c1.372006 11.37127 9.543635 22.025821 20.586238 24.967444 4.380181 1.174396 537.768122 0.324572 542.279361-0.849825 11.176732-2.941623 19.411842-12.746348 20.783848-24.184171l79.60606-673.583439c0.002048 0.001024 28.629881-95.748636 7.323852-95.748636z" fill="#27323A" />
                  <path d="M484.995025 613.806966v150.780424h-96.729519l-10.129297-150.780424zM332.384917 764.58739h-67.254932l-18.625498-150.780424h75.751132zM318.527653 558.053338h-78.886269l-19.345289-157.25138h87.64356zM484.995025 400.801958v157.25138H374.412338l-10.524517-157.25138zM659.701601 400.801958L649.177084 558.053338H540.748652V400.801958zM645.453213 613.806966l-10.133393 150.780424h-94.571168V613.806966zM691.204505 764.58739l10.129298-150.780424h79.476026L762.705489 764.58739zM705.057674 558.053338l10.587998-157.25138h90.783816l-18.887613 157.25138z" fill="#F4CE73" />
                  <path d="M882.18062 244.530437H142.355896c-36.960212 0-66.927288-29.967076-66.927288-66.927289s29.966052-66.927288 66.927288-66.927288h739.824724c36.960212 0 66.927288 29.966052 66.927288 66.927288-0.001024 36.961236-29.967076 66.927288-66.927288 66.927289z" fill="#27323A" />
                  <path d="M142.355896 194.335482c-9.215992 0-16.73131-7.516342-16.73131-16.73131s7.516342-16.73131 16.73131-16.73131h739.824724c9.215992 0 16.73131 7.516342 16.73131 16.73131s-7.516342 16.73131-16.73131 16.73131H142.355896z" fill="#79CCBF" />
                  <path d="M484.995025 227.799126v117.252276H360.096373l-7.873678-117.252276zM663.489977 345.051402H540.748652V227.799126h131.565169zM296.341082 227.799126l7.874702 117.252276H213.431968l-14.475691-117.252276zM813.161534 345.051402h-93.787896l7.873678-117.252276h100.032573z" fill="#FFFFFF" />
                </svg>
              </button>
            </td>
        </tr>
        <tr v-if="props.loading" class="empty-row">
          <td colspan="7"><div class="spinner" role="status" aria-label="Loading spendings"></div></td>
        </tr>
      </tbody>
    </table>
    <div class="load-more-row">
      <button v-if="props.hasMore" class="load-more" :disabled="props.loading" @click="emit('load-more')">
        <span>Load more</span>
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
          <defs>
            <path id="download-a" d="M4.29289322,1.70710678 C3.90236893,1.31658249 3.90236893,0.683417511 4.29289322,0.292893219 C4.68341751,-0.0976310729 5.31658249,-0.0976310729 5.70710678,0.292893219 L7.70710678,2.29289322 C8.09763107,2.68341751 8.09763107,3.31658249 7.70710678,3.70710678 C7.31658249,4.09763107 6.68341751,4.09763107 6.29289322,3.70710678 L4.29289322,1.70710678 Z M0,8 L16,8 L16,10 L0,10 L0,8 Z"/>
            <path id="download-c" d="M11,9.58578644 L13.2928932,7.29289322 C13.6834175,6.90236893 14.3165825,6.90236893 14.7071068,7.29289322 C15.0976311,7.68341751 15.0976311,8.31658249 14.7071068,8.70710678 L10.7071068,12.7071068 C10.3165825,13.0976311 9.68341751,13.0976311 9.29289322,12.7071068 L5.29289322,8.70710678 C4.90236893,8.31658249 4.90236893,7.68341751 5.29289322,7.29289322 C5.68341751,6.90236893 6.31658249,6.90236893 6.70710678,7.29289322 L9,9.58578644 L9,0.998529185 C9,0.447056744 9.44771525,-7.95978809e-15 10,-7.99360578e-15 C10.5522847,-8.02742346e-15 11,0.447056744 11,0.998529185 L11,9.58578644 Z M18,16 L18,10 C18,9.44771525 18.4477153,9 19,9 C19.5522847,9 20,9.44771525 20,10 L20,17 C20,17.5522847 19.5522847,18 19,18 L1,18 C0.44771525,18 0,17.5522847 0,17 L0,10 C0,9.44771525 0.44771525,9 1,9 C1.55228475,9 2,9.44771525 2,10 L2,16 L18,16 Z"/>
          </defs>
          <g fill="none" fill-rule="evenodd" transform="translate(2 3)">
            <g transform="translate(2 6)">
              <mask id="download-b" fill="#ffffff">
                <use xlink:href="#download-a"/>
              </mask>
              <use fill="#D8D8D8" fill-rule="nonzero" xlink:href="#download-a"/>
              <g fill="#FFA0A0" mask="url(#download-b)">
                <rect width="24" height="24" transform="translate(-4 -9)"/>
              </g>
            </g>
            <mask id="download-d" fill="#ffffff">
              <use xlink:href="#download-c"/>
            </mask>
            <use fill="#000000" fill-rule="nonzero" xlink:href="#download-c"/>
            <g fill="#7600FF" mask="url(#download-d)">
              <rect width="24" height="24" transform="translate(-2 -3)"/>
            </g>
          </g>
        </svg>
      </button>
    </div>
  </div>
  <div class="spendings-total">
    <span>Showing {{ props.entries.length }} of {{ props.total }}</span>
  </div>
</template>

<style lang="css" scoped>
@media screen and (max-width: 1024px) {
  th, tr {
    text-align: center;
  }

  .spending-amount, .col-amount {
    text-align: center;
  }
}

@media screen and (min-width: 1024px) {
  th, tr {
    text-align: left;
  }
}

table {
  max-height: 70vh;
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

thead {
  position: sticky;
  top: 0;
  z-index: 2;
}

tr {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur( 12px );
  -webkit-backdrop-filter: blur( 12px );
}

.spending-index {
  width: 3em;
}

.col-date {
  width: 9em;
}

.col-type {
  width: 8em;
}

.col-tags {
  width: 14em;
}

.col-amount {
  width: 7em;
}

.col-actions {
  width: 3.5em;
}

.spending-amount {
  text-align: right;
}

.table-container {
  height: 70vh;
  overflow-y: auto;
}

.empty-row td {
  padding: 2em 0;
  opacity: 0.85;
}

.spinner {
  width: 28px;
  height: 28px;
  margin: 0 auto;
  border: 3px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.spendings-total {
  display: grid;
  height: 2em;
  justify-content: left;
  align-items: center;
}

.spending-description {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.trash-can, .load-more {
  color: rgb(255, 255, 255);
  cursor: pointer;
  background: unset;
  border: unset;
}

.trash-can:hover svg,
.load-more:hover svg {
  opacity: 0.75;
}

.load-more {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
}

.load-more:disabled {
  opacity: 0.6;
  cursor: default;
}

.load-more-row {
  display: flex;
  justify-content: center;
  padding: 1em 0;
}

.trash-can svg {
  width: 22px;
  height: 22px;
}

.load-more svg {
  width: 22px;
  height: 22px;
}
</style>
