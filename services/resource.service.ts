import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  multipartConfig,
  payloadHasFile,
  toFormData,
} from "~/services/api";

/** Shared factory for simple admin CRUD resources */
export function createResourceService(endpoint: string) {
  return {
    list(params: Record<string, unknown> = {}) {
      return apiGet(`/${endpoint}`, { params });
    },

    async get(id: number | string) {
      const response = await apiGet<{ data: any }>(`/${endpoint}/${id}`);
      return response.data;
    },

    async create(payload: Record<string, unknown>) {
      if (payloadHasFile(payload)) {
        const response = await apiPost<{ data: any }>(
          `/${endpoint}`,
          toFormData(payload),
          multipartConfig,
        );
        return response.data;
      }
      const response = await apiPost<{ data: any }>(`/${endpoint}`, payload);
      return response.data;
    },

    async update(id: number | string, payload: Record<string, unknown>) {
      if (payloadHasFile(payload)) {
        const body = toFormData(payload);
        body.append("_method", "PUT");
        const response = await apiPost<{ data: any }>(
          `/${endpoint}/${id}`,
          body,
          multipartConfig,
        );
        return response.data;
      }
      const response = await apiPut<{ data: any }>(`/${endpoint}/${id}`, payload);
      return response.data;
    },

    async remove(id: number | string) {
      await apiDelete(`/${endpoint}/${id}`);
    },
  };
}
