<script setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  useTemplateRef,
} from 'vue';
import { RouterLink } from 'vue-router';

import AppIcon from '@/components/AppIcon.vue';
import BrandMark from '@/components/BrandMark.vue';
import { formatAmount } from '@/utils/format';

const props = defineProps({
  records: {
    type: Number,
    default: null,
  },
  loaded: {
    type: Number,
    default: 0,
  },
  totalSpent: {
    type: Number,
    default: 0,
  },
  showSummary: {
    type: Boolean,
    default: false,
  },
  searchable: {
    type: Boolean,
    default: false,
  },
  addable: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['add']);

const search = defineModel('search', { type: String, default: '' });
const searchInput = useTemplateRef('search-input');

const loadProgress = computed(() => {
  if (!props.records || props.records <= 0) {
    return 0;
  }
  return Math.min(100, (props.loaded / props.records) * 100);
});

function onGlobalKeydown(event) {
  if (!props.searchable || event.key !== '/') {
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

function logout() {
  window.keycloak.logout();
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
});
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
        <RouterLink to="/overview" class="nav-btn" active-class="active" title="Overview">
          <AppIcon name="grid" :size="18" />
          <span class="nav-label">Overview</span>
        </RouterLink>
        <RouterLink to="/transactions" class="nav-btn" active-class="active" title="Transactions">
          <AppIcon name="list" :size="18" />
          <span class="nav-label">Transactions</span>
          <span v-if="props.records !== null" class="nav-badge mono">{{ props.records }}</span>
        </RouterLink>
      </nav>

      <div class="side-spacer" />

      <div v-if="props.showSummary" class="side-summary">
        <span class="overline">Ledger · total spent</span>
        <div class="summary-value mono">{{ formatAmount(props.totalSpent) }}</div>
        <div class="ratio-bar">
          <i :style="{ width: `${loadProgress}%` }" />
        </div>
        <div class="summary-legend">
          <span>{{ props.loaded }} loaded</span>
          <span>{{ props.records ?? 0 }} records</span>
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

        <div v-if="props.searchable" class="search-box">
          <AppIcon name="search" :size="17" class="search-icon" />
          <input
            ref="search-input"
            v-model="search"
            type="text"
            placeholder="Search by descriptions or types…"
            autocomplete="off"
            aria-label="Search spendings"
          >
          <kbd>/</kbd>
        </div>

        <div class="top-spacer" />

        <button v-if="props.addable" class="primary-btn add-btn" @click="emit('add')">
          <AppIcon name="plus" :size="17" />
          <span class="add-label">Add spending</span>
        </button>

        <div class="avatar" title="Signed in">G</div>
      </header>

      <main class="content">
        <slot />
      </main>
    </div>

    <nav class="mobile-nav" :class="{ 'no-add': !props.addable }" aria-label="Mobile">
      <RouterLink to="/overview" class="m-nav-btn" active-class="active">
        <AppIcon name="grid" :size="20" />
        <span>Overview</span>
      </RouterLink>
      <button
        v-if="props.addable"
        class="m-nav-btn m-add"
        aria-label="Add spending"
        @click="emit('add')"
      >
        <span class="circ"><AppIcon name="plus" :size="20" /></span>
      </button>
      <RouterLink to="/transactions" class="m-nav-btn" active-class="active">
        <AppIcon name="list" :size="20" />
        <span>Transactions</span>
      </RouterLink>
    </nav>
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

.nav-btn:hover {
  background: var(--surf2);
  color: var(--ink);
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
  flex: none;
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

/* ---------- mobile nav ---------- */

.mobile-nav {
  display: none;
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 45;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  height: 66px;
  padding: 0 8px;
  border-top: 1px solid var(--line);
  background: rgba(10, 14, 13, 0.92);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.mobile-nav.no-add {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.m-nav-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  color: var(--dim);
  font-size: 10px;
  font-weight: 600;
}

.m-nav-btn.active {
  color: var(--mint2);
}

.m-add .circ {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--mint), #2cc98c);
  box-shadow: 0 6px 20px rgba(59, 227, 162, 0.35);
  color: #062017;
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

  .mobile-nav {
    display: grid;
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

  .top-spacer {
    display: none;
  }

  .search-box {
    flex: 1 1 0;
    min-width: 0;
    width: auto;
  }

  .search-box input {
    min-width: 0;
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
