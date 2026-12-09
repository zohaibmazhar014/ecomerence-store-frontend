import { apiDelete, apiGet, apiPost, apiPut } from "~/services/api";

const base = "/admin/orders";

export const adminOrderService = {
  dashboard() {
    return apiGet(`${base}/dashboard`);
  },

  meta() {
    return apiGet(`${base}/meta`);
  },

  list(params: Record<string, unknown> = {}) {
    return apiGet(base, { params });
  },

  async get(id: number | string) {
    const response = await apiGet<{ data: any }>(`${base}/${id}`);
    return response.data;
  },

  update(id: number | string, payload: Record<string, unknown>) {
    return apiPut(`${base}/${id}`, payload);
  },

  updateStatus(id: number | string, payload: Record<string, unknown>) {
    return apiPost(`${base}/${id}/status`, payload);
  },

  updatePaymentStatus(id: number | string, payload: Record<string, unknown>) {
    return apiPost(`${base}/${id}/payment-status`, payload);
  },

  updateShipping(id: number | string, payload: Record<string, unknown>) {
    return apiPost(`${base}/${id}/shipping`, payload);
  },

  cancel(id: number | string, payload: Record<string, unknown>) {
    return apiPost(`${base}/${id}/cancel`, payload);
  },

  refund(id: number | string, payload: Record<string, unknown>) {
    return apiPost(`${base}/${id}/refund`, payload);
  },

  addNote(id: number | string, payload: Record<string, unknown>) {
    return apiPost(`${base}/${id}/notes`, payload);
  },

  createReturn(id: number | string, formData: FormData) {
    return apiPost(`${base}/${id}/returns`, formData);
  },

  updateReturn(returnId: number | string, payload: Record<string, unknown>) {
    return apiPut(`/admin/order-returns/${returnId}`, payload);
  },

  remove(id: number | string) {
    return apiDelete(`${base}/${id}`);
  },

  restore(id: number | string) {
    return apiPost(`${base}/${id}/restore`);
  },

  bulk(payload: Record<string, unknown>) {
    return apiPost(`${base}/bulk`, payload);
  },

  invoice(id: number | string) {
    return apiGet(`${base}/${id}/invoice`);
  },

  shippingLabel(id: number | string) {
    return apiGet(`${base}/${id}/shipping-label`);
  },

  exportUrl(params: Record<string, unknown> = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.set(key, String(value));
      }
    });
    return `${base}/export?${query.toString()}`;
  },
};
