<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Shipping</h2>
      <p>Configure shipping requirements and package dimensions.</p>
    </div>

    <div class="form-grid">
      <div class="form-group span-2">
        <label class="checkbox-group">
          <input v-model="form.requiresShipping" type="checkbox" class="checkbox-input" />
          <span class="checkbox-label">Requires Shipping</span>
        </label>
      </div>

      <BaseInput
        v-if="wizard.isSimple"
        v-model.number="form.weight"
        type="number"
        label="Weight (kg)"
        placeholder="0.5"
        step="0.01"
      />

      <BaseInput v-model.number="form.length" type="number" label="Length (cm)" placeholder="0" step="0.01" />
      <BaseInput v-model.number="form.width" type="number" label="Width (cm)" placeholder="0" step="0.01" />
      <BaseInput v-model.number="form.height" type="number" label="Height (cm)" placeholder="0" step="0.01" />

      <BaseMultiselect
        v-model="form.shippingClass"
        :options="shippingClassOptions"
        label="label"
        value-prop="value"
        :searchable="true"
        :can-clear="true"
        placeholder="Select shipping class"
        text-label="Shipping Class"
        class="span-2"
      />

      <p v-if="wizard.isVariable" class="hint span-2">
        Variant weights are managed in the Pricing step. Dimensions apply at product level.
      </p>
    </div>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";
import { useShippingClassStore } from "~/stores/settings";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;
const shippingClassStore = useShippingClassStore();

const shippingClassOptions = computed(() =>
  (shippingClassStore.items || []).map((item) => ({
    label: item.name,
    value: item.name,
  })),
);

onMounted(async () => {
  if (!shippingClassStore.items?.length) {
    await shippingClassStore.fetchAll({ all: 1 });
  }
});
</script>

<style scoped>
.hint { color: #64748b; font-size: 14px; margin: 0; }
</style>
