<script setup>
import { onMounted, reactive, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { ApiError, apiFetch } from '@/utils/api';

const router = useRouter();

const emit = defineEmits(['update', 'cancel']);

function todayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

const spending = reactive({
  date: todayString(),
  type: '',
  description: '',
  amount: '',
  tags: '',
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

  try {
    await apiFetch('/spendings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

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
    <div v-if="sendError" class="form-error">
      <span>{{ sendError }}</span>
    </div>

    <label class="field">
      <span>Date</span>
      <input
        ref="date-input"
        v-model="spending.date"
        type="date"
        :class="{ 'input-error': fieldErrors.date }"
        @input="clearFieldError('date')"
      >
      <span class="field-error">{{ fieldErrors.date }}</span>
    </label>

    <div class="form-row">
      <label class="field">
        <span>Type</span>
        <input
          v-model="spending.type"
          type="text"
          placeholder="e.g. Food"
          :class="{ 'input-error': fieldErrors.type }"
          @input="clearFieldError('type')"
        >
        <span class="field-error">{{ fieldErrors.type }}</span>
      </label>

      <label class="field">
        <span>Amount</span>
        <input
          v-model="spending.amount"
          type="number"
          min="0"
          step="any"
          placeholder="0.00"
          :class="{ 'input-error': fieldErrors.amount }"
          @input="clearFieldError('amount')"
        >
        <span class="field-error">{{ fieldErrors.amount }}</span>
      </label>
    </div>

    <label class="field">
      <span>Tags</span>
      <input
        type="text"
        placeholder="Optional, separated by ,"
        v-model="spending.tags"
      />
    </label>

    <label class="field">
      <span>Description</span>
      <input
        type="text"
        placeholder="Optional"
        v-model="spending.description"
      />
    </label>

    <div class="form-actions">
      <button class="form-button" :disabled="sending" @click="emit('cancel')">Cancel</button>
      <button class="form-button form-button-primary" :disabled="sending" @click="sendSpending">
        {{ sending ? 'Saving…' : 'Save' }}
      </button>
    </div>
  </div>
</template>

<style lang="css" scoped>
.spending-form {
  display: grid;
  gap: 0.9em;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5em;
}

.field {
  display: grid;
  gap: 0.35em;
  font-size: 0.85em;
  opacity: 0.95;
}

.field input {
  width: 100%;
  color: inherit;
  font-family: inherit;
  font-size: 1em;
  border-radius: 7px;
  padding: 0.55em 0.7em;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid transparent;
}

.field input::placeholder {
  color: rgba(255, 255, 255, 0.55);
}

.field input:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.7);
}

.input-error {
  border-color: #ff8a8a;
  background: rgba(200, 60, 80, 0.3);
}

.field-error {
  min-height: 1.2em;
  font-size: 0.85em;
  color: #ffd7d7;
}

.form-error {
  padding: 0.5em 0.75em;
  border-radius: 7px;
  background: rgba(170, 40, 60, 0.55);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75em;
  margin-top: 0.25em;
}

.form-button {
  cursor: pointer;
  border-radius: 7px;
  color: rgb(255, 255, 255);
  border: 1px solid white;
  background: unset;
  padding: 0.45em 1.2em;
}

.form-button:hover {
  background: rgba(255, 255, 255, 0.15);
}

.form-button-primary {
  background: #fff;
  color: #4158D0;
  border-color: #fff;
}

.form-button-primary:hover {
  background: rgba(255, 255, 255, 0.85);
}

.form-button:disabled {
  opacity: 0.6;
  cursor: default;
}

</style>
