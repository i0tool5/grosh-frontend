import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { handleApiError } from '@/utils/api';
import { fetchTotalSpent } from '@/utils/spendingStats';

/**
 * Holds the ledger's total-spent amount and keeps it in sync with the API,
 * redirecting to the login page when the session expires.
 */
export function useTotalSpent() {
  const router = useRouter();
  const totalSpent = ref(0);

  async function load() {
    try {
      totalSpent.value = await fetchTotalSpent();
    } catch (err) {
      handleApiError(router, err);
    }
  }

  return { totalSpent, load };
}
