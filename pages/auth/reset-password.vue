<script setup lang="ts">
import { authService } from "~/services/auth.service";

definePageMeta({
  layout: "auth",
  middleware: "guest",
});

const route = useRoute();
const loading = ref(false);
const error = ref("");
const success = ref("");

const form = reactive({
  email: String(route.query.email || ""),
  token: String(route.query.token || ""),
  password: "",
  password_confirmation: "",
});

const submit = async () => {
  error.value = "";
  success.value = "";
  loading.value = true;

  try {
    const data = await authService.resetPassword(form);
    success.value = data.message || "Password reset successfully.";
    setTimeout(() => navigateTo("/auth/login"), 1500);
  } catch (e: any) {
    const errors = e?.response?.data?.errors;
    if (errors) {
      error.value = Object.values(errors).flat().join(" ");
    } else {
      error.value = e?.response?.data?.message || "Unable to reset password.";
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="auth-page">
    <div class="card">
      <h1>Reset password</h1>
      <p>Choose a new password for your account</p>

      <div v-if="!form.token" class="error">
        Invalid or missing reset token. Request a new link.
      </div>

      <div v-if="error" class="error">
        {{ error }}
      </div>

      <div v-if="success" class="success">
        {{ success }}
      </div>

      <form v-if="form.token && !success" @submit.prevent="submit">
        <BaseInput
          id="reset-email"
          v-model="form.email"
          label="Email"
          type="email"
          placeholder="Enter email"
          required
          autocomplete="email"
        />

        <BaseInput
          id="reset-password"
          v-model="form.password"
          label="New password"
          type="password"
          placeholder="New password"
          required
          autocomplete="new-password"
        />

        <BaseInput
          id="reset-password-confirmation"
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
          loading-text="Saving..."
        >
          Reset password
        </BaseButton>
      </form>

      <div class="bottom">
        <NuxtLink to="/auth/login">Back to login</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  align-items: center;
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
  color: var(--zh-ink, #071a14);
}

p {
  color: var(--zh-muted, #5c6b63);
  margin-bottom: 25px;
}

.error {
  background: #ffe5e5;
  color: #d11a2a;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.success {
  background: #e7f8ed;
  color: #0f7a3a;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.bottom {
  margin-top: 25px;
  text-align: center;
}

.bottom a {
  color: var(--zh-leaf, #1a6b45);
  font-weight: 600;
  text-decoration: none;
}
</style>
