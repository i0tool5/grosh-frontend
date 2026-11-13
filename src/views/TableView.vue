<script setup>
import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
} from 'vue';
import { useRouter } from 'vue-router';

import { ApiError, apiFetch } from '@/utils/api';
import { formatAmount } from '@/utils/format';
import AddSpendingModal from '@/components/AddSpendingModal.vue';
import AppIcon from '@/components/AppIcon.vue';
import BrandMark from '@/components/BrandMark.vue';
import DeleteSpendingModal from '@/components/DeleteSpendingModal.vue';
import EditSpendingModal from '@/components/EditSpendingModal.vue';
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
const pendingEdit = ref(null);
const showAddModal = ref(false);
const search = ref('');

const searchInput = useTemplateRef('search-input');

const hasMore = computed(() => entries.value.length < total.value);
const loadedTotal = computed(() => entries.value.reduce(
  (sum, entry) => sum + (Number(entry.amount) || 0),
  0,
));
const loadProgress = computed(() => {
  if (total.value <= 0) {
    return 0;
  }
  return Math.min(100, (entries.value.length / total.value) * 100);
});

onBeforeMount(() => {
  if (window.keycloak === undefined || !window.keycloak.authenticated) {
    router.push('/');
  }
});

onMounted(() => {
  loadSpendings();
  window.addEventListener('keydown', onGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
});

function onGlobalKeydown(event) {
  if (event.key !== '/') {
    return;
  }
  const target = event.target;
  const tagName = target?.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target?.isContentEditable) {
    return;
  }
  event.preventDefault();
  searchInput.value?.focus();
}

async function retrieveData(limit, offset) {
  const urlQuery = new URLSearchParams();
  urlQuery.set('limit', limit);
  urlQuery.set('offset', offset);

  const data = await apiFetch(`/spendings?${urlQuery}`);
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

  const offset = reset ? 0 : entries.value.length;
  try {
    const data = await retrieveData(PAGE_SIZE, offset);
    if (reset) {
      entries.value = data.data;
    } else {
      entries.value.push(...data.data);
    }
    total.value = data.count;
  } catch (err) {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      router.push('/');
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
}

function onSpendingUpdated() {
  pendingEdit.value = null;
  loadSpendings();
}

function onSpendingDeleted(id) {
  const index = entries.value.findIndex((elem) => elem.id === id);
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
  <div class="shell">
    <div class="aurora a1" />
    <div class="aurora a2" />
    <div class="aurora a3" />
    <div class="grain" />

    <aside class="sidebar">
      <div class="logo">
        <BrandMark :size="38" />
        <div class="logo-copy">
          <b>Groshekeli</b>
          <small>Personal ledger</small>
        </div>
      </div>

      <nav class="side-nav" aria-label="Primary">
        <span class="nav-btn active" title="Transactions">
          <AppIcon name="list" :size="18" />
          <span class="nav-label">Transactions</span>
          <span class="nav-badge mono">{{ total }}</span>
        </span>
      </nav>

      <div class="side-spacer" />

      <div class="side-summary">
        <span class="overline">Ledger · loaded</span>
        <div class="summary-value mono">{{ formatAmount(loadedTotal) }}</div>
        <div class="ratio-bar">
          <i :style="{ width: `${loadProgress}%` }" />
        </div>
        <div class="summary-legend">
          <span>{{ entries.length }} loaded</span>
          <span>{{ total }} records</span>
        </div>
      </div>

      <div class="save-status">
        <i class="status-dot" />
        <span>Connected · Keycloak</span>
      </div>

      <div class="side-foot">
        <button class="ghost-btn" @click="logout">
          <AppIcon name="logout" :size="16" />
          <span>Log out</span>
        </button>
        <p class="side-note">Your ledger stays in your account.<br>Protected by Keycloak SSO.</p>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="mobile-logo">
          <BrandMark :size="28" />
          <b>Groshekeli</b>
        </div>

        <div class="search-box">
          <AppIcon name="search" :size="17" class="search-icon" />
          <input
            ref="search-input"
            v-model="search"
            type="text"
            placeholder="Search notes, types, tags…"
            autocomplete="off"
            aria-label="Search spendings"
          >
          <kbd>/</kbd>
        </div>

        <div class="top-spacer" />

        <button class="primary-btn add-btn" @click="showAddModal = true">
          <AppIcon name="plus" :size="17" />
          <span class="add-label">Add spending</span>
        </button>

        <div class="avatar" title="Signed in">G</div>
      </header>

      <main class="content">
        <SpendingsHeader
          :total="total"
          :loaded="entries.length"
          :loading="loading"
          @refresh="loadSpendings()"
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
        />
      </main>
    </div>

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
  </div>
</template>

<style lang="css" scoped>
.shell {
  position: relative;
  z-index: 2;
  min-height: 100vh;
}

/* ---------- sidebar ---------- */

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  width: var(--sideW);
  padding: 20px 14px 14px;
  border-right: 1px solid var(--line);
  background: linear-gradient(180deg, #0e1514, #0b100f);
}

.logo {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 2px 8px 18px;
}

.logo-copy b {
  display: block;
  font-family: var(--disp);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.logo-copy small {
  display: block;
  margin-top: 1px;
  color: var(--dim);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.side-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 4px;
}

.nav-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 11px;
  color: var(--mut);
  font-weight: 500;
  text-align: left;
  transition: background 0.15s, color 0.15s;
}

.nav-btn.active {
  background: linear-gradient(90deg, rgba(59, 227, 162, 0.14), rgba(59, 227, 162, 0.04));
  color: var(--mint2);
}

.nav-btn.active::before {
  content: "";
  position: absolute;
  top: 8px;
  bottom: 8px;
  left: -14px;
  width: 3px;
  border-radius: 3px;
  background: var(--mint);
  box-shadow: 0 0 12px rgba(59, 227, 162, 0.7);
}

.nav-badge {
  margin-left: auto;
  padding: 1px 7px;
  border: 1px solid rgba(59, 227, 162, 0.3);
  border-radius: 20px;
  background: var(--surf3);
  color: var(--mint2);
  font-size: 10.5px;
}

.side-spacer {
  flex: 1;
}

.side-summary {
  margin: 10px 2px;
  padding: 12px 13px;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: var(--surf);
}

.summary-value {
  margin: 4px 0 8px;
  color: var(--coral);
  font-size: 18px;
  font-weight: 600;
}

.ratio-bar {
  height: 6px;
  overflow: hidden;
  border-radius: 4px;
  background: var(--surf3);
}

.ratio-bar i {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--mint), var(--cyan));
  transition: width 0.5s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.summary-legend {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  color: var(--dim);
  font-size: 10.5px;
}

.save-status {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  color: var(--dim);
  font-size: 11px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 3px rgba(59, 227, 162, 0.12);
}

.side-foot {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ghost-btn {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 11px;
  border-radius: 10px;
  color: var(--mut);
  font-size: 12.5px;
  transition: 0.15s;
}

.ghost-btn:hover {
  background: var(--surf2);
  color: var(--ink);
}

.side-note {
  margin: 0;
  padding: 6px 11px 2px;
  color: var(--dim);
  font-size: 10.5px;
  line-height: 1.45;
}

/* ---------- topbar ---------- */

.main {
  min-height: 100vh;
  margin-left: var(--sideW);
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 25;
  display: flex;
  align-items: center;
  gap: 12px;
  height: var(--topH);
  padding: 0 26px;
  border-bottom: 1px solid var(--line);
  background: rgba(10, 14, 13, 0.78);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.mobile-logo {
  display: none;
  align-items: center;
  gap: 8px;
  font-family: var(--disp);
  font-size: 17px;
  font-weight: 700;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 9px;
  width: min(430px, 42vw);
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surf);
  transition: border-color 0.15s, box-shadow 0.15s;
}

.search-box:focus-within {
  border-color: rgba(59, 227, 162, 0.55);
  box-shadow: 0 0 0 3px rgba(59, 227, 162, 0.12);
}

.search-icon {
  flex: none;
  color: var(--dim);
}

.search-box input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: none;
  font-size: 13.5px;
}

.search-box input::placeholder {
  color: var(--dim);
}

.search-box kbd {
  padding: 1px 6px;
  border: 1px solid var(--line2);
  border-radius: 5px;
  background: var(--bg1);
  color: var(--dim);
  font-family: var(--mono);
  font-size: 10.5px;
}

.top-spacer {
  flex: 1;
}

.avatar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 2px solid rgba(242, 193, 78, 0.35);
  border-radius: 50%;
  background: linear-gradient(135deg, var(--gold), var(--orange));
  box-shadow: 0 0 0 3px rgba(242, 193, 78, 0.1);
  color: #1a1204;
  font-family: var(--disp);
  font-size: 13px;
  font-weight: 700;
  cursor: default;
}

/* ---------- content ---------- */

.content {
  max-width: 1360px;
  margin: 0 auto;
  padding: 26px 26px 60px;
}

/* ---------- responsive ---------- */

@media (max-width: 1120px) {
  .sidebar {
    width: 74px;
    padding: 18px 10px 12px;
  }

  .logo {
    justify-content: center;
    padding-bottom: 14px;
  }

  .logo-copy,
  .nav-label,
  .nav-badge,
  .side-summary,
  .side-note,
  .save-status span,
  .ghost-btn span {
    display: none;
  }

  .nav-btn {
    justify-content: center;
    padding: 12px;
  }

  .nav-btn.active::before {
    left: -10px;
  }

  .ghost-btn {
    justify-content: center;
  }

  .main {
    margin-left: 74px;
  }
}

@media (max-width: 700px) {
  .sidebar {
    display: none;
  }

  .main {
    margin-left: 0;
  }

  .topbar {
    height: 58px;
    gap: 9px;
    padding: 0 14px;
  }

  .mobile-logo {
    display: flex;
  }

  .mobile-logo b {
    display: none;
  }

  .search-box {
    flex: 1;
    width: auto;
  }

  .search-box kbd {
    display: none;
  }

  .add-btn {
    width: 40px;
    padding: 0;
  }

  .add-label {
    display: none;
  }

  .avatar {
    display: none;
  }

  .content {
    padding: 18px 14px 80px;
  }
}
</style>
