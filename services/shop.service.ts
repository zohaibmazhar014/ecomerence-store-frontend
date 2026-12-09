import { apiGet, apiPost } from "~/services/api";

export const shopService = {
  listProducts(params: Record<string, unknown> = {}) {
    return apiGet("/shop/products", { params });
  },

  async getProduct(slug: string) {
    const response = await apiGet<{ data: any }>(`/shop/products/${slug}`);
    return response.data;
  },

  listReviews(slug: string) {
    return apiGet(`/shop/products/${slug}/reviews`);
  },

  submitReview(slug: string, payload: Record<string, unknown>) {
    return apiPost(`/shop/products/${slug}/reviews`, payload);
  },
};

export const checkoutService = {
  paymentMethods() {
    return apiGet("/checkout/payment-methods");
  },

  quote(payload: Record<string, unknown>) {
    return apiPost("/checkout/quote", payload);
  },

  applyCoupon(payload: Record<string, unknown>) {
    return apiPost("/checkout/coupon", payload);
  },

  placeOrder(payload: Record<string, unknown>) {
    return apiPost("/checkout/place-order", payload);
  },

  async getOrder(orderNumber: string) {
    const response = await apiGet<{ data: any }>(`/orders/${orderNumber}`);
    return response.data;
  },

  addresses() {
    return apiGet("/checkout/addresses");
  },

  saveAddress(payload: Record<string, unknown>) {
    return apiPost("/checkout/addresses", payload);
  },
};
