<script setup>
import AppIcon from '@/components/AppIcon.vue';
import { formatAmount } from '@/utils/format';

const props = defineProps({
  title: {
    type: String,
    default: 'Transactions',
  },
  subtitle: {
    type: String,
    default: '',
  },
  total: {
    type: Number,
    default: 0,
  },
  loaded: {
    type: Number,
    default: 0,
  },
  totalSpent: {
    type: Number,
    default: 0,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['refresh']);
</script>

<template>
  <div class="page-head">
    <div class="page-title">
      <h1>{{ props.title }}</h1>
      <p class="sub">
        <template v-if="props.subtitle">{{ props.subtitle }}</template>
        <template v-else>
          <span class="mono">{{ props.total }}</span>
          {{ props.total === 1 ? 'record' : 'records' }} in the ledger
        </template>
      </p>
    </div>

    <div class="head-actions">
      <button class="tool-btn" :disabled="props.loading" @click="emit('refresh')">
        <AppIcon name="refresh" :size="15" :class="{ spinning: props.loading }" />
        Refresh
      </button>
    </div>
  </div>
</template>

<style lang="css" scoped>
.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  animation: fade-up 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.page-title h1 {
  margin: 0;
  font-family: var(--disp);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.sub {
  margin: 3px 0 0;
  color: var(--mut);
  font-size: 13px;
}

.dot-sep {
  margin: 0 3px;
  color: var(--dim);
}

.spent {
  color: var(--coral);
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.spinning {
  animation: spin 0.9s linear infinite;
}

@media (max-width: 700px) {
  .page-title h1 {
    font-size: 21px;
  }
}
</style>
