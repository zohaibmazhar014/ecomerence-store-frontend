<template>
  <div class="form-group">
    <label v-if="label" class="form-label">
      {{ label }}
      <span v-if="required" class="required">*</span>
    </label>

    <div v-if="editor" class="rich-editor">
      <div class="rich-editor-toolbar">
        <button
          type="button"
          :class="{ active: editor.isActive('bold') }"
          @click="editor.chain().focus().toggleBold().run()"
        >
          B
        </button>
        <button
          type="button"
          :class="{ active: editor.isActive('italic') }"
          @click="editor.chain().focus().toggleItalic().run()"
        >
          I
        </button>
        <button
          type="button"
          :class="{ active: editor.isActive('bulletList') }"
          @click="editor.chain().focus().toggleBulletList().run()"
        >
          • List
        </button>
        <button
          type="button"
          :class="{ active: editor.isActive('orderedList') }"
          @click="editor.chain().focus().toggleOrderedList().run()"
        >
          1. List
        </button>
        <button
          type="button"
          :class="{ active: editor.isActive('heading', { level: 2 }) }"
          @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
        >
          H2
        </button>
      </div>
      <EditorContent :editor="editor" class="rich-editor-content" />
    </div>

    <small v-if="error" class="error-text">{{ error }}</small>
  </div>
</template>

<script setup>
import { EditorContent, useEditor } from "@tiptap/vue-3";
import StarterKit from "@tiptap/starter-kit";
import { onBeforeUnmount, watch } from "vue";

const props = defineProps({
  modelValue: { type: String, default: "" },
  label: { type: String, default: "" },
  required: { type: Boolean, default: false },
  error: { type: String, default: "" },
  placeholder: { type: String, default: "Write product description..." },
});

const emit = defineEmits(["update:modelValue"]);

const editor = useEditor({
  content: props.modelValue,
  extensions: [StarterKit],
  editorProps: {
    attributes: {
      class: "rich-editor-prose",
      "data-placeholder": props.placeholder,
    },
  },
  onUpdate: ({ editor: ed }) => {
    emit("update:modelValue", ed.getHTML());
  },
});

watch(
  () => props.modelValue,
  (value) => {
    if (editor.value && editor.value.getHTML() !== value) {
      editor.value.commands.setContent(value || "", false);
    }
  },
);

onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>

<style scoped>
.rich-editor {
  border: 1px solid var(--input-border-color);
  border-radius: 6px;
  overflow: hidden;
  background: var(--input-bg-color);
}

.rich-editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  padding: 0.5rem;
  border-bottom: 1px solid var(--input-border-color);
  background: #f8fafc;
}

.rich-editor-toolbar button {
  border: 1px solid #dbe3ef;
  background: #fff;
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  font-size: 12px;
  cursor: pointer;
}

.rich-editor-toolbar button.active {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}

.rich-editor-content {
  min-height: 180px;
  padding: 0.75rem;
}

:deep(.rich-editor-prose) {
  outline: none;
  min-height: 150px;
}

:deep(.rich-editor-prose p) {
  margin: 0 0 0.75rem;
}

:deep(.rich-editor-prose ul),
:deep(.rich-editor-prose ol) {
  padding-left: 1.25rem;
}
</style>
