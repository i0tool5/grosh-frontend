<script setup>
const props = defineProps({
  message: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['retry']);
</script>

<template>
  <div v-if="props.message" class="error-banner">
    <span>{{ props.message }}</span>
    <button @click="emit('retry')">Retry</button>
  </div>
</template>

<style lang="css" scoped>
.error-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1em;
  margin: 0 0 1em;
  padding: 0.75em 1em;
  border-radius: 7px;
  background: rgba(170, 40, 60, 0.55);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.error-banner button {
  cursor: pointer;
  background: unset;
  border-radius: 7px;
  color: rgb(255, 255, 255);
  border: 1px solid white;
  padding: 0.3em 1em;
  flex-shrink: 0;
}

.error-banner button:hover {
  background: rgba(255, 255, 255, 0.15);
}
</style>
