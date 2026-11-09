<script setup>
import { onBeforeUnmount, onMounted } from 'vue';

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
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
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
      <h2 :id="props.titleId">{{ props.title }}</h2>
      <slot />
    </div>
  </div>
</template>

<style lang="css" scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(20, 20, 40, 0.45);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.modal {
  width: min(24em, calc(100vw - 2em));
  text-align: center;
  padding: 3em;
  border-radius: 12px;
  background: rgba(65, 88, 208, 0.55);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.5);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.modal-wide {
  width: min(30em, calc(100vw - 2em));
  text-align: left;
}

.modal h2 {
  margin: 0 0 0.75em;
  font-size: 1.25em;
}
</style>
