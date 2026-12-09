import { defineStore } from "pinia";
import { adminOrderService } from "~/services/admin-order.service";

export const useAdminOrderStore = defineStore("adminOrders", () => {
  const items = ref<Record<string, any>[]>([]);
  const current = ref<Record<string, any> | null>(null);
  const dashboard = ref<Record<string, any> | null>(null);
  const meta = ref<Record<string, any> | null>(null);
  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);
  const listMeta = ref<{
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  } | null>(null);

  function setError(err: unknown, fallback = "Something went wrong.") {
    const response = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })
      ?.response?.data;
    if (response?.errors) {
      error.value = Object.values(response.errors).flat().join(" ");
      return;
    }
    error.value = response?.message || fallback;
  }

  async function fetchDashboard() {
    const response = await adminOrderService.dashboard();
    dashboard.value = response.data;
    return dashboard.value;
  }

  async function fetchMeta() {
    const response = await adminOrderService.meta();
    meta.value = response.data;
    return meta.value;
  }

  async function fetchOrders(params: Record<string, unknown> = {}) {
    loading.value = true;
    error.value = null;
    try {
      const response = await adminOrderService.list(params);
      items.value = response.data || [];
      listMeta.value = response.meta || null;
      return items.value;
    } catch (err) {
      setError(err, "Failed to load orders.");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchOrder(id: number | string) {
    loading.value = true;
    error.value = null;
    try {
      current.value = await adminOrderService.get(id);
      return current.value;
    } catch (err) {
      setError(err, "Failed to load order.");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function run(action: () => Promise<any>, fallback: string) {
    saving.value = true;
    error.value = null;
    try {
      const response = await action();
      if (response?.data?.order_number && response?.data?.items) {
        current.value = response.data;
      }
      return response;
    } catch (err) {
      setError(err, fallback);
      throw err;
    } finally {
      saving.value = false;
    }
  }

  return {
    items,
    current,
    dashboard,
    meta,
    loading,
    saving,
    error,
    listMeta,
    fetchDashboard,
    fetchMeta,
    fetchOrders,
    fetchOrder,
    updateStatus: (id: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.updateStatus(id, payload), "Failed to update status."),
    updatePaymentStatus: (id: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.updatePaymentStatus(id, payload), "Failed to update payment."),
    updateShipping: (id: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.updateShipping(id, payload), "Failed to update shipping."),
    cancel: (id: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.cancel(id, payload), "Failed to cancel order."),
    refund: (id: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.refund(id, payload), "Failed to refund order."),
    addNote: (id: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.addNote(id, payload), "Failed to add note."),
    createReturn: (id: number | string, formData: FormData) =>
      run(() => adminOrderService.createReturn(id, formData), "Failed to create return."),
    updateReturn: (returnId: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.updateReturn(returnId, payload), "Failed to update return."),
    remove: (id: number | string) =>
      run(() => adminOrderService.remove(id), "Failed to delete order."),
    restore: (id: number | string) =>
      run(() => adminOrderService.restore(id), "Failed to restore order."),
    bulk: (payload: Record<string, unknown>) =>
      run(() => adminOrderService.bulk(payload), "Bulk action failed."),
    update: (id: number | string, payload: Record<string, unknown>) =>
      run(() => adminOrderService.update(id, payload), "Failed to update order."),
  };
});
