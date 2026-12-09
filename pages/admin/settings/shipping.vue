<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>Shipping Settings</h1>
        <p>Global shipping behavior. Zones, methods, and rules remain under Shipping.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section class="card">
        <div class="card-body">
          <h2>Shipping Behavior</h2>
          <div class="toggle-grid">
            <label class="toggle-row">
              <input v-model="form.enable_shipping" type="checkbox" class="checkbox-input" />
              <span><strong>Enable Shipping</strong><small>Calculate shipping at checkout.</small></span>
            </label>
          </div>

          <div class="form-grid mt">
            <BaseMultiselect
              v-model="form.default_shipping_method_id"
              :options="options.shipping_methods"
              label="label"
              value-prop="value"
              text-label="Default Shipping Method"
              :can-clear="true"
            />
            <BaseInput
              v-model.number="form.free_shipping_minimum_amount"
              type="number"
              label="Free Shipping Minimum Amount"
              min="0"
              step="0.01"
            />
            <BaseMultiselect
              v-model="form.shipping_calculation_method"
              :options="options.calculation_methods"
              label="label"
              value-prop="value"
              text-label="Shipping Calculation Method"
              :can-clear="false"
            />
            <BaseMultiselect
              v-model="form.default_weight_unit"
              :options="options.weight_units"
              label="label"
              value-prop="value"
              text-label="Default Weight Unit"
              :can-clear="false"
            />
            <BaseMultiselect
              v-model="form.default_dimension_unit"
              :options="options.dimension_units"
              label="label"
              value-prop="value"
              text-label="Default Dimension Unit"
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
  enable_shipping: true,
  default_shipping_method_id: null as number | null,
  free_shipping_minimum_amount: 0,
  shipping_calculation_method: "flat_rate",
  default_weight_unit: "kg",
  default_dimension_unit: "cm",
});

const options = reactive({
  shipping_methods: [] as { label: string; value: number }[],
  calculation_methods: [] as { label: string; value: string }[],
  weight_units: [] as { label: string; value: string }[],
  dimension_units: [] as { label: string; value: string }[],
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const [settingsRes, optionsRes] = await Promise.all([
      storeSettingService.getShipping(),
      storeSettingService.shippingOptions(),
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
    await storeSettingService.updateShipping({ ...form });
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
