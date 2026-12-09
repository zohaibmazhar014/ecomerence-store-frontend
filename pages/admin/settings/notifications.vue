<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>Notification Settings</h1>
        <p>Manage system and customer notifications.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section class="card">
        <div class="card-body">
          <h2>Email Notifications</h2>
          <div class="toggle-grid">
            <label v-for="item in emailToggles" :key="item.key" class="toggle-row">
              <input v-model="form[item.key]" type="checkbox" class="checkbox-input" />
              <span><strong>{{ item.label }}</strong></span>
            </label>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Admin Notifications</h2>
          <div class="toggle-grid">
            <label class="toggle-row">
              <input v-model="form.admin_notifications" type="checkbox" class="checkbox-input" />
              <span><strong>Admin Notifications</strong></span>
            </label>
            <label class="toggle-row">
              <input v-model="form.browser_notifications" type="checkbox" class="checkbox-input" />
              <span><strong>Browser Notifications</strong></span>
            </label>
            <label class="toggle-row">
              <input v-model="form.in_app_notifications" type="checkbox" class="checkbox-input" />
              <span><strong>In-App Notifications</strong></span>
            </label>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>SMS Notifications (Optional)</h2>
          <div class="toggle-grid">
            <label class="toggle-row">
              <input v-model="form.enable_sms" type="checkbox" class="checkbox-input" />
              <span><strong>Enable SMS</strong></span>
            </label>
          </div>
          <div class="form-grid mt">
            <BaseMultiselect
              v-model="form.sms_provider"
              :options="options.sms_providers"
              label="label"
              value-prop="value"
              text-label="SMS Provider"
              :can-clear="true"
            />
            <BaseInput v-model="form.sms_api_key" label="API Key" />
            <BaseInput
              v-model="form.sms_api_secret"
              type="password"
              :label="form.has_sms_api_secret ? 'API Secret (leave blank to keep)' : 'API Secret'"
              class="span-2"
              autocomplete="new-password"
            />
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
const error = ref("");
const formError = ref("");

const emailToggles = [
  { key: "email_new_order", label: "New Order" },
  { key: "email_order_shipped", label: "Order Shipped" },
  { key: "email_order_delivered", label: "Order Delivered" },
  { key: "email_refund_requested", label: "Refund Requested" },
  { key: "email_return_requested", label: "Return Requested" },
  { key: "email_new_customer", label: "New Customer" },
  { key: "email_new_review", label: "New Review" },
  { key: "email_low_stock_alert", label: "Low Stock Alert" },
] as const;

const form = reactive<Record<string, any>>({
  email_new_order: true,
  email_order_shipped: true,
  email_order_delivered: true,
  email_refund_requested: true,
  email_return_requested: true,
  email_new_customer: true,
  email_new_review: true,
  email_low_stock_alert: true,
  admin_notifications: true,
  browser_notifications: true,
  in_app_notifications: true,
  enable_sms: false,
  sms_provider: "",
  sms_api_key: "",
  sms_api_secret: "",
  has_sms_api_secret: false,
});

const options = reactive({
  sms_providers: [] as { label: string; value: string }[],
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const [settingsRes, optionsRes] = await Promise.all([
      storeSettingService.getNotifications(),
      storeSettingService.notificationOptions(),
    ]);
    Object.assign(form, settingsRes.data || {}, { sms_api_secret: "" });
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
    const payload = { ...form };
    delete payload.has_sms_api_secret;
    if (!payload.sms_api_secret) delete payload.sms_api_secret;
    const res = await storeSettingService.updateNotifications(payload);
    Object.assign(form, res.data || {}, { sms_api_secret: "" });
    Swal.fire({ toast: true, icon: "success", title: "Settings saved", timer: 1800, showConfirmButton: false, position: "top-end" });
  } catch (err: any) {
    formError.value = err?.response?.data?.message || Object.values(err?.response?.data?.errors || {}).flat().join(" ") || "Failed to save.";
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<style scoped lang="scss">
@import "~/assets/scss/admin/settings-page";
</style>
