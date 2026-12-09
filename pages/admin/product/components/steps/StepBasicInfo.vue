<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Basic Information</h2>
      <p>Product name, type, and core details.</p>
    </div>

    <div class="form-grid">
      <BaseInput
        v-model="form.name"
        label="Product Name"
        placeholder="Enter product name"
        required
        :error="stepErrors.name"
      />

      <BaseInput
        v-model="form.slug"
        label="Slug"
        placeholder="product-slug"
        required
        :error="stepErrors.slug"
        @input="form.slugManual = true"
      />

      <BaseTextarea
        v-model="form.shortDescription"
        label="Short Description"
        placeholder="Brief product summary"
        :rows="3"
        class="span-2"
      />

      <BaseRichTextEditor
        v-model="form.fullDescription"
        label="Full Description"
        class="span-2"
      />

      <div class="form-group span-2">
        <label class="form-label">Product Type <span class="required">*</span></label>
        <div class="radio-group">
          <label v-for="type in productTypes" :key="type.value" class="radio-card">
            <input v-model="form.productType" type="radio" :value="type.value" />
            <span class="radio-card-content">
              <strong>{{ type.label }}</strong>
              <small>{{ type.description }}</small>
            </span>
          </label>
        </div>
      </div>

      <BaseInput v-model="form.productCode" label="Product Code" placeholder="Optional" />
      <BaseInput v-model="form.manufacturer" label="Manufacturer" placeholder="Optional" />
      <BaseInput v-model="form.warranty" label="Warranty" placeholder="e.g. 1 year" class="span-2" />
    </div>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;
const stepErrors = wizard.stepErrors;

const productTypes = [
  { value: "simple", label: "Simple Product", description: "Single SKU product" },
  { value: "variable", label: "Variable Product", description: "Multiple variants" },
  { value: "digital", label: "Digital Product", description: "Downloadable / virtual" },
];
</script>
