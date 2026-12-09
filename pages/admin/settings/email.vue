<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>Email Settings</h1>
        <p>SMTP configuration for transactional emails.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section class="card">
        <div class="card-body">
          <h2>SMTP</h2>
          <div class="form-grid">
            <BaseMultiselect
              v-model="form.mail_driver"
              :options="options.mail_drivers"
              label="label"
              value-prop="value"
              text-label="Mail Driver"
              :can-clear="false"
            />
            <BaseMultiselect
              v-model="form.encryption"
              :options="options.encryptions"
              label="label"
              value-prop="value"
              text-label="Encryption"
              :can-clear="false"
            />
            <BaseInput v-model="form.smtp_host" label="SMTP Host" />
            <BaseInput v-model.number="form.smtp_port" type="number" label="SMTP Port" />
            <BaseInput v-model="form.username" label="Username" />
            <BaseInput
              v-model="form.password"
              type="password"
              :label="form.has_password ? 'Password (leave blank to keep)' : 'Password'"
              autocomplete="new-password"
            />
            <BaseInput v-model="form.from_email" type="email" label="From Email" />
            <BaseInput v-model="form.from_name" label="From Name" />
            <BaseInput v-model="form.reply_to_email" type="email" label="Reply-To Email" class="span-2" />
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Test Email</h2>
          <div class="form-grid">
            <BaseInput v-model="testTo" type="email" label="Send Test To" />
            <div class="footer-actions" style="align-items: end">
              <BaseButton type="button" variant="secondary" :loading="testing" @click="sendTest">
                Send Test Email
              </BaseButton>
            </div>
          </div>
        </div>
      </section>

      <div v-if="formError" class="wizard-alert error">{{ formError }}</div>
      <div class="footer-actions">
        <BaseButton type="submit" :loading="saving">Save Settings</BaseButton>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import Swal from "sweetalert2";
import { storeSettingService } from "~/services/store-setting.service";

definePageMeta({ layout: "admin", middleware: "admin" });

const loading = ref(true);
const saving = ref(false);
const testing = ref(false);
const error = ref("");
const formError = ref("");
const testTo = ref("");

const form = reactive({
  mail_driver: "smtp",
  smtp_host: "",
  smtp_port: 587,
  username: "",
  password: "",
  encryption: "tls",
  from_email: "",
  from_name: "",
  reply_to_email: "",
  has_password: false,
});

const options = reactive({
  mail_drivers: [] as { label: string; value: string }[],
  encryptions: [] as { label: string; value: string }[],
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const [settingsRes, optionsRes] = await Promise.all([
      storeSettingService.getEmail(),
      storeSettingService.emailOptions(),
    ]);
    Object.assign(form, settingsRes.data || {}, { password: "" });
    Object.assign(options, optionsRes.data || {});
  } catch (err: any) {
    error.value = err?.response?.data?.message || "Failed to load settings.";
  } finally {
    loading.value = false;
  }
}

async function save() {
  saving.value = true;
  formError.value = "";
  try {
    const payload: Record<string, unknown> = { ...form };
    delete payload.has_password;
    if (!payload.password) delete payload.password;
    const res = await storeSettingService.updateEmail(payload);
    Object.assign(form, res.data || {}, { password: "" });
    Swal.fire({ toast: true, icon: "success", title: "Settings saved", timer: 1800, showConfirmButton: false, position: "top-end" });
  } catch (err: any) {
    formError.value = err?.response?.data?.message || Object.values(err?.response?.data?.errors || {}).flat().join(" ") || "Failed to save.";
  } finally {
    saving.value = false;
  }
}

async function sendTest() {
  if (!testTo.value) {
    formError.value = "Enter an email address for the test.";
    return;
  }
  testing.value = true;
  formError.value = "";
  try {
    await storeSettingService.testEmail(testTo.value);
    Swal.fire({ toast: true, icon: "success", title: "Test email sent", timer: 1800, showConfirmButton: false, position: "top-end" });
  } catch (err: any) {
    formError.value = err?.response?.data?.message || "Failed to send test email.";
  } finally {
    testing.value = false;
  }
}

onMounted(load);
</script>

<style scoped lang="scss">
@import "~/assets/scss/admin/settings-page";
</style>
