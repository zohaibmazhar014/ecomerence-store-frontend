import type { AxiosInstance, AxiosRequestConfig } from "axios";

export function useApi(): AxiosInstance {
  const { $api } = useNuxtApp();
  return $api as AxiosInstance;
}

export async function apiGet<T = any>(url: string, config?: AxiosRequestConfig) {
  const { data } = await useApi().get<T>(url, config);
  return data as T;
}

export async function apiPost<T = any>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
) {
  const { data } = await useApi().post<T>(url, body, config);
  return data as T;
}

export async function apiPut<T = any>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
) {
  const { data } = await useApi().put<T>(url, body, config);
  return data as T;
}

export async function apiDelete<T = any>(url: string, config?: AxiosRequestConfig) {
  const { data } = await useApi().delete<T>(url, config);
  return data as T;
}

export const multipartConfig: AxiosRequestConfig = {
  headers: { "Content-Type": "multipart/form-data" },
};

export function toFormData(payload: Record<string, unknown>): FormData {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;

    if (value instanceof File) {
      formData.append(key, value);
      return;
    }

    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
      return;
    }

    if (typeof value === "boolean") {
      formData.append(key, value ? "1" : "0");
      return;
    }

    if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
      return;
    }

    formData.append(key, String(value));
  });

  return formData;
}

export function payloadHasFile(payload: Record<string, unknown>) {
  return Object.values(payload).some((value) => value instanceof File);
}
