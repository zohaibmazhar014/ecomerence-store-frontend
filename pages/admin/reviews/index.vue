<template>
  <div class="reviews-page">
    <div class="page-header">
      <div>
        <h1>Product Reviews</h1>
        <p>Moderate customer reviews and manage ratings.</p>
      </div>
      <BaseButton @click="openCreate">Add Review</BaseButton>
    </div>

    <div class="card filters-card">
      <div class="card-body filters">
        <BaseInput v-model="filters.search" label="Search" placeholder="Customer, product, review..." />
        <BaseMultiselect
          v-model="filters.status"
          :options="statusOptions"
          label="label"
          value-prop="value"
          text-label="Status"
          placeholder="All statuses"
          :can-clear="true"
        />
        <div class="filter-actions">
          <BaseButton @click="load">Apply</BaseButton>
          <BaseButton variant="secondary" @click="resetFilters">Reset</BaseButton>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <div v-if="store.loading" class="muted">Loading reviews...</div>
        <div v-else-if="!store.items.length" class="muted">No reviews found.</div>
        <div v-else class="table-wrap">
          <table class="wizard-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in store.items" :key="row.id">
                <td>{{ row.product?.name || "—" }}</td>
                <td>
                  <div>{{ row.customer_name || "—" }}</div>
                  <small class="muted">{{ row.customer_email }}</small>
                </td>
                <td>{{ row.rating }}/5</td>
                <td class="review-cell">{{ row.review }}</td>
                <td><span class="badge" :class="row.status">{{ row.status }}</span></td>
                <td>{{ formatDate(row.created_at) }}</td>
                <td>
                  <div class="row-actions">
                    <BaseButton
                      v-if="row.status !== 'approved'"
                      size="sm"
                      @click="setStatus(row.id, 'approved')"
                    >
                      Approve
                    </BaseButton>
                    <BaseButton
                      v-if="row.status !== 'rejected'"
                      size="sm"
                      variant="secondary"
                      @click="setStatus(row.id, 'rejected')"
                    >
                      Reject
                    </BaseButton>
                    <BaseButton size="sm" variant="secondary" @click="openEdit(row)">Edit</BaseButton>
                    <BaseButton size="sm" variant="danger" @click="remove(row.id)">Delete</BaseButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="store.meta && store.meta.last_page > 1" class="pager">
          <BaseButton variant="secondary" size="sm" :disabled="page <= 1" @click="changePage(page - 1)">
            Previous
          </BaseButton>
          <span>Page {{ page }} / {{ store.meta.last_page }}</span>
          <BaseButton
            variant="secondary"
            size="sm"
            :disabled="page >= store.meta.last_page"
            @click="changePage(page + 1)"
          >
            Next
          </BaseButton>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal">
      <div class="modal-panel">
        <h3>{{ editingId ? "Edit Review" : "Add Review" }}</h3>
        <form class="form-grid" @submit.prevent="submit">
          <BaseMultiselect
            v-model="form.product_id"
            :options="productOptions"
            label="label"
            value-prop="value"
            text-label="Product"
            :can-clear="false"
            :searchable="true"
            class="span-2"
            required
          />
          <BaseInput v-model="form.customer_name" label="Customer Name" />
          <BaseInput v-model="form.customer_email" type="email" label="Customer Email" />
          <BaseMultiselect
            v-model="form.rating"
            :options="ratingOptions"
            label="label"
            value-prop="value"
            text-label="Rating"
            :can-clear="false"
          />
          <BaseMultiselect
            v-model="form.status"
            :options="statusOptions"
            label="label"
            value-prop="value"
            text-label="Status"
            :can-clear="false"
          />
          <BaseTextarea v-model="form.review" label="Review" class="span-2" :rows="4" required />
          <div v-if="formError" class="wizard-alert error span-2">{{ formError }}</div>
          <div class="modal-actions span-2">
            <BaseButton type="button" variant="secondary" @click="showModal = false">Cancel</BaseButton>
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
import { apiGet } from "~/services/api";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const store = useReviewStore();
const page = ref(1);
const showModal = ref(false);
const editingId = ref<number | null>(null);
const formError = ref("");
const productOptions = ref<{ label: string; value: number }[]>([]);

const filters = reactive({
  search: "",
  status: null as string | null,
});

const form = reactive({
  product_id: null as number | null,
  customer_name: "",
  customer_email: "",
  rating: 5,
  review: "",
  status: "pending",
});

const statusOptions = [
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const ratingOptions = [5, 4, 3, 2, 1].map((n) => ({ label: `${n} Stars`, value: n }));

function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

async function load() {
  await store.fetchAll({
    page: page.value,
    per_page: 20,
    search: filters.search || undefined,
    status: filters.status || undefined,
  });
}

function resetFilters() {
  filters.search = "";
  filters.status = null;
  page.value = 1;
  load();
}

async function changePage(next: number) {
  page.value = next;
  await load();
}

function openCreate() {
  editingId.value = null;
  Object.assign(form, {
    product_id: null,
    customer_name: "",
    customer_email: "",
    rating: 5,
    review: "",
    status: "approved",
  });
  formError.value = "";
  showModal.value = true;
}

function openEdit(row: Record<string, any>) {
  editingId.value = row.id;
  Object.assign(form, {
    product_id: row.product_id,
    customer_name: row.customer_name || "",
    customer_email: row.customer_email || "",
    rating: row.rating,
    review: row.review || "",
    status: row.status,
  });
  formError.value = "";
  showModal.value = true;
}

async function submit() {
  formError.value = "";
  if (!form.product_id || !form.review) {
    formError.value = "Product and review text are required.";
    return;
  }

  try {
    if (editingId.value) {
      await store.update(editingId.value, { ...form });
    } else {
      await store.create({ ...form });
    }
    showModal.value = false;
    await load();
    Swal.fire({
      toast: true,
      icon: "success",
      title: editingId.value ? "Updated" : "Created",
      timer: 1600,
      showConfirmButton: false,
      position: "top-end",
    });
  } catch {
    formError.value = store.error || "Save failed.";
  }
}

async function setStatus(id: number, status: string) {
  await store.updateStatus(id, status);
  Swal.fire({
    toast: true,
    icon: "success",
    title: `Marked ${status}`,
    timer: 1400,
    showConfirmButton: false,
    position: "top-end",
  });
}

async function remove(id: number) {
  const result = await Swal.fire({
    title: "Delete review?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
  });
  if (!result.isConfirmed) return;
  await store.remove(id);
}

onMounted(async () => {
  try {
    const response = await apiGet("/products", { params: { per_page: 100 } });
    productOptions.value = (response.data || []).map((p: any) => ({
      label: p.name,
      value: p.id,
    }));
  } catch {
    productOptions.value = [];
  }
  await load();
});
</script>

<style scoped>
.reviews-page { display: grid; gap: 1rem; }
.page-header { display: flex; justify-content: space-between; gap: 1rem; align-items: start; }
.page-header h1 { margin: 0; }
.page-header p, .muted { color: #64748b; margin: 0.25rem 0 0; }
.filters { display: grid; grid-template-columns: 1fr 220px auto; gap: 0.75rem; align-items: end; }
.filter-actions, .row-actions, .modal-actions, .pager { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; }
.pager { justify-content: center; margin-top: 1rem; }
.review-cell { max-width: 280px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.badge { display: inline-block; border-radius: 999px; padding: 0.15rem 0.55rem; font-size: 0.75rem; text-transform: capitalize; background: #f1f5f9; }
.badge.approved { background: #ecfdf5; color: #047857; }
.badge.pending { background: #fffbeb; color: #b45309; }
.badge.rejected { background: #fff1f2; color: #be123c; }
.modal { position: fixed; inset: 0; background: rgba(15,23,42,.45); display: grid; place-items: center; z-index: 1200; padding: 1rem; }
.modal-panel { width: min(640px, 100%); background: #fff; border-radius: 12px; padding: 1.25rem; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
.span-2 { grid-column: span 2; }
@media (max-width: 800px) {
  .filters, .form-grid { grid-template-columns: 1fr; }
  .span-2 { grid-column: span 1; }
}
</style>
