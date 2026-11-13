<script setup>
import BaseModal from '@/components/BaseModal.vue';
import SpendingFormComponent from '@/components/SpendingFormComponent.vue';

const emit = defineEmits(['added', 'cancel']);
</script>

<template>
  <BaseModal title="New spending" title-id="add-dialog-title" wide @close="emit('cancel')">
    <SpendingFormComponent @update="emit('added')" @cancel="emit('cancel')" />
  </BaseModal>
</template>
