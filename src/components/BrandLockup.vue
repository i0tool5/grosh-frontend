<script setup>
import BrandMark from '@/components/BrandMark.vue';

const props = defineProps({
  size: {
    type: Number,
    default: 38,
  },
  compact: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <BrandMark :size="props.size" />
  <div class="lockup-copy" :class="{ compact: props.compact }">
    <b>Groshekeli</b>
    <small>Personal ledger</small>
  </div>
</template>

<style lang="css" scoped>
.lockup-copy b {
  display: block;
  font-family: var(--disp);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.lockup-copy small {
  display: block;
  margin-top: 1px;
  color: var(--dim);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.lockup-copy.compact b {
  letter-spacing: normal;
  font-size: 17px;
}

.lockup-copy.compact small {
  margin-top: 0;
  font-size: 9.5px;
  letter-spacing: 0.16em;
}
</style>
