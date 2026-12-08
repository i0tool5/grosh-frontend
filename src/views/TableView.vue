<script setup>
import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { useRouter } from 'vue-router';

import { ApiError, apiFetch } from '@/utils/api';
import AddSpendingModal from '@/components/AddSpendingModal.vue';
import DeleteSpendingModal from '@/components/DeleteSpendingModal.vue';
import EditSpendingModal from '@/components/EditSpendingModal.vue';
import ErrorBanner from '@/components/ErrorBanner.vue';
import LedgerShell from '@/components/LedgerShell.vue';
import SpendingsHeader from '@/components/SpendingsHeader.vue';
import SpendingsTable from '@/components/SpendingsTable.vue';

const router = useRouter();

const PAGE_SIZE = 25;

const entries = ref([]);
const total = ref(0);
const totalSpent = ref(0);
const loading = ref(false);
const error = ref('');
const pendingDelete = ref(null);
const pendingEdit = ref(null);
const showAddModal = ref(false);
const search = ref('');

const hasMore = computed(() => entries.value.length < total.value);

let searchTimer = null;
let requestSeq = 0;

watch(search, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadSpendings(true), 300);
});

onBeforeMount(() => {
  if (window.keycloak === undefined || !window.keycloak.authenticated) {
    router.push('/');
  }
});

onMounted(() => {
  loadSpendings();
  loadTotalSpentStats();
});

onBeforeUnmount(() => {
  clearTimeout(searchTimer);
});

async function retrieveData(limit, offset) {
  const urlQuery = new URLSearchParams();
  urlQuery.set('limit', limit);
  urlQuery.set('offset', offset);

  const query = search.value.trim();
  if (query) {
    urlQuery.set('search', query);
  }

  const data = await apiFetch(`/spendings?${urlQuery}`);
  if (!data) {
    throw new ApiError('Server returned an unexpected response');
  }
  return data;
}

async function loadSpendings(reset = true) {
  const seq = ++requestSeq;
  loading.value = true;
  error.value = '';

  const offset = reset ? 0 : entries.value.length;
  try {
    const data = await retrieveData(PAGE_SIZE, offset);
    if (seq !== requestSeq) {
      return;
    }
    if (reset) {
      entries.value = data.data;
    } else {
      entries.value.push(...data.data);
    }
    total.value = data.count;
  } catch (err) {
    console.error(err);
    if (seq === requestSeq) {
      if (err instanceof ApiError && err.status === 401) {
        router.push('/');
      } else {
        error.value = 'Could not load spendings. Please try again.';
      }
    }
  } finally {
    if (seq === requestSeq) {
      loading.value = false;
    }
  }
}

async function loadTotalSpentStats() {
  try {
    const data = await apiFetch('/spendings/stats');
    if (!data || data.result.length == 0) {
      throw new ApiError('Server returned an unexpected response');
    }

    totalSpent.value = Number(data.result[0]?.sum) || 0;
  } catch (err) {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      router.push('/');
    } else {
      error.value = 'Could not load total spending. Please try again.';
    }
  }
}

function loadMore() {
  loadSpendings(false);
}

function refreshAll() {
  loadSpendings();
  loadTotalSpentStats();
}

function requestDelete(entry) {
  pendingDelete.value = entry;
}

function cancelDelete() {
  pendingDelete.value = null;
}

function requestEdit(entry) {
  pendingEdit.value = entry;
}

function cancelEdit() {
  pendingEdit.value = null;
}

function closeAddModal() {
  showAddModal.value = false;
}

function onSpendingAdded() {
  showAddModal.value = false;
  loadSpendings();
  loadTotalSpentStats();
}

function onSpendingUpdated() {
  pendingEdit.value = null;
  loadSpendings();
  loadTotalSpentStats();
}

function onSpendingDeleted(id) {
  const index = entries.value.findIndex((elem) => elem.id === id);
  if (index !== -1) {
    const [removed] = entries.value.splice(index, 1);
    total.value -= 1;
    totalSpent.value = Math.max(0, totalSpent.value - (Number(removed.amount) || 0));
  }
  pendingDelete.value = null;
}

function onDeleteError(message) {
  error.value = message;
}
</script>

<template>
  <LedgerShell
    v-model:search="search"
    :records="total"
    :loaded="entries.length"
    :total-spent="totalSpent"
    show-summary
    searchable
    addable
    @add="showAddModal = true"
  >
    <SpendingsHeader
      :total="total"
      :loaded="entries.length"
      :total-spent="totalSpent"
      :loading="loading"
      @refresh="refreshAll()"
    />

    <ErrorBanner v-if="error" :message="error" @retry="loadSpendings()" />

    <SpendingsTable
      :entries="entries"
      :loading="loading"
      :has-more="hasMore"
      :total="total"
      :search="search"
      @add="showAddModal = true"
      @edit="requestEdit"
      @delete="requestDelete"
      @load-more="loadMore"
      @clear-search="search = ''"
    />
  </LedgerShell>

  <AddSpendingModal
    v-if="showAddModal"
    @added="onSpendingAdded"
    @cancel="closeAddModal"
  />

  <EditSpendingModal
    v-if="pendingEdit"
    :entry="pendingEdit"
    @updated="onSpendingUpdated"
    @cancel="cancelEdit"
  />

  <DeleteSpendingModal
    v-if="pendingDelete"
    :entry="pendingDelete"
    @deleted="onSpendingDeleted"
    @cancel="cancelDelete"
    @error="onDeleteError"
  />
</template>
