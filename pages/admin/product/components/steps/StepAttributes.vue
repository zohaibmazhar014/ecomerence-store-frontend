<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Attributes & Variant Generation</h2>
      <p>Select attributes and values, then generate all variant combinations.</p>
    </div>

    <div v-if="stepErrors.attributes || stepErrors.variants" class="wizard-alert error">
      {{ stepErrors.attributes || stepErrors.variants }}
    </div>

    <div class="attributes-builder">
      <div v-for="(attribute, attrIndex) in form.attributes" :key="attribute.id" class="attribute-card">
        <div class="attribute-header">
          <BaseInput
            v-model="attribute.name"
            label="Attribute"
            placeholder="e.g. Color, Size"
          />
          <BaseButton variant="danger" size="sm" @click="removeAttribute(attrIndex)">Remove</BaseButton>
        </div>

        <div class="attribute-values">
          <div v-for="(value, valueIndex) in attribute.values" :key="value.id" class="value-row">
            <BaseInput v-model="value.label" placeholder="Value e.g. Black" />
            <BaseButton variant="secondary" size="sm" @click="removeValue(attrIndex, valueIndex)">×</BaseButton>
          </div>
          <BaseButton variant="secondary" size="sm" @click="addValue(attrIndex)">+ Add Value</BaseButton>
        </div>
      </div>

      <BaseButton variant="secondary" @click="addAttribute">+ Add Attribute</BaseButton>
    </div>

    <div class="generate-section">
      <BaseButton :loading="false" @click="wizard.generateVariants()">
        Generate Variants
      </BaseButton>
      <p v-if="form.variants.length" class="hint">
        {{ form.variants.length }} variants generated (e.g. {{ form.variants[0]?.name }})
      </p>
    </div>

    <div v-if="form.variants.length" class="variant-preview-table">
      <table>
        <thead>
          <tr>
            <th>Variant</th>
            <th>Attributes</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="variant in form.variants" :key="variant.id">
            <td>{{ variant.name }}</td>
            <td>
              <span v-for="(val, key) in variant.attributes" :key="key" class="tag">
                {{ key }}: {{ val }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";
import { generateId } from "~/utils/productWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;
const stepErrors = wizard.stepErrors;

const addAttribute = () => {
  form.attributes.push({
    id: generateId(),
    name: "",
    values: [{ id: generateId(), label: "" }],
  });
};

const removeAttribute = (index) => {
  form.attributes.splice(index, 1);
};

const addValue = (attrIndex) => {
  form.attributes[attrIndex].values.push({ id: generateId(), label: "" });
};

const removeValue = (attrIndex, valueIndex) => {
  form.attributes[attrIndex].values.splice(valueIndex, 1);
};
</script>

<style scoped>
.attributes-builder { display: grid; gap: 1rem; }
.attribute-card {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 1rem;
  background: #fff;
}
.attribute-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.75rem;
  align-items: end;
}
.attribute-values { margin-top: 0.75rem; display: grid; gap: 0.5rem; }
.value-row { display: grid; grid-template-columns: 1fr auto; gap: 0.5rem; }
.generate-section { margin: 1.25rem 0; display: flex; align-items: center; gap: 1rem; }
.hint { margin: 0; color: #64748b; font-size: 14px; }
.tag {
  display: inline-block;
  background: #eff6ff;
  color: #1d4ed8;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  font-size: 12px;
  margin-right: 0.35rem;
}
</style>
