import { apiGet, apiPost, apiPut, multipartConfig } from "~/services/api";

export const storeSettingService = {
  get() {
    return apiGet("/admin/settings/general");
  },
  options() {
    return apiGet("/admin/settings/general/options");
  },
  update(payload: FormData | Record<string, unknown>) {
    if (payload instanceof FormData) {
      return apiPost("/admin/settings/general", payload, multipartConfig);
    }
    return apiPost("/admin/settings/general", payload);
  },

  getStore() {
    return apiGet("/admin/settings/store");
  },
  storeOptions() {
    return apiGet("/admin/settings/store/options");
  },
  updateStore(payload: Record<string, unknown>) {
    return apiPost("/admin/settings/store", payload);
  },

  getTax() {
    return apiGet("/admin/settings/tax");
  },
  taxOptions() {
    return apiGet("/admin/settings/tax/options");
  },
  updateTax(payload: Record<string, unknown>) {
    return apiPost("/admin/settings/tax", payload);
  },

  getEmail() {
    return apiGet("/admin/settings/email");
  },
  emailOptions() {
    return apiGet("/admin/settings/email/options");
  },
  updateEmail(payload: Record<string, unknown>) {
    return apiPost("/admin/settings/email", payload);
  },
  testEmail(to: string) {
    return apiPost("/admin/settings/email/test", { to });
  },

  getPayment() {
    return apiGet("/admin/settings/payment");
  },
  updatePayment(gateways: Record<string, unknown>[]) {
    return apiPost("/admin/settings/payment", { gateways });
  },
  updatePaymentGateway(id: number | string, payload: Record<string, unknown>) {
    return apiPut(`/admin/settings/payment/${id}`, payload);
  },

  getShipping() {
    return apiGet("/admin/settings/shipping");
  },
  shippingOptions() {
    return apiGet("/admin/settings/shipping/options");
  },
  updateShipping(payload: Record<string, unknown>) {
    return apiPost("/admin/settings/shipping", payload);
  },

  getNotifications() {
    return apiGet("/admin/settings/notifications");
  },
  notificationOptions() {
    return apiGet("/admin/settings/notifications/options");
  },
  updateNotifications(payload: Record<string, unknown>) {
    return apiPost("/admin/settings/notifications", payload);
  },

  getSystem() {
    return apiGet("/admin/settings/system");
  },
  systemOptions() {
    return apiGet("/admin/settings/system/options");
  },
  updateSystem(payload: FormData | Record<string, unknown>) {
    if (payload instanceof FormData) {
      return apiPost("/admin/settings/system", payload, multipartConfig);
    }
    return apiPost("/admin/settings/system", payload);
  },
  clearCache(type: string) {
    return apiPost("/admin/settings/system/cache", { type });
  },

  publicGet() {
    return apiGet("/shop/settings");
  },
};
