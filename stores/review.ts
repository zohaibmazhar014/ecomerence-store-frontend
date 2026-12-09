import { defineStore } from "pinia";
import { reviewService } from "~/services/review.service";

export const useReviewStore = defineStore("reviews", () => {
  const items = ref<Record<string, any>[]>([]);
  const meta = ref<{
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  } | null>(null);
  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);

  function setError(err: unknown, fallback = "Something went wrong.") {
    const response = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })
      ?.response?.data;
    if (response?.errors) {
      error.value = Object.values(response.errors).flat().join(" ");
      return;
    }
    error.value = response?.message || fallback;
  }

  async function fetchAll(params: Record<string, unknown> = {}) {
    loading.value = true;
    error.value = null;
    try {
      const response = await reviewService.list(params);
      items.value = response.data || [];
      meta.value = response.meta || null;
      return items.value;
    } catch (err) {
      setError(err, "Failed to load reviews.");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function create(payload: Record<string, unknown>) {
    saving.value = true;
    error.value = null;
    try {
      const response = await reviewService.create(payload);
      const item = response.data || response;
      items.value = [item, ...items.value];
      return item;
    } catch (err) {
      setError(err, "Failed to create review.");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function update(id: number | string, payload: Record<string, unknown>) {
    saving.value = true;
    error.value = null;
    try {
      const response = await reviewService.update(id, payload);
      const item = response.data || response;
      items.value = items.value.map((row) => (row.id === item.id ? item : row));
      return item;
    } catch (err) {
      setError(err, "Failed to update review.");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function updateStatus(id: number | string, status: string) {
    saving.value = true;
    error.value = null;
    try {
      const response = await reviewService.updateStatus(id, status);
      const item = response.data;
      items.value = items.value.map((row) => (row.id === item.id ? item : row));
      return item;
    } catch (err) {
      setError(err, "Failed to update status.");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function remove(id: number | string) {
    loading.value = true;
    error.value = null;
    try {
      await reviewService.remove(id);
      items.value = items.value.filter((row) => row.id !== Number(id));
    } catch (err) {
      setError(err, "Failed to delete review.");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    items,
    meta,
    loading,
    saving,
    error,
    fetchAll,
    create,
    update,
    updateStatus,
    remove,
  };
});
