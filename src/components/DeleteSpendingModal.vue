<script setup>
import { nextTick, onMounted, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import AppIcon from '@/components/AppIcon.vue';
import BaseModal from '@/components/BaseModal.vue';
import { ApiError, apiFetch } from '@/utils/api';
import { entryTypeLabel, entryVisual } from '@/utils/entryVisuals';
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
      router.push('/');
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
      This will permanently remove this spending from your ledger. This can't be
      undone.
    </p>

    <div class="delete-summary">
      <span class="tile" :style="{ '--c': entryVisual(props.entry).color }">
        <AppIcon :name="entryVisual(props.entry).icon" :size="17" />
      </span>
      <div class="summary-copy">
        <b>{{ props.entry.description || entryTypeLabel(props.entry) }}</b>
        <span>{{ entryTypeLabel(props.entry) }} · {{ formatDate(props.entry.date) }}</span>
      </div>
      <span class="summary-amount mono">{{ formatAmount(props.entry.amount) }}</span>
    </div>

    <div class="modal-actions">
      <button
        ref="cancel-delete-button"
        type="button"
        class="tool-btn"
        :disabled="deleting"
        @click="cancelDelete"
      >
        Cancel
      </button>
      <button type="button" class="danger-btn" :disabled="deleting" @click="confirmDelete">
        <AppIcon v-if="!deleting" name="trash" :size="15" />
        <span v-else class="spinner sm" />
        {{ deleting ? 'Deleting…' : 'Delete spending' }}
      </button>
    </div>
  </BaseModal>
</template>

<style lang="css" scoped>
.modal-text {
  margin: 0 0 14px;
  color: var(--mut);
  font-size: 13px;
  line-height: 1.55;
}

.delete-summary {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: var(--bg1);
}

.tile {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid color-mix(in srgb, var(--c) 26%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--c) 13%, transparent);
  color: var(--c);
}

.summary-copy {
  min-width: 0;
}

.summary-copy b {
  display: block;
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-copy span {
  display: block;
  margin-top: 2px;
  color: var(--dim);
  font-size: 11.5px;
}

.summary-amount {
  margin-left: auto;
  color: var(--coral);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  margin-top: 20px;
}

.modal-actions .tool-btn,
.modal-actions .danger-btn {
  height: 42px;
}
</style>
