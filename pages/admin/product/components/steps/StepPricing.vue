<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Pricing</h2>
      <p>Set product prices, discounts, and tax settings.</p>
    </div>

    <template v-if="wizard.isSimple || wizard.isDigital">
      <div class="form-grid">
        <BaseInput v-model.number="form.costPrice" type="number" label="Cost Price" placeholder="0.00" />
        <BaseInput
          v-model.number="form.regularPrice"
          type="number"
          label="Regular Price"
          placeholder="0.00"
          required
          :error="stepErrors.regularPrice"
        />
        <BaseInput v-model.number="form.compareAtPrice" type="number" label="Compare At Price" placeholder="0.00" />
        <BaseInput v-model.number="form.salePrice" type="number" label="Sale Price" placeholder="0.00" />
        <BaseDatePicker v-model="form.discountStartDate" text-label="Discount Start Date" />
        <BaseDatePicker v-model="form.discountEndDate" text-label="Discount End Date" />
        <BaseInput v-model="form.taxClass" label="Tax Class" placeholder="standard" />
        <div class="form-group">
          <label class="checkbox-group">
            <input v-model="form.taxIncluded" type="checkbox" class="checkbox-input" />
            <span class="checkbox-label">Tax Included</span>
          </label>
        </div>
      </div>
    </template>

    <template v-else>
      <div v-if="stepErrors.variants" class="wizard-alert error">{{ stepErrors.variants }}</div>
      <div class="table-wrap">
        <table class="wizard-table">
          <thead>
            <tr>
              <th>Variant</th>
              <th>Cost</th>
              <th>Regular</th>
              <th>Compare</th>
              <th>Sale</th>
              <th>Weight (kg)</th>
              <th>Image</th>
              <th>Tax Class</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(variant, index) in form.variants" :key="variant.id">
              <td>{{ variant.name }}</td>
              <td><input v-model.number="variant.costPrice" type="number" class="table-input" step="0.01" /></td>
              <td><input v-model.number="variant.regularPrice" type="number" class="table-input" step="0.01" /></td>
              <td><input v-model.number="variant.compareAtPrice" type="number" class="table-input" step="0.01" /></td>
              <td><input v-model.number="variant.salePrice" type="number" class="table-input" step="0.01" /></td>
              <td><input v-model.number="variant.weight" type="number" class="table-input" step="0.01" /></td>
              <td>
                <input type="file" accept="image/*" class="table-file" @change="onVariantImage($event, index)" />
                <img v-if="variant.imagePreview" :src="variant.imagePreview" class="variant-thumb" alt="" />
              </td>
              <td><input v-model="variant.taxClass" class="table-input" /></td>
              <td>
                <select v-model="variant.status" class="table-input">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;
const stepErrors = wizard.stepErrors;

const onVariantImage = (event, index) => {
  const file = event.target.files?.[0];
  if (!file) return;
  form.variants[index].image = file;
  form.variants[index].imagePreview = URL.createObjectURL(file);
};
</script>

<style scoped>
.variant-thumb {
  width: 36px;
  height: 36px;
  object-fit: cover;
  border-radius: 4px;
  margin-top: 0.25rem;
}
.table-file { font-size: 12px; max-width: 120px; }
</style>
