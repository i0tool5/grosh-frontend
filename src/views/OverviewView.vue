<script setup>
import {
  onMounted,
  ref,
  useTemplateRef,
} from 'vue';
import { useRouter } from 'vue-router';

import { apiFetch, handleApiError, requireData } from '@/utils/api';
import { useTotalSpent } from '@/composables/useTotalSpent';
import AddSpendingModal from '@/components/AddSpendingModal.vue';
import LedgerShell from '@/components/LedgerShell.vue';
import SpendingsHeader from '@/components/SpendingsHeader.vue';
import SpendingOverview from '@/components/SpendingOverview.vue';

const router = useRouter();

const spendingOverview = useTemplateRef('spending-overview');
const records = ref(null);
const { totalSpent, load: loadTotalSpent } = useTotalSpent();
const summaryLoading = ref(false);
const showAddModal = ref(false);

onMounted(() => {
  loadRecordCount();
  loadTotalSpent();
});

async function loadRecordCount() {
  summaryLoading.value = true;

  try {
    const data = await apiFetch('/spendings?limit=1&offset=0');
    records.value = Number(requireData(data).count) || 0;
  } catch (err) {
    handleApiError(router, err);
  } finally {
    summaryLoading.value = false;
  }
}

function refreshAll() {
  loadRecordCount();
  loadTotalSpent();
  spendingOverview.value?.refresh();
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
    @cancel="showAddModal = false"
  />
</template>
