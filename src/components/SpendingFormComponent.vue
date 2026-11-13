<script setup>
import { computed, onMounted, reactive, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import AppIcon from '@/components/AppIcon.vue';
import { ApiError, apiFetch } from '@/utils/api';

const props = defineProps({
  entry: {
    type: Object,
    default: null,
  },
});

const router = useRouter();

const emit = defineEmits(['update', 'cancel']);

const isEdit = computed(() => props.entry != null);

const TYPE_SUGGESTIONS = [
  'Food',
  'Groceries',
  'Transport',
  'Utilities',
  'Shopping',
  'Health',
  'Fun',
  'Bills',
];

function todayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

const spending = reactive({
  date: props.entry ? String(props.entry.date ?? '') : todayString(),
  type: String(props.entry?.type ?? ''),
  description: String(props.entry?.description ?? null),
  amount: props.entry?.amount != null ? String(props.entry.amount) : '',
  tags: (Array.isArray(props.entry?.tags) ? props.entry.tags : [])
    .map((tag) => String(tag).trim())
    .filter((tag) => tag.length > 0)
    .join(', '),
});

const sending = ref(false);
const sendError = ref('');
const fieldErrors = ref({});

const date_input = useTemplateRef('date-input');

onMounted(() => {
  date_input.value?.focus();
});

function validate() {
  const errors = {};
  if (!spending.date) {
    errors.date = 'Date is required';
  }
  if (!spending.type.trim()) {
    errors.type = 'Type is required';
  }
  const amount = Number(spending.amount);
  if (spending.amount === '' || Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Enter a valid amount';
  }
  return errors;
}

function clearFieldError(field) {
  if (fieldErrors.value[field]) {
    delete fieldErrors.value[field];
  }
}

function pickType(type) {
  spending.type = type;
  clearFieldError('type');
}

async function sendSpending() {
  fieldErrors.value = validate();
  if (Object.keys(fieldErrors.value).length > 0) {
    return;
  }

  sending.value = true;
  sendError.value = '';

  const request = {
    date: spending.date,
    type: spending.type.trim(),
    description: spending.description.trim(),
    amount: Number(spending.amount),
    tags: spending.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0),
  };

  const options = {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  };

  try {
    if (props.entry) {
      await apiFetch(`/spendings/${props.entry.id}`, {
        method: 'PUT',
        ...options,
      });
    } else {
      await apiFetch('/spendings', {
        method: 'POST',
        ...options,
      });
    }

    emit('update');
  } catch (err) {
    console.error(err);
    if (err instanceof ApiError && err.status === 401) {
      router.push('/');
      return;
    }
    sendError.value = 'Could not save the spending. Please try again.';
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <div class="spending-form">
    <div v-if="sendError" class="form-alert">
      <AppIcon name="alert" :size="16" />
      <span>{{ sendError }}</span>
    </div>

    <label class="field">
      <span class="field-label">Date</span>
      <input
        ref="date-input"
        v-model="spending.date"
        class="text-input date-input"
        type="date"
        :class="{ 'input-error': fieldErrors.date }"
        @input="clearFieldError('date')"
      >
      <span class="field-error">{{ fieldErrors.date }}</span>
    </label>

    <div class="form-row">
      <label class="field">
        <span class="field-label">Type</span>
        <input
          v-model="spending.type"
          class="text-input"
          type="text"
          placeholder="e.g. Food"
          :class="{ 'input-error': fieldErrors.type }"
          @input="clearFieldError('type')"
        >
        <span class="field-error">{{ fieldErrors.type }}</span>
      </label>

      <label class="field">
        <span class="field-label">Amount</span>
        <div class="amount-wrap" :class="{ 'input-error': fieldErrors.amount }">
          <span class="currency">$</span>
          <input
            v-model="spending.amount"
            type="number"
            min="0"
            step="any"
            placeholder="0.00"
            @input="clearFieldError('amount')"
          >
        </div>
        <span class="field-error">{{ fieldErrors.amount }}</span>
      </label>
    </div>

    <div class="type-suggestions">
      <span class="field-label">Quick pick</span>
      <div class="suggestion-chips">
        <button
          v-for="type in TYPE_SUGGESTIONS"
          :key="type"
          type="button"
          class="type-chip"
          :class="{ active: spending.type === type }"
          @click="pickType(type)"
        >
          {{ type }}
        </button>
      </div>
    </div>

    <label class="field">
      <span class="field-label">Tags</span>
      <input
        v-model="spending.tags"
        class="text-input"
        type="text"
        placeholder="Optional, separated by commas"
      >
    </label>

    <label class="field">
      <span class="field-label">Description</span>
      <input
        v-model="spending.description"
        class="text-input"
        type="text"
        placeholder="Optional, e.g. Weekly shop"
      >
    </label>

    <div class="form-actions">
      <button type="button" class="tool-btn form-btn" :disabled="sending" @click="emit('cancel')">
        Cancel
      </button>
      <button type="button" class="primary-btn form-btn" :disabled="sending" @click="sendSpending">
        <AppIcon v-if="!sending" name="check" :size="16" />
        <span v-else class="spinner sm" />
        {{ sending ? 'Saving…' : (isEdit ? 'Save changes' : 'Save spending') }}
      </button>
    </div>
  </div>
</template>

<style lang="css" scoped>
.spending-form {
  display: grid;
  gap: 14px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.field {
  display: grid;
  gap: 7px;
}

.field-label {
  color: var(--dim);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.date-input {
  font-family: var(--mono);
  font-size: 13px;
}

.amount-wrap {
  display: flex;
  align-items: center;
  height: 46px;
  padding: 0 13px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--bg1);
  transition: 0.15s;
}

.amount-wrap:focus-within {
  border-color: rgba(59, 227, 162, 0.55);
  box-shadow: 0 0 0 3px rgba(59, 227, 162, 0.12);
}

.amount-wrap.input-error {
  border-color: rgba(255, 107, 122, 0.7);
  box-shadow: 0 0 0 3px rgba(255, 107, 122, 0.1);
}

.currency {
  margin-right: 7px;
  color: var(--dim);
  font-family: var(--disp);
  font-size: 20px;
}

.amount-wrap input {
  flex: 1;
  width: 100%;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: none;
  font-family: var(--mono);
  font-size: 21px;
  font-weight: 600;
}

.amount-wrap input::placeholder {
  color: var(--dim);
}

.field-error {
  min-height: 1em;
  color: var(--coral);
  font-size: 11px;
}

.type-suggestions {
  display: grid;
  gap: 8px;
}

.suggestion-chips {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

.type-chip {
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--bg1);
  color: var(--mut);
  font-size: 11.5px;
  font-weight: 500;
  transition: 0.13s;
}

.type-chip:hover {
  border-color: var(--line2);
  color: var(--ink);
}

.type-chip.active {
  border-color: rgba(59, 227, 162, 0.45);
  background: rgba(59, 227, 162, 0.1);
  color: var(--mint2);
}

.form-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 107, 122, 0.3);
  border-radius: 10px;
  background: rgba(255, 107, 122, 0.08);
  color: var(--coral);
  font-size: 12.5px;
  line-height: 1.5;
}

.form-alert :deep(svg) {
  flex: none;
  margin-top: 1px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  margin-top: 4px;
}

.form-btn {
  height: 42px;
}

@media (max-width: 600px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
