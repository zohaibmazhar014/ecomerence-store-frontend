<template>
  <div class="crud-page">
    <div class="card">
      <div class="card-body crud-header">
        <div>
          <h1>{{ config.title }}</h1>
          <p>Manage {{ config.title.toLowerCase() }}.</p>
        </div>
        <BaseButton @click="openCreate">Add {{ config.singular }}</BaseButton>
      </div>

      <div class="card-body">
        <div v-if="store.loading" class="muted">Loading...</div>
        <div v-else-if="!rows.length" class="muted">No records found.</div>
        <div v-else class="table-wrap">
          <table class="wizard-table">
            <thead>
              <tr>
                <th v-for="col in config.columns" :key="col.key">{{ col.label }}</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td v-for="col in config.columns" :key="col.key">
                  {{ col.format ? col.format(row) : row[col.key] ?? "—" }}
                </td>
                <td>
                  <div class="row-actions">
                    <BaseButton size="sm" variant="secondary" @click="openEdit(row)">
                      Edit
                    </BaseButton>
                    <BaseButton
                      size="sm"
                      variant="danger"
                      :loading="deletingId === row.id"
                      @click="remove(row.id)"
                    >
                      Delete
                    </BaseButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="crud-modal">
      <div class="crud-modal-panel">
        <div class="crud-modal-header">
          <h2>{{ editingId ? `Edit ${config.singular}` : `Add ${config.singular}` }}</h2>
          <button type="button" class="close-btn" @click="closeModal">×</button>
        </div>

        <form class="crud-form" @submit.prevent="submit">
          <div
            v-for="field in visibleFields"
            :key="field.key"
            class="crud-field"
            :class="{ 'span-2': field.col === 2 || field.type === 'textarea' }"
          >
            <label v-if="field.type !== 'checkbox'" class="form-label">
              {{ field.label }}
              <span v-if="field.required" class="required">*</span>
            </label>

            <BaseInput
              v-if="field.type === 'text' || field.type === 'number'"
              v-model="form[field.key]"
              :type="field.type"
              :placeholder="field.placeholder"
              :required="field.required"
            />

            <BaseTextarea
              v-else-if="field.type === 'textarea'"
              v-model="form[field.key]"
              :placeholder="field.placeholder"
              :rows="3"
            />

            <BaseMultiselect
              v-else-if="field.type === 'select'"
              v-model="form[field.key]"
              :options="resolveOptions(field)"
              label="label"
              value-prop="value"
              :searchable="true"
              :can-clear="!field.required"
              :placeholder="`Select ${field.label}`"
            />

            <label v-else-if="field.type === 'checkbox'" class="checkbox-group">
              <input v-model="form[field.key]" type="checkbox" class="checkbox-input" />
              <span class="checkbox-label">{{ field.label }}</span>
            </label>

            <input
              v-else-if="field.type === 'color'"
              v-model="form[field.key]"
              type="color"
              class="form-control color-input"
            />

            <BaseDatePicker
              v-else-if="field.type === 'date'"
              v-model="form[field.key]"
            />

            <BaseDatePicker
              v-else-if="field.type === 'datetime'"
              v-model="form[field.key]"
              enable-time
            />

            <div v-else-if="field.type === 'file'" class="file-field">
              <input
                type="file"
                :accept="field.accept || '*'"
                @change="onFileChange($event, field.key)"
              />
              <img
                v-if="previews[field.key]"
                :src="previews[field.key]"
                class="file-preview"
                alt=""
              />
            </div>
          </div>

          <div v-if="errorMessage" class="wizard-alert error span-2">{{ errorMessage }}</div>

          <div class="crud-modal-actions span-2">
            <BaseButton type="button" variant="secondary" @click="closeModal">Cancel</BaseButton>
            <BaseButton type="submit" :loading="store.saving">
              {{ editingId ? "Update" : "Create" }}
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from "sweetalert2";
import type { CrudField, CrudModuleConfig } from "~/config/crudModules";
import { useAttributeStore, useAttributeValueStore } from "~/stores/attribute";
import { useBrandStore } from "~/stores/brand";
import { useCategoryStore } from "~/stores/category";
import {
  useCouponStore,
  useCurrencyStore,
  useDiscountRuleStore,
  useProductLabelStore,
  useShippingClassStore,
  useShippingMethodStore,
  useShippingRuleStore,
  useShippingZoneStore,
  useTaxClassStore,
  useUnitStore,
} from "~/stores/settings";
import { useTagStore } from "~/stores/tag";
import { useWarehouseStore } from "~/stores/warehouse";

const props = defineProps<{
  config: CrudModuleConfig;
}>();

const storeMap: Record<string, () => any> = {
  categories: useCategoryStore,
  brands: useBrandStore,
  tags: useTagStore,
  attributes: useAttributeStore,
  attributeValues: useAttributeValueStore,
  warehouses: useWarehouseStore,
  shippingClasses: useShippingClassStore,
  shippingZones: useShippingZoneStore,
  shippingMethods: useShippingMethodStore,
  shippingRules: useShippingRuleStore,
  taxClasses: useTaxClassStore,
  coupons: useCouponStore,
  discountRules: useDiscountRuleStore,
  units: useUnitStore,
  currencies: useCurrencyStore,
  productLabels: useProductLabelStore,
};

const store = storeMap[props.config.store]();
const categoryStore = useCategoryStore();
const attributeStore = useAttributeStore();
const shippingZoneStore = useShippingZoneStore();
const shippingClassStore = useShippingClassStore();
const shippingMethodStore = useShippingMethodStore();

const showModal = ref(false);
const editingId = ref<number | null>(null);
const form = reactive<Record<string, any>>({ ...props.config.defaults });
const previews = reactive<Record<string, string>>({});
const deletingId = ref<number | null>(null);
const errorMessage = ref("");
const slugManual = ref(false);

const rows = computed(() => store.items as Record<string, any>[]);

const visibleFields = computed(() =>
  props.config.fields.filter((field) => !field.showIf || field.showIf(form)),
);

const parentOptions = computed(() =>
  (categoryStore.items as Record<string, any>[])
    .filter((item) => item.id !== editingId.value)
    .map((item) => ({ label: item.name, value: item.id })),
);

const attributeOptions = computed(() =>
  (attributeStore.items as Record<string, any>[]).map((item) => ({
    label: item.name,
    value: item.id,
  })),
);

const shippingZoneOptions = computed(() =>
  (shippingZoneStore.items as Record<string, any>[]).map((item) => ({
    label: item.name,
    value: item.id,
  })),
);

const shippingClassOptions = computed(() =>
  (shippingClassStore.items as Record<string, any>[]).map((item) => ({
    label: item.name,
    value: item.id,
  })),
);

const shippingMethodOptions = computed(() =>
  (shippingMethodStore.items as Record<string, any>[]).map((item) => ({
    label: item.name,
    value: item.id,
  })),
);

function resolveOptions(field: CrudField) {
  if (field.key === "parent_id") return parentOptions.value;
  if (field.key === "attribute_id") return attributeOptions.value;
  if (field.key === "shipping_zone_id") return shippingZoneOptions.value;
  if (field.key === "shipping_class_id") return shippingClassOptions.value;
  if (field.key === "shipping_method_id") return shippingMethodOptions.value;
  return field.options || [];
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

watch(
  () => (props.config.slugFrom ? form[props.config.slugFrom] : null),
  (value) => {
    if (props.config.slugFrom && !slugManual.value && typeof value === "string") {
      form.slug = slugify(value);
    }
  },
);

watch(
  () => form.slug,
  () => {
    if (showModal.value) slugManual.value = true;
  },
);

function resetForm() {
  Object.assign(form, { ...props.config.defaults });
  Object.keys(previews).forEach((key) => delete previews[key]);
  slugManual.value = false;
  errorMessage.value = "";
}

function openCreate() {
  editingId.value = null;
  resetForm();
  showModal.value = true;
}

function openEdit(row: Record<string, any>) {
  editingId.value = row.id;
  resetForm();
  Object.keys(props.config.defaults).forEach((key) => {
    form[key] = row[key] ?? props.config.defaults[key];
  });
  props.config.fields
    .filter((field) => field.type === "file")
    .forEach((field) => {
      if (typeof row[field.key] === "string" && row[field.key]) {
        previews[field.key] = row[field.key];
        form[field.key] = null;
      }
    });
  slugManual.value = true;
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

function onFileChange(event: Event, key: string) {
  const file = (event.target as HTMLInputElement).files?.[0] || null;
  form[key] = file;
  if (file) {
    previews[key] = URL.createObjectURL(file);
  }
}

async function submit() {
  errorMessage.value = "";
  const payload = { ...form };

  Object.keys(payload).forEach((key) => {
    if (payload[key] === null && props.config.fields.find((f) => f.key === key)?.type === "file") {
      delete payload[key];
    }
  });

  try {
    if (editingId.value) {
      await store.update(editingId.value, payload);
    } else {
      await store.create(payload);
    }
    showModal.value = false;
    await refresh();
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: editingId.value ? "Updated" : "Created",
      timer: 1800,
      showConfirmButton: false,
    });
  } catch {
    errorMessage.value = store.error || "Save failed.";
  }
}

async function remove(id: number) {
  const result = await Swal.fire({
    title: "Delete?",
    text: "This cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
  });
  if (!result.isConfirmed) return;

  deletingId.value = id;
  try {
    await store.remove(id);
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: "Deleted",
      timer: 1800,
      showConfirmButton: false,
    });
  } catch {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "error",
      title: store.error || "Delete failed",
      timer: 2200,
      showConfirmButton: false,
    });
  } finally {
    deletingId.value = null;
  }
}

async function loadRelatedOptions() {
  if (props.config.endpoint === "attribute-values") {
    await attributeStore.fetchAll({ all: 1 });
  }
  if (
    props.config.endpoint === "shipping-methods" ||
    props.config.endpoint === "shipping-rules"
  ) {
    await shippingZoneStore.fetchAll({ all: 1 });
  }
  if (props.config.endpoint === "shipping-rules") {
    await Promise.all([
      shippingClassStore.fetchAll({ all: 1 }),
      shippingMethodStore.fetchAll({ all: 1 }),
    ]);
  }
}

async function refresh() {
  await store.fetchAll(props.config.listParams || {});
  await loadRelatedOptions();
}

onMounted(async () => {
  await refresh();
});
</script>

<style scoped>
.crud-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.crud-header h1 {
  margin: 0 0 0.25rem;
}

.crud-header p,
.muted {
  margin: 0;
  color: #64748b;
}

.row-actions {
  display: flex;
  gap: 0.5rem;
}

.crud-modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
  padding: 1rem;
}

.crud-modal-panel {
  width: min(760px, 100%);
  max-height: 90vh;
  overflow: auto;
  background: #fff;
  border-radius: 12px;
  padding: 1.25rem;
}

.crud-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.crud-modal-header h2 {
  margin: 0;
  font-size: 1.15rem;
}

.close-btn {
  border: none;
  background: #f1f5f9;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 18px;
}

.crud-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.span-2 {
  grid-column: span 2;
}

.color-input {
  height: 42px;
  padding: 0.25rem;
}

.file-field {
  display: grid;
  gap: 0.5rem;
}

.file-preview {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 8px;
}

.crud-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

@media (max-width: 720px) {
  .crud-form {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
