import { apiGet, apiPost } from "~/services/api";

export const adminDashboardService = {
  overview(params: Record<string, unknown> = {}) {
    return apiGet("/admin/dashboard", { params });
  },

  notifications() {
    return apiGet("/admin/notifications");
  },

  updateReviewStatus(id: number | string, status: string) {
    return apiPost(`/admin/reviews/${id}/status`, { status });
  },
};
