<script setup>
import AppIcon from '@/components/AppIcon.vue';

const props = defineProps({
  message: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['retry']);
</script>

<template>
  <div v-if="props.message" class="error-banner" role="alert">
    <span class="alert-icon">
      <AppIcon name="alert" :size="16" />
    </span>
    <span class="alert-message">{{ props.message }}</span>
    <button class="tool-btn retry-btn" @click="emit('retry')">
      <AppIcon name="refresh" :size="14" />
      Retry
    </button>
  </div>
</template>

<style lang="css" scoped>
.error-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 14px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 107, 122, 0.3);
  border-radius: 12px;
  background: rgba(255, 107, 122, 0.08);
  animation: fade-up 0.25s both;
}

.alert-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(255, 107, 122, 0.12);
  color: var(--coral);
}

.alert-message {
  color: var(--coral);
  font-size: 12.5px;
}

.retry-btn {
  flex: none;
  height: 30px;
  margin-left: auto;
  border-color: rgba(255, 107, 122, 0.3);
  background: rgba(255, 107, 122, 0.08);
  color: var(--coral);
}

.retry-btn:hover {
  border-color: rgba(255, 107, 122, 0.5);
  background: rgba(255, 107, 122, 0.16);
  color: var(--coral);
}
</style>
