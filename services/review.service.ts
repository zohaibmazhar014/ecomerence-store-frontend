import { createResourceService } from "~/services/resource.service";
import { apiPost } from "~/services/api";

const base = createResourceService("admin/reviews");

export const reviewService = {
  ...base,

  updateStatus(id: number | string, status: string) {
    return apiPost(`/admin/reviews/${id}/status`, { status });
  },
};
