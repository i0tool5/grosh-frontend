<script setup>
import {
  onBeforeMount,
  onMounted,
  ref,
  useTemplateRef,
} from 'vue';
import { useRouter } from 'vue-router';

import { ApiError, apiFetch } from '@/utils/api';
import { fetchTotalSpent } from '@/utils/spendingStats';
import AddSpendingModal from '@/components/AddSpendingModal.vue';
import LedgerShell from '@/components/LedgerShell.vue';
import SpendingsHeader from '@/components/SpendingsHeader.vue';
import SpendingOverview from '@/components/SpendingOverview.vue';

const router = useRouter();

const spendingOverview = useTemplateRef('spending-overview');
const records = ref(null);
const totalSpent = ref(0);
const summaryLoading = ref(false);
const showAddModal = ref(false);

onBeforeMount(() => {
  if (window.keycloak === undefined || !window.keycloak.authenticated) {
    router.push('/');
  }
});

onMounted(() => {
  loadRecordCount();
  loadTotalSpent();
});

async function loadRecordCount() {
  summaryLoading.value = true;

  try {
    const data = await apiFetch('/spendings?limit=1&offset=0');
    if (!data) {
      throw new ApiError('Server returned an unexpected response');
    }
    records.value = Number(data.count) || 0;
  } catch (err) {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      router.push('/');
    }
  } finally {
    summaryLoading.value = false;
  }
}

async function loadTotalSpent() {
  try {
    totalSpent.value = await fetchTotalSpent();
  } catch (err) {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      router.push('/');
    }
  }
}

function refreshAll() {
  loadRecordCount();
  loadTotalSpent();
  spendingOverview.value?.refresh();
}

function closeAddModal() {
  showAddModal.value = false;
}

function onSpendingAdded() {
  showAddModal.value = false;
  refreshAll();
}
</script>

<template>
  <LedgerShell
    :records="records"
    :total-spent="totalSpent"
    addable
    show-summary
    @add="showAddModal = true"
  >
    <SpendingsHeader
      title="Overview"
      subtitle="Your spending, across every period."
      :total="records ?? 0"
      :loading="summaryLoading"
      @refresh="refreshAll()"
    />

    <SpendingOverview ref="spending-overview" />
  </LedgerShell>

  <AddSpendingModal
    v-if="showAddModal"
    @added="onSpendingAdded"
    @cancel="closeAddModal"
  />
</template>
