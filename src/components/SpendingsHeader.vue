<script setup>
const props = defineProps({
  title: {
    type: String,
    default: 'My spendings',
  },
});

const emit = defineEmits(['add', 'logout']);
</script>

<template>
  <div class="header">
    <h1>{{ props.title }}</h1>
    <div class="header-actions">
      <button class="header-button header-button-primary" @click="emit('add')">+ Add spending</button>
      <button class="header-button" @click="emit('logout')">Logout</button>
    </div>
  </div>
</template>

<style lang="css" scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 1em 0;
}

.header h1 {
  font-size: 1.5em;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 0.5em;
}

.header-button {
  cursor: pointer;
  background: unset;
  border-radius: 7px;
  color: rgb(255, 255, 255);
  border: 1px solid white;
  padding: 0.4em 1.2em;
}

.header-button:hover {
  background: rgba(255, 255, 255, 0.15);
}

.header-button-primary {
  background: #fff;
  color: #4158D0;
  border-color: #fff;
}

.header-button-primary:hover {
  background: rgba(255, 255, 255, 0.85);
}
</style>
