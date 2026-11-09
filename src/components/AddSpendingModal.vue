<script setup>
import BaseModal from '@/components/BaseModal.vue';
import SpendingAddComponent from '@/components/SpendingAddComponent.vue';

const emit = defineEmits(['added', 'cancel']);
</script>

<template>
  <BaseModal title="New spending" title-id="add-dialog-title" wide @close="emit('cancel')">
    <SpendingAddComponent @update="emit('added')" @cancel="emit('cancel')" />
  </BaseModal>
</template>
