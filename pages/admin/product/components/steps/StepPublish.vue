<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Publish</h2>
      <p>Review status, visibility, and publishing options.</p>
    </div>

    <div class="form-grid">
      <BaseMultiselect
        v-model="form.status"
        text-label="Status"
        :options="statusOptions"
        label="label"
        value-prop="value"
        :searchable="false"
      />

      <BaseMultiselect
        v-model="form.visibility"
        text-label="Visibility"
        :options="visibilityOptions"
        label="label"
        value-prop="value"
        :searchable="false"
      />

      <BaseInput
        v-if="form.visibility === 'password'"
        v-model="form.password"
        type="password"
        label="Password"
        placeholder="Enter access password"
        :error="stepErrors.password"
        class="span-2"
      />

      <div class="form-group span-2">
        <label class="checkbox-group">
          <input v-model="form.featuredProduct" type="checkbox" class="checkbox-input" />
          <span class="checkbox-label">Featured Product</span>
        </label>
      </div>

      <BaseDatePicker v-model="form.publishDate" text-label="Publish Date" enable-time />
      <BaseDatePicker v-model="form.schedulePublishDate" text-label="Schedule Publish Date" enable-time />
      <BaseInput v-model.number="form.sortOrder" type="number" label="Sort Order" placeholder="0" />

      <div class="publish-summary span-2">
        <h3>Summary</h3>
        <ul>
          <li><strong>Name:</strong> {{ form.name || "—" }}</li>
          <li><strong>Type:</strong> {{ form.productType }}</li>
          <li><strong>Variants:</strong> {{ form.variants.length || (wizard.isSimple || wizard.isDigital ? 1 : 0) }}</li>
          <li><strong>Status:</strong> {{ form.status }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;
const stepErrors = wizard.stepErrors;

const statusOptions = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "private", label: "Private" },
];

const visibilityOptions = [
  { value: "public", label: "Public" },
  { value: "hidden", label: "Hidden" },
  { value: "password", label: "Password Protected" },
];
</script>

<style scoped>
.publish-summary {
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1rem;
}
.publish-summary h3 { margin: 0 0 0.75rem; }
.publish-summary ul { margin: 0; padding-left: 1.1rem; }
.publish-summary li { margin-bottom: 0.35rem; }
</style>
