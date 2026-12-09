<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>Payment Settings</h1>
        <p>Enable and configure payment gateways.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section
        v-for="gateway in gateways"
        :key="gateway.gateway"
        class="card"
      >
        <div class="card-body gateway-card">
          <div class="gateway-head">
            <div>
              <h3>{{ gatewayLabel(gateway.gateway) }}</h3>
              <p class="muted">{{ gateway.description }}</p>
            </div>
            <label class="toggle-row">
              <input v-model="gateway.enabled" type="checkbox" class="checkbox-input" />
              <span><strong>Enable</strong></span>
            </label>
          </div>

          <div class="form-grid">
            <BaseInput v-model="gateway.display_name" label="Display Name" />
            <BaseMultiselect
              v-model="gateway.mode"
              :options="modeOptions"
              label="label"
              value-prop="value"
              text-label="Mode"
              :can-clear="false"
            />
            <BaseInput
              v-model="gateway.api_key"
              label="API Key"
              :placeholder="needsKeys(gateway.gateway) ? 'API / Merchant key' : 'Optional'"
            />
            <BaseInput
              v-model="gateway.secret_key"
              type="password"
              :label="gateway.has_secret_key ? 'Secret Key (leave blank to keep)' : 'Secret Key'"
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

type GatewayForm = {
  gateway: string;
  display_name: string;
  enabled: boolean;
  api_key: string | null;
  secret_key: string;
  mode: string;
  description: string | null;
  has_secret_key?: boolean;
};

const loading = ref(true);
const saving = ref(false);
const error = ref("");
const formError = ref("");
const gateways = ref<GatewayForm[]>([]);

const modeOptions = [
  { label: "Sandbox Mode", value: "sandbox" },
  { label: "Production Mode", value: "production" },
];

const labels: Record<string, string> = {
  cod: "Cash on Delivery",
  bank_transfer: "Bank Transfer",
  stripe: "Stripe",
  paypal: "PayPal",
  jazzcash: "JazzCash",
  easypaisa: "EasyPaisa",
};

function gatewayLabel(id: string) {
  return labels[id] || id;
}

function needsKeys(id: string) {
  return !["cod", "bank_transfer"].includes(id);
}

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const res = await storeSettingService.getPayment();
    gateways.value = (res.data || []).map((row: any) => ({
      ...row,
      secret_key: "",
      api_key: row.api_key || "",
    }));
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
    const payload = gateways.value.map((g) => {
      const row: Record<string, unknown> = {
        gateway: g.gateway,
        enabled: g.enabled,
        display_name: g.display_name,
        api_key: g.api_key || null,
        mode: g.mode,
        description: g.description,
      };
      if (g.secret_key) row.secret_key = g.secret_key;
      return row;
    });
    const res = await storeSettingService.updatePayment(payload);
    gateways.value = (res.data || []).map((row: any) => ({
      ...row,
      secret_key: "",
      api_key: row.api_key || "",
    }));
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
