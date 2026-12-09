<template>
  <div class="form-group">
    <label v-if="label" :for="inputId" class="form-label">
      {{ label }}
      <span v-if="required" class="required">*</span>
    </label>

    <div
      class="dropzone"
      :class="{
        'is-dragging': isDragging,
        'has-error': !!error || !!localError,
        'is-disabled': disabled,
        'has-files': hasFiles,
      }"
      @click="openFilePicker"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <input
        :id="inputId"
        ref="fileInputRef"
        type="file"
        class="dropzone-input"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        @change="onFileInputChange"
      />

      <div v-if="!hasFiles" class="dropzone-empty">
        <Upload class="dropzone-icon" aria-hidden="true" />
        <p class="dropzone-title">{{ placeholder }}</p>
        <p v-if="hint" class="dropzone-hint">{{ hint }}</p>
        <p class="dropzone-meta">{{ acceptLabel }} · Max {{ maxSize }}MB</p>
      </div>

      <div v-else class="dropzone-files" @click.stop>
        <div
          v-for="(file, index) in fileList"
          :key="`${file.name}-${file.size}-${index}`"
          class="dropzone-file"
        >
          <div class="dropzone-file-preview">
            <img
              v-if="isImage(file) && previews[index]"
              :src="previews[index]"
              :alt="file.name"
              class="dropzone-file-image"
            />
            <FileImage v-else class="dropzone-file-icon" aria-hidden="true" />
          </div>

          <div class="dropzone-file-meta">
            <p class="dropzone-file-name">{{ file.name }}</p>
            <p class="dropzone-file-size">{{ formatSize(file.size) }}</p>
          </div>

          <button
            type="button"
            class="dropzone-file-remove"
            :disabled="disabled"
            aria-label="Remove file"
            @click="removeFile(index)"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <button
          v-if="canAddMore"
          type="button"
          class="dropzone-add-more"
          :disabled="disabled"
          @click="openFilePicker"
        >
          <Plus aria-hidden="true" />
          Add more files
        </button>
      </div>
    </div>

    <small v-if="error || localError" class="error-text">
      {{ error || localError }}
    </small>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { FileImage, Plus, Upload, X } from "lucide-vue-next";

defineOptions({
  inheritAttrs: false,
});

const props = defineProps({
  modelValue: {
    type: [Object, Array],
    default: null,
  },
  id: String,
  label: String,
  placeholder: {
    type: String,
    default: "Drag and drop files here, or click to browse",
  },
  hint: {
    type: String,
    default: "",
  },
  accept: {
    type: String,
    default: "image/*",
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  maxSize: {
    type: Number,
    default: 5,
  },
  maxFiles: {
    type: Number,
    default: 10,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  required: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue", "change", "error"]);

const fileInputRef = ref(null);
const isDragging = ref(false);
const localError = ref("");
const previews = ref([]);

const inputId = computed(() => props.id || `dropzone-${Math.random().toString(36).slice(2, 9)}`);

const fileList = computed(() => {
  if (!props.modelValue) return [];
  return Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue];
});

const hasFiles = computed(() => fileList.value.length > 0);

const canAddMore = computed(() => props.multiple && fileList.value.length < props.maxFiles);

const acceptLabel = computed(() => {
  if (!props.accept || props.accept === "*") return "All file types";
  if (props.accept.includes("image")) return "Images";
  return props.accept.replace(/\./g, "").toUpperCase();
});

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const isImage = (file) => file.type.startsWith("image/");

const revokePreviews = () => {
  previews.value.forEach((url) => {
    if (url) URL.revokeObjectURL(url);
  });
  previews.value = [];
};

const buildPreviews = (files) => {
  revokePreviews();
  previews.value = files.map((file) =>
    isImage(file) ? URL.createObjectURL(file) : null,
  );
};

watch(
  fileList,
  (files) => {
    buildPreviews(files);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  revokePreviews();
});

const emitValue = (files) => {
  const value = props.multiple ? files : files[0] || null;
  emit("update:modelValue", value);
  emit("change", value);
};

const validateFile = (file) => {
  const maxBytes = props.maxSize * 1024 * 1024;
  if (file.size > maxBytes) {
    return `${file.name} exceeds ${props.maxSize}MB limit.`;
  }

  if (!props.accept || props.accept === "*") return "";

  const accepted = props.accept.split(",").map((item) => item.trim());
  const isValid = accepted.some((rule) => {
    if (rule.endsWith("/*")) {
      return file.type.startsWith(rule.replace("/*", "/"));
    }
    if (rule.startsWith(".")) {
      return file.name.toLowerCase().endsWith(rule.toLowerCase());
    }
    return file.type === rule;
  });

  if (!isValid) {
    return `${file.name} is not an allowed file type.`;
  }

  return "";
};

const addFiles = (incomingFiles) => {
  if (props.disabled || !incomingFiles.length) return;

  localError.value = "";

  const selected = props.multiple
    ? [...fileList.value, ...incomingFiles]
    : [incomingFiles[0]];

  if (selected.length > props.maxFiles) {
    const message = `You can upload up to ${props.maxFiles} file(s).`;
    localError.value = message;
    emit("error", message);
    return;
  }

  for (const file of incomingFiles) {
    const validationError = validateFile(file);
    if (validationError) {
      localError.value = validationError;
      emit("error", validationError);
      return;
    }
  }

  emitValue(selected);
};

const onFileInputChange = (event) => {
  const files = Array.from(event.target.files || []);
  addFiles(files);
  event.target.value = "";
};

const openFilePicker = () => {
  if (props.disabled) return;
  if (!props.multiple && hasFiles.value) return;
  fileInputRef.value?.click();
};

const removeFile = (index) => {
  if (props.disabled) return;

  const nextFiles = fileList.value.filter((_, fileIndex) => fileIndex !== index);
  localError.value = "";
  emitValue(nextFiles);
};

const onDragEnter = () => {
  if (props.disabled) return;
  isDragging.value = true;
};

const onDragOver = () => {
  if (props.disabled) return;
  isDragging.value = true;
};

const onDragLeave = (event) => {
  if (event.currentTarget?.contains(event.relatedTarget)) return;
  isDragging.value = false;
};

const onDrop = (event) => {
  if (props.disabled) return;
  isDragging.value = false;

  const files = Array.from(event.dataTransfer?.files || []);
  addFiles(files);
};
</script>
