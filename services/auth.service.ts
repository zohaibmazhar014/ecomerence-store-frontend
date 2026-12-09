import { apiDelete, apiGet, apiPost, apiPut, multipartConfig, payloadHasFile, toFormData } from "~/services/api";

export const authService = {
  login(email: string, password: string) {
    return apiPost("/login", { email, password });
  },

  register(payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) {
    return apiPost("/register", payload);
  },

  me() {
    return apiGet("/user");
  },

  updateProfile(payload: Record<string, unknown>) {
    return apiPut("/user/profile", payload);
  },

  logout() {
    return apiPost("/logout");
  },

  forgotPassword(email: string) {
    return apiPost("/forgot-password", { email });
  },

  resetPassword(payload: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }) {
    return apiPost("/reset-password", payload);
  },
};
