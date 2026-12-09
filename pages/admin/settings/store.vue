<template>
  <div class="settings-page">
    <div class="page-header">
      <div>
        <h1>Store Settings</h1>
        <p>Store behavior and catalog preferences.</p>
      </div>
      <BaseButton :loading="saving" @click="save">Save Settings</BaseButton>
    </div>

    <div v-if="loading" class="muted state">Loading settings...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <form v-else class="settings-form" @submit.prevent="save">
      <section class="card">
        <div class="card-body">
          <h2>Store Status</h2>
          <div class="form-grid">
            <BaseMultiselect
              v-model="form.store_status"
              :options="options.store_statuses"
              label="label"
              value-prop="value"
              text-label="Store Status"
              :can-clear="false"
            />
            <BaseMultiselect
              v-model="form.default_customer_role"
              :options="options.customer_roles"
              label="label"
              value-prop="value"
              text-label="Default Customer Role"
              :can-clear="false"
            />
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Checkout &amp; Accounts</h2>
          <div class="toggle-grid">
            <label class="toggle-row">
              <input v-model="form.allow_guest_checkout" type="checkbox" class="checkbox-input" />
              <span>
                <strong>Allow Guest Checkout</strong>
                <small>Customers can place orders without an account.</small>
              </span>
            </label>
            <label class="toggle-row">
              <input v-model="form.allow_registration" type="checkbox" class="checkbox-input" />
              <span>
                <strong>Allow Registration</strong>
                <small>New customers can create store accounts.</small>
              </span>
            </label>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Catalog Features</h2>
          <div class="toggle-grid">
            <label class="toggle-row">
              <input v-model="form.enable_wishlist" type="checkbox" class="checkbox-input" />
              <span>
                <strong>Enable Wishlist</strong>
                <small>Allow customers to save products for later.</small>
              </span>
            </label>
            <label class="toggle-row">
              <input v-model="form.enable_product_reviews" type="checkbox" class="checkbox-input" />
              <span>
                <strong>Enable Product Reviews</strong>
                <small>Customers can write product reviews.</small>
              </span>
            </label>
            <label class="toggle-row">
              <input v-model="form.enable_product_ratings" type="checkbox" class="checkbox-input" />
              <span>
                <strong>Enable Product Ratings</strong>
                <small>Show and collect star ratings on products.</small>
              </span>
            </label>
            <label class="toggle-row">
              <input v-model="form.enable_compare_products" type="checkbox" class="checkbox-input" />
              <span>
                <strong>Enable Compare Products</strong>
                <small>Let customers compare products side by side.</small>
              </span>
            </label>
            <label class="toggle-row">
              <input v-model="form.enable_recently_viewed" type="checkbox" class="checkbox-input" />
              <span>
                <strong>Enable Recently Viewed Products</strong>
                <small>Track and display recently viewed items.</small>
              </span>
            </label>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-body">
          <h2>Catalog Listing</h2>
          <div class="form-grid">
            <BaseInput
              v-model.number="form.products_per_page"
              type="number"
              label="Products Per Page"
              min="1"
              max="100"
            />
            <BaseMultiselect
              v-model="form.default_sort_order"
              :options="options.sort_orders"
              label="label"
              value-prop="value"
              text-label="Default Sort Order"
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
  store_status: "open",
  allow_guest_checkout: true,
  allow_registration: true,
  default_customer_role: "customer",
  enable_wishlist: true,
  enable_product_reviews: true,
  enable_product_ratings: true,
  enable_compare_products: true,
  enable_recently_viewed: true,
  products_per_page: 12,
  default_sort_order: "newest",
});

const options = reactive({
  store_statuses: [] as { label: string; value: string }[],
  customer_roles: [] as { label: string; value: string }[],
  sort_orders: [] as { label: string; value: string }[],
});

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const [settingsRes, optionsRes] = await Promise.all([
      storeSettingService.getStore(),
      storeSettingService.storeOptions(),
    ]);

    const data = settingsRes.data || {};
    Object.assign(form, {
      store_status: data.store_status || "open",
      allow_guest_checkout: !!data.allow_guest_checkout,
      allow_registration: !!data.allow_registration,
      default_customer_role: data.default_customer_role || "customer",
      enable_wishlist: !!data.enable_wishlist,
      enable_product_reviews: !!data.enable_product_reviews,
      enable_product_ratings: !!data.enable_product_ratings,
      enable_compare_products: !!data.enable_compare_products,
      enable_recently_viewed: !!data.enable_recently_viewed,
      products_per_page: data.products_per_page || 12,
      default_sort_order: data.default_sort_order || "newest",
    });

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
    await storeSettingService.updateStore({ ...form });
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

.toggle-grid {
  display: grid;
  gap: 0.85rem;
}

.toggle-row {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  cursor: pointer;
}

.toggle-row span {
  display: grid;
  gap: 0.15rem;
}

.toggle-row strong {
  font-weight: 600;
}

.toggle-row small {
  color: #64748b;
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
}
</style>
