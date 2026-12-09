<template>
  <div class="profile-page">
    <div class="page-header">
      <div>
        <h1>Profile</h1>
        <p>Manage your admin account details and password.</p>
      </div>
    </div>

    <div class="profile-layout">
      <aside class="card profile-card">
        <div class="card-body profile-summary">
          <div class="avatar">
            <img src="@/assets/images/profile.jpg" alt="Profile" />
          </div>
          <h2>{{ auth.user?.name || "Admin" }}</h2>
          <p class="muted">{{ auth.user?.email }}</p>
          <span class="role-badge">{{ auth.user?.role || "admin" }}</span>
        </div>
      </aside>

      <div class="forms">
        <section class="card">
          <div class="card-body">
            <h3>Account Information</h3>
            <form class="form-grid" @submit.prevent="saveProfile">
              <BaseInput v-model="form.first_name" label="First Name" />
              <BaseInput v-model="form.last_name" label="Last Name" />
              <BaseInput v-model="form.name" label="Display Name" required class="span-2" />
              <BaseInput v-model="form.email" type="email" label="Email" required />
              <BaseInput v-model="form.phone" label="Phone" />
              <div v-if="profileError" class="wizard-alert error span-2">{{ profileError }}</div>
              <div class="actions span-2">
                <BaseButton type="submit" :loading="savingProfile">Save Changes</BaseButton>
              </div>
            </form>
          </div>
        </section>

        <section class="card">
          <div class="card-body">
            <h3>Change Password</h3>
            <form class="form-grid" @submit.prevent="savePassword">
              <BaseInput
                v-model="passwordForm.current_password"
                type="password"
                label="Current Password"
                required
                class="span-2"
              />
              <BaseInput
                v-model="passwordForm.password"
                type="password"
                label="New Password"
                required
              />
              <BaseInput
                v-model="passwordForm.password_confirmation"
                type="password"
                label="Confirm New Password"
                required
              />
              <div v-if="passwordError" class="wizard-alert error span-2">{{ passwordError }}</div>
              <div class="actions span-2">
                <BaseButton type="submit" :loading="savingPassword">Update Password</BaseButton>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from "sweetalert2";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const auth = useAuthStore();

const form = reactive({
  first_name: "",
  last_name: "",
  name: "",
  email: "",
  phone: "",
});

const passwordForm = reactive({
  current_password: "",
  password: "",
  password_confirmation: "",
});

const savingProfile = ref(false);
const savingPassword = ref(false);
const profileError = ref("");
const passwordError = ref("");

function syncForm() {
  form.first_name = auth.user?.first_name || "";
  form.last_name = auth.user?.last_name || "";
  form.name = auth.user?.name || "";
  form.email = auth.user?.email || "";
  form.phone = auth.user?.phone || "";
}

function toast(title: string) {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: "success",
    title,
    timer: 1800,
    showConfirmButton: false,
  });
}

async function saveProfile() {
  savingProfile.value = true;
  profileError.value = "";
  try {
    await auth.updateProfile({
      first_name: form.first_name || null,
      last_name: form.last_name || null,
      name: form.name,
      email: form.email,
      phone: form.phone || null,
    });
    syncForm();
    toast("Profile updated");
  } catch (err: any) {
    profileError.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {}).flat().join(" ") ||
      "Failed to update profile.";
  } finally {
    savingProfile.value = false;
  }
}

async function savePassword() {
  savingPassword.value = true;
  passwordError.value = "";
  try {
    await auth.updateProfile({ ...passwordForm });
    passwordForm.current_password = "";
    passwordForm.password = "";
    passwordForm.password_confirmation = "";
    toast("Password updated");
  } catch (err: any) {
    passwordError.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {}).flat().join(" ") ||
      "Failed to update password.";
  } finally {
    savingPassword.value = false;
  }
}

onMounted(async () => {
  await auth.fetchUser();
  syncForm();
});
</script>

<style scoped>
.profile-page {
  display: grid;
  gap: 1rem;
}

.page-header h1 {
  margin: 0;
}

.page-header p,
.muted {
  margin: 0.35rem 0 0;
  color: #64748b;
}

.profile-layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.profile-summary {
  text-align: center;
  display: grid;
  justify-items: center;
  gap: 0.5rem;
}

.avatar {
  width: 88px;
  height: 88px;
  border-radius: 999px;
  overflow: hidden;
  background: #eef2ff;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-summary h2 {
  margin: 0.35rem 0 0;
  font-size: 1.1rem;
}

.role-badge {
  display: inline-block;
  margin-top: 0.35rem;
  background: #eff6ff;
  color: #1d4ed8;
  border-radius: 999px;
  padding: 0.2rem 0.7rem;
  font-size: 0.8rem;
  text-transform: capitalize;
}

.forms {
  display: grid;
  gap: 1rem;
}

.card-body h3 {
  margin: 0 0 1rem;
  font-size: 1.05rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
}

.span-2 {
  grid-column: span 2;
}

.actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 900px) {
  .profile-layout,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
