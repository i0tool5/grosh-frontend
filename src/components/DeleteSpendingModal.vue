<script setup>
import { nextTick, onMounted, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import BaseModal from '@/components/BaseModal.vue';
import { ApiError, apiFetch } from '@/utils/api';
import { formatAmount, formatDate } from '@/utils/format';

const props = defineProps({
  entry: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['deleted', 'cancel', 'error']);

const router = useRouter();

const deleting = ref(false);

const cancel_delete_button = useTemplateRef('cancel-delete-button');

onMounted(async () => {
  await nextTick();
  cancel_delete_button.value?.focus();
});

function cancelDelete() {
  if (deleting.value) {
    return;
  }
  emit('cancel');
}

async function confirmDelete() {
  if (!props.entry || deleting.value) {
    return;
  }
  deleting.value = true;

  try {
    await apiFetch(`/spendings/${props.entry.id}`, {
      method: 'DELETE',
    });

    emit('deleted', props.entry.id);
  } catch (err) {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      emit('cancel');
      router.push("/");
    } else {
      emit('error', 'Could not delete the spending. Please try again.');
    }
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <BaseModal
    title="Delete spending?"
    title-id="delete-dialog-title"
    :dismissible="!deleting"
    @close="cancelDelete"
  >
    <p class="modal-text">
      This will permanently remove the
      <strong>{{ props.entry.type }}</strong> spending of
      <strong>{{ formatAmount(props.entry.amount) }}</strong>
      on {{ formatDate(props.entry.date) }}.
    </p>
    <div class="modal-actions">
      <button ref="cancel-delete-button" class="modal-button" :disabled="deleting" @click="cancelDelete">
        Cancel
      </button>
      <button class="modal-button modal-button-danger" :disabled="deleting" @click="confirmDelete">
        {{ deleting ? 'Deleting…' : 'Delete' }}
      </button>
    </div>
  </BaseModal>
</template>

<style lang="css" scoped>
.modal-text {
  margin: 0 0 1.5em;
  line-height: 1.5;
  opacity: 0.9;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 0.75em;
}

.modal-button {
  cursor: pointer;
  border-radius: 7px;
  color: rgb(255, 255, 255);
  border: 1px solid white;
  background: unset;
  padding: 0.45em 1.4em;
}

.modal-button:hover {
  background: rgba(255, 255, 255, 0.15);
}

.modal-button-danger {
  border-color: #ff8a8a;
  background: rgba(180, 40, 60, 0.55);
}

.modal-button-danger:hover {
  background: rgba(200, 50, 70, 0.7);
}

.modal-button:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
