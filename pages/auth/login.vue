<script setup lang="ts">
definePageMeta({
  layout: "auth",
  middleware: "guest",
});

const auth = useAuthStore();
const loading = ref(false);
const error = ref("");

const form = reactive({
  email: "",
  password: "",
});

const login = async () => {
  error.value = "";
  loading.value = true;

  try {
    await auth.login(form.email, form.password);
    await navigateTo(auth.isAdmin ? "/admin/dashboard" : "/");
  } catch (e: any) {
    const errors = e?.response?.data?.errors;
    if (errors) {
      error.value = Object.values(errors).flat().join(" ");
    } else {
      error.value = e?.response?.data?.message || "Invalid email or password.";
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="login-container">
    <div class="card">
      <h1>Welcome back</h1>
      <p>Sign in to ZH Sports</p>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <form @submit.prevent="login">
        <BaseInput
          id="login-email"
          v-model="form.email"
          label="Email"
          type="email"
          placeholder="Enter email"
          required
          autocomplete="email"
        />

        <BaseInput
          id="login-password"
          v-model="form.password"
          label="Password"
          type="password"
          placeholder="Password"
          required
          autocomplete="current-password"
        />

        <div class="forgot">
          <NuxtLink to="/auth/forgot-password">Forgot password?</NuxtLink>
        </div>

        <BaseButton
          type="submit"
          variant="primary"
          full-width
          :loading="loading"
          loading-text="Signing In..."
        >
          Login
        </BaseButton>
      </form>

      <div class="bottom">
        Don't have an account?
        <NuxtLink to="/auth/register">Register</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  width: 100%;
}

.card {
  width: 100%;
  background: var(--zh-cream, #faf8f4);
  padding: 2rem;
  border-radius: 4px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
}

h1 {
  margin: 0 0 0.35rem;
  font-family: var(--zh-font-display, sans-serif);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-size: 1.8rem;
  color: var(--zh-ink, #071a14);
}

p {
  color: var(--zh-muted, #5c6b63);
  margin-bottom: 1.5rem;
}

.forgot {
  text-align: right;
  margin-bottom: 18px;
}

.forgot a,
.bottom a {
  color: var(--zh-leaf, #1a6b45);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}

.error {
  background: #ffe5e5;
  color: #b91c1c;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.bottom {
  margin-top: 25px;
  text-align: center;
  color: var(--zh-muted, #5c6b63);
}
</style>
