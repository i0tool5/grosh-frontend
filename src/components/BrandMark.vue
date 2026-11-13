<script>
let markCounter = 0;
</script>

<script setup>
const props = defineProps({
  size: {
    type: [Number, String],
    default: 36,
  },
});

const gradientId = `brand-gradient-${++markCounter}`;
</script>

<template>
  <svg
    class="brand-mark"
    :width="props.size"
    :height="props.size"
    viewBox="0 0 40 40"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient :id="gradientId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#3BE3A2" />
        <stop offset="1" stop-color="#F2C14E" />
      </linearGradient>
    </defs>
    <circle cx="20" cy="20" r="17" fill="#0D1312" :stroke="`url(#${gradientId})`" stroke-width="2.6" />
    <path
      d="M11.5 26 17 19.5 21.5 23.5 28 15"
      fill="none"
      stroke="#3BE3A2"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M23.5 15H28v4.5"
      fill="none"
      stroke="#F2C14E"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
