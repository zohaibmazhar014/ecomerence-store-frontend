import { defineStore } from "pinia";
import { authService } from "~/services/auth.service";

export interface User {
  id: number;
  name: string;
  email: string;
  role?: "customer" | "admin";
  phone?: string | null;
  first_name?: string | null;
  last_name?: string | null;
}

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

function readStorage(key: string): string | null {
  if (!import.meta.client) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  if (!import.meta.client) return;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // ignore quota / private mode errors
  }
}

export const useAuthStore = defineStore("auth", () => {
  // Cookie keeps auth available during SSR refreshes.
  // localStorage is the client source of truth (visible in DevTools).
  const tokenCookie = useCookie<string | null>("auth_token", {
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });

  const user = ref<User | null>(null);
  const token = ref<string | null>(null);
  const ready = ref(false);

  const isAuthenticated = computed(() => !!token.value);
  const isAdmin = computed(() => user.value?.role === "admin");

  function persistToken(value: string | null) {
    token.value = value;
    tokenCookie.value = value;
    writeStorage(TOKEN_KEY, value);
  }

  function persistUser(value: User | null) {
    user.value = value;
    writeStorage(USER_KEY, value ? JSON.stringify(value) : null);
  }

  function setAuth(newUser: User, newToken: string) {
    persistToken(newToken);
    persistUser(newUser);
  }

  function logout() {
    persistToken(null);
    persistUser(null);
  }

  function hydrateFromStorage() {
    const savedToken =
      readStorage(TOKEN_KEY) || tokenCookie.value || null;
    const savedUserRaw = readStorage(USER_KEY);

    token.value = savedToken;
    // Keep cookie in sync if we recovered from localStorage only
    if (savedToken && tokenCookie.value !== savedToken) {
      tokenCookie.value = savedToken;
    }

    if (savedUserRaw) {
      try {
        user.value = JSON.parse(savedUserRaw) as User;
      } catch {
        user.value = null;
      }
    }
  }

  async function fetchUser() {
    if (!token.value) {
      persistUser(null);
      return null;
    }

    try {
      const data = await authService.me();
      persistUser(data);
      return data;
    } catch (error: any) {
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        logout();
      }
      return null;
    }
  }

  async function init() {
    if (ready.value) return;

    hydrateFromStorage();

    if (token.value) {
      await fetchUser();
    }

    ready.value = true;
  }

  async function login(email: string, password: string) {
    const { token: newToken, user: newUser } = await authService.login(
      email,
      password,
    );
    setAuth(newUser, newToken);
  }

  async function register(payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) {
    const { token: newToken, user: newUser } =
      await authService.register(payload);
    setAuth(newUser, newToken);
  }

  async function logoutRemote() {
    try {
      if (token.value) await authService.logout();
    } catch {
      // clear local session even if API call fails
    }
    logout();
  }

  async function updateProfile(payload: Record<string, unknown>) {
    const response = await authService.updateProfile(payload);
    const updated = (response as { user?: User }).user;
    if (updated) persistUser(updated);
    else await fetchUser();
    return updated || user.value;
  }

  return {
    user,
    token,
    ready,
    isAuthenticated,
    isAdmin,
    setAuth,
    logout,
    logoutRemote,
    hydrateFromStorage,
    fetchUser,
    init,
    login,
    register,
    updateProfile,
  };
});
