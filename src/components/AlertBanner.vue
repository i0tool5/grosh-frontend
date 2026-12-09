<script setup>
import AppIcon from '@/components/AppIcon.vue';

const props = defineProps({
  message: {
    type: String,
    required: true,
  },
  retryLabel: {
    type: String,
    default: 'Retry',
  },
  showRetry: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['retry']);
</script>

<template>
  <div v-if="props.message" class="alert-banner" role="alert">
    <AppIcon name="alert" :size="16" />
    <span class="alert-message">{{ props.message }}</span>
    <button v-if="props.showRetry" type="button" @click="emit('retry')">
      {{ props.retryLabel }}
    </button>
    <slot />
  </div>
</template>

<style lang="css" scoped>
.alert-banner {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 13px;
  border: 1px solid rgba(255, 107, 122, 0.3);
  border-radius: 12px;
  background: rgba(255, 107, 122, 0.08);
  color: var(--coral);
  font-size: 12.5px;
  line-height: 1.5;
}

.alert-banner > svg {
  flex: none;
  margin-top: 1px;
}

.alert-message {
  min-width: 0;
}

.alert-banner button {
  flex: none;
  margin-left: auto;
  color: var(--mint);
  font-size: 11.5px;
  font-weight: 600;
}
</style>
