<script setup>
import BaseModal from '@/components/BaseModal.vue';
import SpendingFormComponent from '@/components/SpendingFormComponent.vue';

const props = defineProps({
  entry: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['updated', 'cancel']);
</script>

<template>
  <BaseModal title="Edit spending" title-id="edit-dialog-title" wide @close="emit('cancel')">
    <SpendingFormComponent
      :entry="props.entry"
      @update="emit('updated')"
      @cancel="emit('cancel')"
    />
  </BaseModal>
</template>
