export default defineNuxtRouteMiddleware(async () => {
  const auth = useAuthStore();

  if (!auth.ready) {
    await auth.init();
  }

  if (auth.isAuthenticated) {
    return navigateTo(auth.isAdmin ? "/admin/dashboard" : "/");
  }
});
