<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>General Settings</h1>
        <p>Basic application and store information.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section class="card">
        <div class="card-body">
          <h2>Store Identity</h2>
          <div class="form-grid">
            <BaseInput v-model="form.store_name" label="Store Name" />
            <BaseInput v-model="form.company_name" label="Company Name" />
            <BaseTextarea
              v-model="form.store_description"
              label="Store Description"
              class="span-2"
              :rows="3"
            />

            <div class="file-field">
              <label class="form-label">Store Logo</label>
              <input type="file" accept="image/*" @change="onFile($event, 'store_logo')" />
              <div v-if="previews.store_logo" class="preview-row">
                <img :src="previews.store_logo" alt="Store logo" class="preview-img logo" />
                <BaseButton type="button" size="sm" variant="secondary" @click="clearFile('store_logo')">
                  Remove
                </BaseButton>
              </div>
            </div>

            <div class="file-field">
              <label class="form-label">Favicon</label>
              <input type="file" accept="image/*" @change="onFile($event, 'favicon')" />
              <div v-if="previews.favicon" class="preview-row">
                <img :src="previews.favicon" alt="Favicon" class="preview-img favicon" />
                <BaseButton type="button" size="sm" variant="secondary" @click="clearFile('favicon')">
                  Remove
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Contact Information</h2>
          <div class="form-grid">
            <BaseInput v-model="form.contact_email" type="email" label="Contact Email" />
            <BaseInput v-model="form.contact_phone" label="Contact Phone" />
            <BaseInput v-model="form.support_email" type="email" label="Support Email" />
            <BaseInput v-model="form.website_url" label="Website URL" placeholder="https://example.com" />
            <BaseInput v-model="form.copyright_text" label="Copyright Text" class="span-2" />
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Localization</h2>
          <div class="form-grid">
            <BaseMultiselect
              v-model="form.timezone"
              :options="options.timezones"
              label="label"
              value-prop="value"
              text-label="Timezone"
              :can-clear="false"
              :searchable="true"
            />
            <BaseMultiselect
              v-model="form.date_format"
              :options="options.date_formats"
              label="label"
              value-prop="value"
              text-label="Date Format"
              :can-clear="false"
            />
            <BaseMultiselect
              v-model="form.time_format"
              :options="options.time_formats"
              label="label"
              value-prop="value"
              text-label="Time Format"
              :can-clear="false"
            />
            <BaseMultiselect
              v-model="form.default_language"
              :options="options.languages"
              label="label"
              value-prop="value"
              text-label="Default Language"
              :can-clear="false"
            />
            <BaseMultiselect
              v-model="form.default_currency"
              :options="options.currencies"
              label="label"
              value-prop="value"
              text-label="Default Currency"
              :can-clear="false"
            />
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

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const loading = ref(true);
const saving = ref(false);
const error = ref("");
const formError = ref("");

const form = reactive({
  store_name: "",
  company_name: "",
  store_description: "",
  contact_email: "",
  contact_phone: "",
  support_email: "",
  website_url: "",
  copyright_text: "",
  timezone: "Asia/Karachi",
  date_format: "Y-m-d",
  time_format: "H:i",
  default_language: "en",
  default_currency: "PKR",
});

const files = reactive<{
  store_logo: File | null;
  favicon: File | null;
}>({
  store_logo: null,
  favicon: null,
});

const removeFlags = reactive({
  store_logo: false,
  favicon: false,
});

const previews = reactive<{
  store_logo: string | null;
  favicon: string | null;
}>({
  store_logo: null,
  favicon: null,
});

const options = reactive({
  timezones: [] as { label: string; value: string }[],
  date_formats: [] as { label: string; value: string }[],
  time_formats: [] as { label: string; value: string }[],
  languages: [] as { label: string; value: string }[],
  currencies: [] as { label: string; value: string }[],
});

function onFile(event: Event, key: "store_logo" | "favicon") {
  const file = (event.target as HTMLInputElement).files?.[0] || null;
  files[key] = file;
  removeFlags[key] = false;
  if (file) {
    previews[key] = URL.createObjectURL(file);
  }
}

function clearFile(key: "store_logo" | "favicon") {
  files[key] = null;
  previews[key] = null;
  removeFlags[key] = true;
}

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const [settingsRes, optionsRes] = await Promise.all([
      storeSettingService.get(),
      storeSettingService.options(),
    ]);

    const data = settingsRes.data || {};
    Object.assign(form, {
      store_name: data.store_name || "",
      company_name: data.company_name || "",
      store_description: data.store_description || "",
      contact_email: data.contact_email || "",
      contact_phone: data.contact_phone || "",
      support_email: data.support_email || "",
      website_url: data.website_url || "",
      copyright_text: data.copyright_text || "",
      timezone: data.timezone || "Asia/Karachi",
      date_format: data.date_format || "Y-m-d",
      time_format: data.time_format || "H:i",
      default_language: data.default_language || "en",
      default_currency: data.default_currency || "PKR",
    });

    previews.store_logo = data.store_logo || null;
    previews.favicon = data.favicon || null;
    files.store_logo = null;
    files.favicon = null;
    removeFlags.store_logo = false;
    removeFlags.favicon = false;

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
      if (value !== null && value !== undefined) {
        body.append(key, String(value));
      }
    });

    if (files.store_logo) body.append("store_logo", files.store_logo);
    if (files.favicon) body.append("favicon", files.favicon);
    if (removeFlags.store_logo) body.append("remove_store_logo", "1");
    if (removeFlags.favicon) body.append("remove_favicon", "1");

    const response = await storeSettingService.update(body);
    const data = response.data || {};
    previews.store_logo = data.store_logo || null;
    previews.favicon = data.favicon || null;
    files.store_logo = null;
    files.favicon = null;
    removeFlags.store_logo = false;
    removeFlags.favicon = false;

    Swal.fire({
      toast: true,
      icon: "success",
      title: "Settings saved",
      timer: 1800,
      showConfirmButton: false,
      position: "top-end",
    });
  } catch (err: any) {
    formError.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {}).flat().join(" ") ||
      "Failed to save settings.";
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.settings-page {
  display: grid;
  gap: 1rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: start;
}

.page-header h1 {
  margin: 0;
}

.page-header p,
.muted {
  margin: 0.3rem 0 0;
  color: #64748b;
}

.settings-form {
  display: grid;
  gap: 1rem;
}

.card-body h2 {
  margin: 0 0 1rem;
  font-size: 1.05rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.9rem;
}

.span-2 {
  grid-column: span 2;
}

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
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  object-fit: contain;
}

.preview-img.logo {
  width: 120px;
  height: 64px;
}

.preview-img.favicon {
  width: 40px;
  height: 40px;
}

.footer-actions {
  display: flex;
  justify-content: flex-end;
}

.state {
  padding: 2rem;
  text-align: center;
}

.error {
  color: #dc2626;
}

@media (max-width: 800px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
