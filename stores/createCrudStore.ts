import { defineStore } from "pinia";
import { createResourceService } from "~/services/resource.service";

export function createCrudStore(storeId: string, endpoint: string) {
  const service = createResourceService(endpoint);

  return defineStore(storeId, () => {
    const items = ref<Record<string, any>[]>([]);
    const current = ref<Record<string, any> | null>(null);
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
      const response = (
        err as {
          response?: {
            data?: { message?: string; errors?: Record<string, string[]> };
          };
        }
      )?.response?.data;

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
        const response = await service.list(params);
        items.value = Array.isArray(response.data) ? response.data : [];
        meta.value = response.meta ?? null;
        return items.value;
      } catch (err) {
        setError(err, "Failed to load data.");
        throw err;
      } finally {
        loading.value = false;
      }
    }

    async function fetchOne(id: number | string) {
      loading.value = true;
      error.value = null;
      try {
        current.value = await service.get(id);
        return current.value;
      } catch (err) {
        setError(err, "Failed to load item.");
        throw err;
      } finally {
        loading.value = false;
      }
    }

    async function create(payload: Record<string, unknown>) {
      saving.value = true;
      error.value = null;
      try {
        const item = await service.create(payload);
        items.value = [item, ...items.value];
        return item;
      } catch (err) {
        setError(err, "Failed to create.");
        throw err;
      } finally {
        saving.value = false;
      }
    }

    async function update(id: number | string, payload: Record<string, unknown>) {
      saving.value = true;
      error.value = null;
      try {
        const item = await service.update(id, payload);
        items.value = items.value.map((row) =>
          row.id === item.id ? item : row,
        );
        current.value = item;
        return item;
      } catch (err) {
        setError(err, "Failed to update.");
        throw err;
      } finally {
        saving.value = false;
      }
    }

    async function remove(id: number | string) {
      loading.value = true;
      error.value = null;
      try {
        await service.remove(id);
        items.value = items.value.filter((row) => row.id !== Number(id));
      } catch (err) {
        setError(err, "Failed to delete.");
        throw err;
      } finally {
        loading.value = false;
      }
    }

    return {
      items,
      current,
      meta,
      loading,
      saving,
      error,
      fetchAll,
      fetchOne,
      create,
      update,
      remove,
    };
  });
}
