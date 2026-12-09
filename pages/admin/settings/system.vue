<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>System Settings</h1>
        <p>Application management and maintenance tools.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section class="card">
        <div class="card-body">
          <h2>Application</h2>
          <div class="toggle-grid">
            <label class="toggle-row">
              <input v-model="form.maintenance_mode" type="checkbox" class="checkbox-input" />
              <span><strong>Maintenance Mode</strong><small>Put the storefront into maintenance.</small></span>
            </label>
            <label class="toggle-row">
              <input v-model="form.debug_mode" type="checkbox" class="checkbox-input" />
              <span><strong>Debug Mode</strong><small>Development only — do not enable in production.</small></span>
            </label>
          </div>

          <div class="form-grid mt">
            <BaseMultiselect
              v-model="form.queue_driver"
              :options="options.queue_drivers"
              label="label"
              value-prop="value"
              text-label="Queue Driver"
              :can-clear="false"
            />
            <BaseInput v-model="form.queue_status" label="Queue Status" class="readonly" disabled />
            <BaseInput v-model.number="form.default_pagination_size" type="number" label="Default Pagination Size" />
            <BaseInput v-model.number="form.session_lifetime" type="number" label="Session Lifetime (minutes)" />
            <BaseInput v-model.number="form.upload_max_file_size" type="number" label="Upload Max File Size (MB)" step="0.1" />
            <BaseInput v-model="form.allowed_file_types" label="Allowed File Types" placeholder="jpg,png,pdf" />
            <BaseInput v-model="form.application_version" label="Application Version" class="readonly" disabled />
            <BaseInput v-model="form.cron_job_status" label="Cron Job Status" class="readonly" disabled />
          </div>

          <div class="file-field mt">
            <label class="form-label">Default Image Placeholder</label>
            <input type="file" accept="image/*" @change="onPlaceholder" />
            <div v-if="placeholderPreview" class="preview-row">
              <img :src="placeholderPreview" alt="Placeholder" class="preview-img" />
              <BaseButton type="button" size="sm" variant="secondary" @click="clearPlaceholder">Remove</BaseButton>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Cache Management</h2>
          <div class="cache-actions">
            <BaseButton type="button" variant="secondary" :loading="clearing === 'application'" @click="clearCache('application')">
              Clear Application Cache
            </BaseButton>
            <BaseButton type="button" variant="secondary" :loading="clearing === 'config'" @click="clearCache('config')">
              Clear Config Cache
            </BaseButton>
            <BaseButton type="button" variant="secondary" :loading="clearing === 'route'" @click="clearCache('route')">
              Clear Route Cache
            </BaseButton>
            <BaseButton type="button" variant="secondary" :loading="clearing === 'view'" @click="clearCache('view')">
              Clear View Cache
            </BaseButton>
            <BaseButton type="button" :loading="clearing === 'all'" @click="clearCache('all')">
              Clear All Caches
            </BaseButton>
          </div>
        </div>
      </section>

      <div v-if="formError" class="wizard-alert error">{{ formError }}</div>
      <div class="footer-actions">
        <BaseButton type="submit" :loading="saving">Save Settings</BaseButton>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import Swal from "sweetalert2";
import { storeSettingService } from "~/services/store-setting.service";

definePageMeta({ layout: "admin", middleware: "admin" });

const loading = ref(true);
const saving = ref(false);
const clearing = ref("");
const error = ref("");
const formError = ref("");
const placeholderFile = ref<File | null>(null);
const removePlaceholder = ref(false);
const placeholderPreview = ref<string | null>(null);

const form = reactive({
  maintenance_mode: false,
  debug_mode: false,
  queue_driver: "database",
  queue_status: "",
  default_pagination_size: 20,
  session_lifetime: 120,
  upload_max_file_size: 5,
  allowed_file_types: "jpg,jpeg,png,gif,webp,pdf",
  application_version: "1.0.0",
  cron_job_status: "unknown",
});

const options = reactive({
  queue_drivers: [] as { label: string; value: string }[],
});

function onPlaceholder(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0] || null;
  placeholderFile.value = file;
  removePlaceholder.value = false;
  placeholderPreview.value = file ? URL.createObjectURL(file) : placeholderPreview.value;
}

function clearPlaceholder() {
  placeholderFile.value = null;
  placeholderPreview.value = null;
  removePlaceholder.value = true;
}

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const [settingsRes, optionsRes] = await Promise.all([
      storeSettingService.getSystem(),
      storeSettingService.systemOptions(),
    ]);
    const data = settingsRes.data || {};
    Object.assign(form, {
      maintenance_mode: !!data.maintenance_mode,
      debug_mode: !!data.debug_mode,
      queue_driver: data.queue_driver || "database",
      queue_status: data.queue_status || data.queue_driver || "",
      default_pagination_size: data.default_pagination_size || 20,
      session_lifetime: data.session_lifetime || 120,
      upload_max_file_size: data.upload_max_file_size || 5,
      allowed_file_types: data.allowed_file_types || "",
      application_version: data.application_version || "1.0.0",
      cron_job_status: data.cron_job_status || "unknown",
    });
    placeholderPreview.value = data.default_image_placeholder_url || null;
    placeholderFile.value = null;
    removePlaceholder.value = false;
    Object.assign(options, optionsRes.data || {});
  } catch (err: any) {
    error.value = err?.response?.data?.message || "Failed to load settings.";
  } finally {
    loading.value = false;
  }
}

async function save() {
  saving.value = true;
  formError.value = "";
  try {
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (["application_version", "cron_job_status", "queue_status"].includes(key)) return;
      if (typeof value === "boolean") {
        body.append(key, value ? "1" : "0");
      } else if (value !== null && value !== undefined) {
        body.append(key, String(value));
      }
    });
    if (placeholderFile.value) body.append("default_image_placeholder", placeholderFile.value);
    if (removePlaceholder.value) body.append("remove_default_image_placeholder", "1");

    const res = await storeSettingService.updateSystem(body);
    const data = res.data || {};
    placeholderPreview.value = data.default_image_placeholder_url || null;
    placeholderFile.value = null;
    removePlaceholder.value = false;
    Swal.fire({ toast: true, icon: "success", title: "Settings saved", timer: 1800, showConfirmButton: false, position: "top-end" });
  } catch (err: any) {
    formError.value = err?.response?.data?.message || Object.values(err?.response?.data?.errors || {}).flat().join(" ") || "Failed to save.";
  } finally {
    saving.value = false;
  }
}

async function clearCache(type: string) {
  clearing.value = type;
  formError.value = "";
  try {
    await storeSettingService.clearCache(type);
    Swal.fire({ toast: true, icon: "success", title: "Cache cleared", timer: 1800, showConfirmButton: false, position: "top-end" });
  } catch (err: any) {
    formError.value = err?.response?.data?.message || "Failed to clear cache.";
  } finally {
    clearing.value = "";
  }
}

onMounted(load);
</script>

<style scoped lang="scss">
@import "~/assets/scss/admin/settings-page";

.file-field {
  display: grid;
  gap: 0.5rem;
}

.preview-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.preview-img {
  width: 80px;
  height: 80px;
  object-fit: contain;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
}

.mt {
  margin-top: 1rem;
}
</style>
