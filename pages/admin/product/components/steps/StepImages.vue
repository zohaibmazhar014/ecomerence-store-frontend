<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Images & Media</h2>
      <p>Upload featured image, gallery, and optional video.</p>
    </div>

    <div class="form-grid">
      <div class="span-2">
        <label class="form-label">Featured Image</label>
        <div v-if="form.featuredImagePreview" class="featured-preview">
          <img :src="form.featuredImagePreview" alt="Featured preview" />
          <div class="featured-actions">
            <BaseButton size="sm" variant="secondary" @click="openCropModal">Crop</BaseButton>
            <BaseButton size="sm" variant="secondary" @click="replaceFeatured">Replace</BaseButton>
            <BaseButton size="sm" variant="danger" @click="removeFeatured">Remove</BaseButton>
          </div>
        </div>
        <BaseDropzone
          v-else
          v-model="featuredFile"
          label=""
          accept="image/*"
          :max-size="5"
          @change="onFeaturedChange"
        />
        <BaseInput
          v-model="form.featuredImageAlt"
          label="Featured Image Alt Text"
          placeholder="Describe the image"
          class="mt-3"
        />
      </div>

      <div class="span-2">
        <label class="form-label">Gallery Images</label>
        <BaseDropzone
          v-model="galleryFiles"
          accept="image/*"
          multiple
          :max-files="10"
          :max-size="5"
          placeholder="Drag gallery images here"
          @change="onGalleryAdd"
        />

        <div v-if="form.gallery.length" class="gallery-list">
          <div
            v-for="(item, index) in form.gallery"
            :key="item.id"
            class="gallery-item"
            draggable="true"
            @dragstart="dragIndex = index"
            @dragover.prevent
            @drop="onGalleryDrop(index)"
          >
            <img :src="item.preview" :alt="item.altText" />
            <div class="gallery-item-meta">
              <BaseInput v-model="item.altText" placeholder="Alt text" />
              <BaseInput v-model.number="item.sortOrder" type="number" placeholder="Sort order" />
            </div>
            <button type="button" class="gallery-remove" @click="removeGallery(index)">×</button>
          </div>
        </div>
      </div>

      <BaseInput
        v-model="form.youtubeUrl"
        label="Product Video (YouTube URL)"
        placeholder="https://youtube.com/watch?v=..."
        class="span-2"
      />
    </div>

    <div v-if="showCropModal" class="crop-modal">
      <div class="crop-modal-content">
        <h3>Crop Featured Image</h3>
        <img ref="cropImageRef" :src="form.featuredImagePreview" alt="Crop" class="crop-preview" />
        <div class="crop-actions">
          <BaseButton variant="secondary" @click="showCropModal = false">Cancel</BaseButton>
          <BaseButton @click="applyCrop">Apply Crop</BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";
import { generateId } from "~/utils/productWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;

const featuredFile = ref(null);
const galleryFiles = ref([]);
const dragIndex = ref(null);
const showCropModal = ref(false);
const cropImageRef = ref(null);

const onFeaturedChange = (file) => {
  const selected = Array.isArray(file) ? file[0] : file;
  if (!selected) return;
  form.featuredImage = selected;
  form.featuredImagePreview = URL.createObjectURL(selected);
  if (!form.featuredImageAlt) form.featuredImageAlt = form.name;
};

const replaceFeatured = () => {
  removeFeatured();
};

const removeFeatured = () => {
  if (form.featuredImagePreview) URL.revokeObjectURL(form.featuredImagePreview);
  form.featuredImage = null;
  form.featuredImagePreview = "";
  featuredFile.value = null;
};

const onGalleryAdd = (files) => {
  const list = Array.isArray(files) ? files : files ? [files] : [];
  list.forEach((file, index) => {
    form.gallery.push({
      id: generateId(),
      file,
      preview: URL.createObjectURL(file),
      altText: form.name || "",
      sortOrder: form.gallery.length + index + 1,
    });
  });
  galleryFiles.value = [];
};

const removeGallery = (index) => {
  const item = form.gallery[index];
  if (item?.preview) URL.revokeObjectURL(item.preview);
  form.gallery.splice(index, 1);
};

const onGalleryDrop = (targetIndex) => {
  if (dragIndex.value === null || dragIndex.value === targetIndex) return;
  const moved = form.gallery.splice(dragIndex.value, 1)[0];
  form.gallery.splice(targetIndex, 0, moved);
  form.gallery.forEach((item, index) => {
    item.sortOrder = index + 1;
  });
  dragIndex.value = null;
};

const openCropModal = () => {
  showCropModal.value = true;
};

const applyCrop = () => {
  if (!cropImageRef.value) return;
  const canvas = document.createElement("canvas");
  const img = cropImageRef.value;
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const file = new File([blob], "featured-cropped.jpg", { type: "image/jpeg" });
    form.featuredImage = file;
    form.featuredImagePreview = URL.createObjectURL(file);
    showCropModal.value = false;
    wizard.toast("success", "Image cropped.");
  }, "image/jpeg", 0.92);
};
</script>

<style scoped>
.featured-preview img,
.gallery-item img,
.crop-preview {
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  border-radius: 8px;
}

.featured-actions,
.crop-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.gallery-list {
  display: grid;
  gap: 0.75rem;
  margin-top: 1rem;
}

.gallery-item {
  display: grid;
  grid-template-columns: 120px 1fr auto;
  gap: 0.75rem;
  align-items: start;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}

.gallery-remove {
  border: none;
  background: #fee2e2;
  color: #dc2626;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
}

.crop-modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.crop-modal-content {
  background: #fff;
  padding: 1.25rem;
  border-radius: 12px;
  width: min(640px, 92vw);
}

.mt-3 { margin-top: 0.75rem; }
</style>
