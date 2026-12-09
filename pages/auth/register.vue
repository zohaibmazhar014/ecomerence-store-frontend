<script setup lang="ts">
definePageMeta({
  layout: "auth",
  middleware: "guest",
});

const auth = useAuthStore();
const loading = ref(false);
const error = ref("");

const form = reactive({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
});

const register = async () => {
  error.value = "";
  loading.value = true;

  try {
    await auth.register(form);
    await navigateTo(auth.isAdmin ? "/admin/dashboard" : "/");
  } catch (e: any) {
    const errors = e?.response?.data?.errors;
    if (errors) {
      error.value = Object.values(errors).flat().join(" ");
    } else {
      error.value = e?.response?.data?.message || "Registration failed.";
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="auth-page">
    <div class="card">
      <h1>Create account</h1>
      <p>Join ZH Sports and start shopping</p>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <form @submit.prevent="register">
        <BaseInput
          id="register-name"
          v-model="form.name"
          label="Name"
          type="text"
          placeholder="Your name"
          required
          autocomplete="name"
        />

        <BaseInput
          id="register-email"
          v-model="form.email"
          label="Email"
          type="email"
          placeholder="Enter email"
          required
          autocomplete="email"
        />

        <BaseInput
          id="register-password"
          v-model="form.password"
          label="Password"
          type="password"
          placeholder="Password"
          required
          autocomplete="new-password"
        />

        <BaseInput
          id="register-password-confirmation"
          v-model="form.password_confirmation"
          label="Confirm password"
          type="password"
          placeholder="Confirm password"
          required
          autocomplete="new-password"
        />

        <BaseButton
          type="submit"
          variant="primary"
          full-width
          :loading="loading"
          loading-text="Creating account..."
        >
          Register
        </BaseButton>
      </form>

      <div class="bottom">
        Already have an account?
        <NuxtLink to="/auth/login">Login</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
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

.bottom a {
  color: var(--zh-leaf, #1a6b45);
  font-weight: 600;
  text-decoration: none;
}
</style>
