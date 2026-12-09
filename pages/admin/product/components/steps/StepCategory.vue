<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Category</h2>
      <p>Organize product with category, brand, and tags.</p>
    </div>

    <div class="form-grid">
      <BaseMultiselect
        v-model="form.categoryId"
        text-label="Category"
        :options="productStore.categories"
        label="name"
        value-prop="id"
        placeholder="Select category"
        required
        :error="stepErrors.categoryId"
      />

      <BaseMultiselect
        v-model="form.subCategoryId"
        text-label="Sub Category"
        :options="subCategories"
        label="name"
        value-prop="id"
        placeholder="Select sub category"
      />

      <BaseMultiselect
        v-model="form.brandId"
        text-label="Brand"
        :options="productStore.brands"
        label="name"
        value-prop="id"
        placeholder="Select brand"
      />

      <BaseMultiselect
        v-model="form.tags"
        text-label="Tags"
        :options="productStore.tags"
        label="name"
        value-prop="id"
        mode="tags"
        placeholder="Select or create tags"
        :searchable="true"
        :close-on-select="false"
        class="span-2"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const productStore = useProductStore();
const form = wizard.form;
const stepErrors = wizard.stepErrors;

const subCategories = computed(() => {
  if (!form.categoryId) return [];
  return productStore.subCategories.get(Number(form.categoryId)) ?? [];
});

onMounted(async () => {
  if (!productStore.categories.length) {
    await productStore.fetchLookups();
  }
});
</script>
