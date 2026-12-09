import axios from "axios";
import { useAuthStore } from "~/stores/auth";

function resolveToken(): string | null {
  if (import.meta.client) {
    try {
      const fromStorage = localStorage.getItem("auth_token");
      if (fromStorage) return fromStorage;
    } catch {
      // ignore
    }
  }

  const cookie = useCookie<string | null>("auth_token");
  if (cookie.value) return cookie.value;

  try {
    const auth = useAuthStore();
    return auth.token;
  } catch {
    return null;
  }
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();

  const api = axios.create({
    baseURL: config.public.apiBase,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });

  api.interceptors.request.use((request) => {
    const bearer = resolveToken();

    if (bearer) {
      request.headers.Authorization = `Bearer ${bearer}`;
    }

    return request;
  });

  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401 && import.meta.client) {
        const url = String(error?.config?.url || "");
        const isAuthAttempt =
          url.includes("/login") ||
          url.includes("/register") ||
          url.includes("/forgot-password") ||
          url.includes("/reset-password");

        if (!isAuthAttempt) {
          try {
            const auth = useAuthStore();
            if (auth.token) auth.logout();
          } catch {
            // pinia may be unavailable during early boot
          }
        }
      }
      return Promise.reject(error);
    },
  );

  return {
    provide: {
      api,
    },
  };
});
