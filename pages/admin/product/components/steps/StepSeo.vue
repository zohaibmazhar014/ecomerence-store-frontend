<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>SEO</h2>
      <p>Optimize product for search engines and social sharing.</p>
    </div>

    <div class="form-grid">
      <BaseInput v-model="form.metaTitle" label="Meta Title" placeholder="Product meta title" class="span-2" />
      <BaseTextarea
        v-model="form.metaDescription"
        label="Meta Description"
        placeholder="Short SEO description"
        :rows="3"
        class="span-2"
      />
      <BaseInput v-model="form.metaKeywords" label="Meta Keywords" placeholder="keyword1, keyword2" class="span-2" />

      <div class="span-2">
        <label class="form-label">OG Image</label>
        <BaseDropzone v-model="ogFile" accept="image/*" :max-size="5" @change="onOgChange" />
        <img v-if="form.ogImagePreview" :src="form.ogImagePreview" alt="OG preview" class="og-preview" />
      </div>

      <BaseInput v-model="form.canonicalUrl" label="Canonical URL (Optional)" placeholder="https://..." />
      <BaseInput v-model="form.metaRobots" label="Meta Robots (Optional)" placeholder="index,follow" />
    </div>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;
const ogFile = ref(null);

const onOgChange = (file) => {
  const selected = Array.isArray(file) ? file[0] : file;
  if (!selected) return;
  form.ogImage = selected;
  form.ogImagePreview = URL.createObjectURL(selected);
};
</script>

<style scoped>
.og-preview {
  margin-top: 0.75rem;
  max-width: 240px;
  border-radius: 8px;
}
</style>
