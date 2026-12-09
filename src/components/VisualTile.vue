<script setup>
import AppIcon from '@/components/AppIcon.vue';

const props = defineProps({
  icon: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    default: 'var(--mint)',
  },
  size: {
    type: Number,
    default: 36,
  },
  iconSize: {
    type: Number,
    default: 16,
  },
});
</script>

<template>
  <span class="visual-tile" :style="{ '--c': props.color, width: `${props.size}px`, height: `${props.size}px` }">
    <AppIcon :name="props.icon" :size="props.iconSize" />
  </span>
</template>

<style lang="css" scoped>
.visual-tile {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  border: 1px solid color-mix(in srgb, var(--c) 26%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--c) 13%, transparent);
  color: var(--c);
}
</style>
