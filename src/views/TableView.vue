<script setup>
import {
  computed,
  onBeforeMount,
  onMounted,
  ref,
} from 'vue';
import { useRouter } from 'vue-router';

import { ApiError, apiFetch } from '@/utils/api';
import AddSpendingModal from '@/components/AddSpendingModal.vue';
import DeleteSpendingModal from '@/components/DeleteSpendingModal.vue';
import ErrorBanner from '@/components/ErrorBanner.vue';
import SpendingsHeader from '@/components/SpendingsHeader.vue';
import SpendingsTable from '@/components/SpendingsTable.vue';

const router = useRouter();

const PAGE_SIZE = 25;

const entries = ref([]);
const total = ref(0);
const loading = ref(false);
const error = ref('');
const pendingDelete = ref(null);
const showAddModal = ref(false);

const hasMore = computed(() => entries.value.length < total.value);

onBeforeMount(() => {
  if (window.keycloak == undefined || !window.keycloak.authenticated) {
    router.push("/");
  }
});

onMounted(() => {
  loadSpendings();
});

async function retrieveData(limit, offset) {
  let url_query = new URLSearchParams();
  url_query.set('limit', limit);
  url_query.set('offset', offset);

  let data = await apiFetch(`/spendings?${url_query}`);
  if (!data) {
    throw new ApiError('Server returned an unexpected response');
  }
  return data;
}

async function loadSpendings(reset = true) {
  if (loading.value) {
    return;
  }
  loading.value = true;
  error.value = '';

  let offset = reset ? 0 : entries.value.length;
  try {
    let data = await retrieveData(PAGE_SIZE, offset);
    if (reset) {
      entries.value = data.data;
    } else {
      entries.value.push(...data.data);
    }
    total.value = data.count;
  } catch (err) {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      router.push("/");
    } else {
      error.value = 'Could not load spendings. Please try again.';
    }
  } finally {
    loading.value = false;
  }
}

function loadMore() {
  loadSpendings(false);
}

function requestDelete(entry) {
  pendingDelete.value = entry;
}

function cancelDelete() {
  pendingDelete.value = null;
}

function closeAddModal() {
  showAddModal.value = false;
}

function onSpendingAdded() {
  showAddModal.value = false;
  loadSpendings();
}

function onSpendingDeleted(id) {
  let index = entries.value.findIndex((elem) => elem.id === id);
  if (index !== -1) {
    entries.value.splice(index, 1);
    total.value -= 1;
  }
  pendingDelete.value = null;
}

function onDeleteError(message) {
  error.value = message;
}

function logout() {
  window.keycloak.logout();
}
</script>

<template>
  <div>
    <SpendingsHeader @add="showAddModal = true" @logout="logout" />

    <ErrorBanner v-if="error" :message="error" @retry="loadSpendings()" />

    <SpendingsTable
      :entries="entries"
      :loading="loading"
      :has-more="hasMore"
      :total="total"
      @delete="requestDelete"
      @load-more="loadMore"
    />

    <AddSpendingModal
      v-if="showAddModal"
      @added="onSpendingAdded"
      @cancel="closeAddModal"
    />

    <DeleteSpendingModal
      v-if="pendingDelete"
      :entry="pendingDelete"
      @deleted="onSpendingDeleted"
      @cancel="cancelDelete"
      @error="onDeleteError"
    />
  </div>
</template>
