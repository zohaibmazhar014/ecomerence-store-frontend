<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>Tax Settings</h1>
        <p>General tax configuration. Tax classes and rates remain under Tax.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section class="card">
        <div class="card-body">
          <h2>Tax Configuration</h2>
          <div class="toggle-grid">
            <label class="toggle-row">
              <input v-model="form.enable_taxes" type="checkbox" class="checkbox-input" />
              <span><strong>Enable Taxes</strong><small>Calculate tax on orders.</small></span>
            </label>
            <label class="toggle-row">
              <input v-model="form.prices_include_tax" type="checkbox" class="checkbox-input" />
              <span><strong>Prices Include Tax</strong><small>Catalog prices already include tax.</small></span>
            </label>
            <label class="toggle-row">
              <input v-model="form.round_tax" type="checkbox" class="checkbox-input" />
              <span><strong>Round Tax</strong><small>Round tax amounts to currency decimals.</small></span>
            </label>
            <label class="toggle-row">
              <input v-model="form.display_prices_including_tax" type="checkbox" class="checkbox-input" />
              <span><strong>Display Prices Including Tax</strong></span>
            </label>
            <label class="toggle-row">
              <input v-model="form.display_prices_excluding_tax" type="checkbox" class="checkbox-input" />
              <span><strong>Display Prices Excluding Tax</strong></span>
            </label>
          </div>

          <div class="form-grid mt">
            <BaseMultiselect
              v-model="form.default_tax_class_id"
              :options="options.tax_classes"
              label="label"
              value-prop="value"
              text-label="Default Tax Class"
              :can-clear="true"
            />
            <BaseMultiselect
              v-model="form.tax_calculation_method"
              :options="options.tax_calculation_methods"
              label="label"
              value-prop="value"
              text-label="Tax Calculation Method"
              :can-clear="false"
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

const form = reactive({
  enable_taxes: true,
  prices_include_tax: false,
  default_tax_class_id: null as number | null,
  round_tax: true,
  tax_calculation_method: "per_order",
  display_prices_including_tax: false,
  display_prices_excluding_tax: true,
});

const options = reactive({
  tax_classes: [] as { label: string; value: number }[],
  tax_calculation_methods: [] as { label: string; value: string }[],
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const [settingsRes, optionsRes] = await Promise.all([
      storeSettingService.getTax(),
      storeSettingService.taxOptions(),
    ]);
    Object.assign(form, settingsRes.data || {});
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
    await storeSettingService.updateTax({ ...form });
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
