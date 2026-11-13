<script setup>
import { onBeforeUnmount, onMounted } from 'vue';

import AppIcon from '@/components/AppIcon.vue';

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  titleId: {
    type: String,
    required: true,
  },
  wide: {
    type: Boolean,
    default: false,
  },
  dismissible: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['close']);

function requestClose() {
  if (props.dismissible) {
    emit('close');
  }
}

function onKeydown(event) {
  if (event.key === 'Escape') {
    requestClose();
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown);
  document.body.style.overflow = 'hidden';
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = '';
});
</script>

<template>
  <div class="modal-backdrop" @click.self="requestClose">
    <div
      class="modal"
      :class="{ 'modal-wide': props.wide }"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="props.titleId"
    >
      <div class="modal-head">
        <h2 :id="props.titleId">{{ props.title }}</h2>
        <button
          v-if="props.dismissible"
          type="button"
          class="icon-btn sm"
          aria-label="Close dialog"
          @click="requestClose"
        >
          <AppIcon name="x" :size="16" />
        </button>
      </div>
      <slot />
    </div>
  </div>
</template>

<style lang="css" scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(5, 8, 7, 0.68);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: fade-in 0.2s both;
}

.modal {
  width: min(480px, 100%);
  max-height: calc(100vh - 40px);
  padding: 22px;
  overflow-y: auto;
  border: 1px solid var(--line2);
  border-radius: 20px;
  background: #131c19;
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.65);
  animation: pop-in 0.28s cubic-bezier(0.3, 0.8, 0.3, 1.1) both;
}

.modal-wide {
  width: min(560px, 100%);
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.modal h2 {
  margin: 0;
  font-family: var(--disp);
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

@keyframes pop-in {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.97);
  }
}

@media (max-width: 600px) {
  .modal-backdrop {
    align-items: flex-end;
    padding: 0;
  }

  .modal {
    width: 100%;
    max-height: 92vh;
    border-radius: 20px 20px 0 0;
  }
}
</style>
