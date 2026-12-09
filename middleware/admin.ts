export default defineNuxtRouteMiddleware(async () => {
  const auth = useAuthStore();

  if (!auth.ready) {
    await auth.init();
  }

  if (!auth.isAuthenticated) {
    return navigateTo("/auth/login");
  }

  if (!auth.user) {
    await auth.fetchUser();
  }

  if (!auth.isAdmin) {
    return navigateTo("/");
  }
});
