<template>
  <div class="orders-page">
    <div class="page-header">
      <div>
        <h1>Orders</h1>
        <p>Manage the complete order lifecycle.</p>
      </div>
      <div class="header-actions">
        <BaseButton variant="secondary" @click="exportOrders">Export CSV</BaseButton>
        <BaseButton variant="secondary" @click="toggleTrashed">
          {{ filters.trashed ? "Active Orders" : "Deleted Orders" }}
        </BaseButton>
      </div>
    </div>

    <div v-if="dashboard" class="stats-grid">
      <div v-for="card in summaryCards" :key="card.key" class="stat-card">
        <span class="stat-label">{{ card.label }}</span>
        <strong class="stat-value">{{ card.value }}</strong>
      </div>
    </div>

    <div class="card filters-card">
      <div class="card-body filters-grid">
        <BaseInput v-model="filters.order_number" label="Order Number" placeholder="ORD-..." />
        <BaseInput v-model="filters.customer" label="Customer" placeholder="Name / email / phone" />
        <BaseMultiselect
          v-model="filters.payment_method"
          :options="paymentMethodOptions"
          label="label"
          value-prop="value"
          placeholder="Payment Method"
          text-label="Payment Method"
          :can-clear="true"
        />
        <BaseMultiselect
          v-model="filters.payment_status"
          :options="paymentStatusOptions"
          label="label"
          value-prop="value"
          placeholder="Payment Status"
          text-label="Payment Status"
          :can-clear="true"
        />
        <BaseMultiselect
          v-model="filters.status"
          :options="orderStatusOptions"
          label="label"
          value-prop="value"
          placeholder="Order Status"
          text-label="Order Status"
          :can-clear="true"
        />
        <BaseInput v-model="filters.shipping_method" label="Shipping Method" />
        <BaseInput v-model="filters.date_from" type="date" label="Date From" />
        <BaseInput v-model="filters.date_to" type="date" label="Date To" />
        <BaseInput v-model.number="filters.min_amount" type="number" label="Min Amount" />
        <BaseInput v-model.number="filters.max_amount" type="number" label="Max Amount" />
        <div class="filter-actions">
          <BaseButton @click="applyFilters">Apply Filters</BaseButton>
          <BaseButton variant="secondary" @click="resetFilters">Reset</BaseButton>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-body bulk-bar">
        <label class="checkbox-group">
          <input v-model="selectAll" type="checkbox" class="checkbox-input" @change="toggleSelectAll" />
          <span class="checkbox-label">Select all</span>
        </label>
        <BaseMultiselect
          v-model="bulkStatus"
          :options="orderStatusOptions"
          label="label"
          value-prop="value"
          placeholder="Bulk status"
          :can-clear="true"
          style="min-width: 180px"
        />
        <BaseButton size="sm" :disabled="!selectedIds.length" @click="bulkUpdateStatus">
          Update Status
        </BaseButton>
        <BaseButton size="sm" variant="secondary" :disabled="!selectedIds.length" @click="bulkPrintInvoices">
          Print Invoices
        </BaseButton>
        <BaseButton size="sm" variant="secondary" :disabled="!selectedIds.length" @click="bulkPrintLabels">
          Print Labels
        </BaseButton>
        <BaseButton
          size="sm"
          variant="danger"
          :disabled="!selectedIds.length"
          @click="bulkDeleteOrRestore"
        >
          {{ filters.trashed ? "Restore" : "Delete" }}
        </BaseButton>
      </div>

      <div class="card-body">
        <div v-if="store.loading" class="muted">Loading orders...</div>
        <div v-else-if="!store.items.length" class="muted">No orders found.</div>
        <div v-else class="table-wrap">
          <table class="wizard-table">
            <thead>
              <tr>
                <th></th>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Grand Total</th>
                <th>Payment</th>
                <th>Payment Status</th>
                <th>Order Status</th>
                <th>Shipping</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in store.items" :key="row.id">
                <td>
                  <input v-model="selectedIds" type="checkbox" :value="row.id" />
                </td>
                <td>
                  <NuxtLink :to="`/admin/orders/${row.id}`" class="link">{{ row.order_number }}</NuxtLink>
                </td>
                <td>
                  <div>{{ row.customer }}</div>
                  <small class="muted">{{ row.customer_email }}</small>
                </td>
                <td>{{ row.total_items }}</td>
                <td>{{ money(row.grand_total) }}</td>
                <td class="capitalize">{{ labelize(row.payment_method) }}</td>
                <td><span class="badge">{{ labelize(row.payment_status) }}</span></td>
                <td><span class="badge status">{{ labelize(row.status) }}</span></td>
                <td>{{ row.shipping_method || "—" }}</td>
                <td>{{ formatDate(row.placed_at) }}</td>
                <td>
                  <div class="row-actions">
                    <BaseButton size="sm" variant="secondary" @click="navigateTo(`/admin/orders/${row.id}`)">
                      View
                    </BaseButton>
                    <BaseButton size="sm" variant="secondary" @click="openStatus(row)">Status</BaseButton>
                    <BaseButton size="sm" variant="secondary" @click="printInvoice(row.id)">Invoice</BaseButton>
                    <BaseButton size="sm" variant="secondary" @click="printLabel(row.id)">Label</BaseButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="store.listMeta && store.listMeta.last_page > 1" class="pager">
          <BaseButton
            variant="secondary"
            size="sm"
            :disabled="page <= 1"
            @click="changePage(page - 1)"
          >
            Previous
          </BaseButton>
          <span>Page {{ page }} / {{ store.listMeta.last_page }}</span>
          <BaseButton
            variant="secondary"
            size="sm"
            :disabled="page >= store.listMeta.last_page"
            @click="changePage(page + 1)"
          >
            Next
          </BaseButton>
        </div>
      </div>
    </div>

    <div v-if="statusModal" class="modal">
      <div class="modal-panel">
        <h3>Update Status — {{ statusModal.order_number }}</h3>
        <BaseMultiselect
          v-model="statusForm.status"
          :options="orderStatusOptions"
          label="label"
          value-prop="value"
          text-label="Order Status"
          :can-clear="false"
        />
        <BaseTextarea v-model="statusForm.note" label="Admin Note" class="mt" :rows="3" />
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="statusModal = null">Cancel</BaseButton>
          <BaseButton :loading="store.saving" @click="submitStatus">Update</BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from "sweetalert2";
import { adminOrderService } from "~/services/admin-order.service";
import { useApi } from "~/services/api";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const store = useAdminOrderStore();
const auth = useAuthStore();
const dashboard = computed(() => store.dashboard);
const page = ref(1);
const selectedIds = ref<number[]>([]);
const selectAll = ref(false);
const bulkStatus = ref<string | null>(null);
const statusModal = ref<Record<string, any> | null>(null);
const statusForm = reactive({ status: "processing", note: "" });

const filters = reactive({
  order_number: "",
  customer: "",
  payment_method: null as string | null,
  payment_status: null as string | null,
  status: null as string | null,
  shipping_method: "",
  date_from: "",
  date_to: "",
  min_amount: null as number | null,
  max_amount: null as number | null,
  trashed: false,
});

const orderStatusOptions = computed(() => store.meta?.order_statuses || []);
const paymentStatusOptions = computed(() => store.meta?.payment_statuses || []);
const paymentMethodOptions = computed(() => store.meta?.payment_methods || []);

const summaryCards = computed(() => {
  const d = dashboard.value || {};
  return [
    { key: "total", label: "Total Orders", value: d.total_orders ?? 0 },
    { key: "pending", label: "Pending", value: d.pending_orders ?? 0 },
    { key: "processing", label: "Processing", value: d.processing_orders ?? 0 },
    { key: "packed", label: "Packed", value: d.packed_orders ?? 0 },
    { key: "shipped", label: "Shipped", value: d.shipped_orders ?? 0 },
    { key: "ofd", label: "Out for Delivery", value: d.out_for_delivery ?? 0 },
    { key: "delivered", label: "Delivered", value: d.delivered_orders ?? 0 },
    { key: "cancelled", label: "Cancelled", value: d.cancelled_orders ?? 0 },
    { key: "returned", label: "Returned", value: d.returned_orders ?? 0 },
    { key: "refunded", label: "Refunded", value: d.refunded_orders ?? 0 },
    { key: "today", label: "Today's Orders", value: d.todays_orders ?? 0 },
    { key: "revenue", label: "Total Revenue", value: money(d.total_revenue ?? 0) },
  ];
});

function money(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}

function labelize(value?: string) {
  return String(value || "—").replaceAll("_", " ");
}

function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

function currentParams() {
  return {
    page: page.value,
    per_page: 20,
    ...Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== "" && v !== null && v !== false),
    ),
    trashed: filters.trashed ? 1 : undefined,
  };
}

async function load() {
  selectedIds.value = [];
  selectAll.value = false;
  await store.fetchOrders(currentParams());
}

async function applyFilters() {
  page.value = 1;
  await load();
}

async function resetFilters() {
  Object.assign(filters, {
    order_number: "",
    customer: "",
    payment_method: null,
    payment_status: null,
    status: null,
    shipping_method: "",
    date_from: "",
    date_to: "",
    min_amount: null,
    max_amount: null,
    trashed: filters.trashed,
  });
  page.value = 1;
  await load();
}

async function toggleTrashed() {
  filters.trashed = !filters.trashed;
  page.value = 1;
  await load();
}

async function changePage(next: number) {
  page.value = next;
  await load();
}

function toggleSelectAll() {
  selectedIds.value = selectAll.value ? store.items.map((row) => row.id) : [];
}

function openStatus(row: Record<string, any>) {
  statusModal.value = row;
  statusForm.status = row.status;
  statusForm.note = "";
}

async function submitStatus() {
  if (!statusModal.value) return;
  await store.updateStatus(statusModal.value.id, { ...statusForm });
  statusModal.value = null;
  await load();
  Swal.fire({ toast: true, icon: "success", title: "Status updated", timer: 1600, showConfirmButton: false, position: "top-end" });
}

async function bulkUpdateStatus() {
  if (!bulkStatus.value || !selectedIds.value.length) return;
  await store.bulk({ action: "update_status", ids: selectedIds.value, status: bulkStatus.value });
  await load();
  Swal.fire({ toast: true, icon: "success", title: "Bulk status updated", timer: 1600, showConfirmButton: false, position: "top-end" });
}

async function bulkDeleteOrRestore() {
  const action = filters.trashed ? "restore" : "delete";
  const result = await Swal.fire({
    title: action === "delete" ? "Delete selected?" : "Restore selected?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: action === "delete" ? "Delete" : "Restore",
  });
  if (!result.isConfirmed) return;
  await store.bulk({ action, ids: selectedIds.value });
  await load();
}

async function exportOrders() {
  const api = useApi();
  const response = await api.get(adminOrderService.exportUrl(currentParams()), {
    responseType: "blob",
    headers: { Authorization: `Bearer ${auth.token}` },
  });
  const url = URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `orders-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function printInvoice(id: number) {
  window.open(`/admin/orders/${id}/invoice`, "_blank");
}

function printLabel(id: number) {
  window.open(`/admin/orders/${id}/shipping-label`, "_blank");
}

function bulkPrintInvoices() {
  selectedIds.value.forEach((id) => printInvoice(id));
}

function bulkPrintLabels() {
  selectedIds.value.forEach((id) => printLabel(id));
}

onMounted(async () => {
  await Promise.all([store.fetchMeta(), store.fetchDashboard(), load()]);
});
</script>

<style scoped>
.orders-page {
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
  color: #64748b;
  margin: 0.25rem 0 0;
}

.header-actions,
.row-actions,
.modal-actions,
.filter-actions,
.bulk-bar,
.pager {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  align-items: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.75rem;
}

.stat-card {
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 12px;
  padding: 0.9rem 1rem;
}

.stat-label {
  display: block;
  color: #64748b;
  font-size: 0.75rem;
  margin-bottom: 0.35rem;
}

.stat-value {
  font-size: 1.15rem;
  color: #0f172a;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.75rem;
  align-items: end;
}

.filter-actions {
  grid-column: 1 / -1;
}

.bulk-bar {
  border-bottom: 1px solid #eef2f7;
}

.link {
  color: #2563eb;
  text-decoration: none;
  font-weight: 600;
}

.badge {
  display: inline-block;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 0.15rem 0.55rem;
  font-size: 0.78rem;
  text-transform: capitalize;
}

.badge.status {
  background: #eff6ff;
  color: #1d4ed8;
}

.capitalize {
  text-transform: capitalize;
}

.pager {
  justify-content: center;
  margin-top: 1rem;
}

.modal {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: grid;
  place-items: center;
  z-index: 1200;
  padding: 1rem;
}

.modal-panel {
  width: min(480px, 100%);
  background: #fff;
  border-radius: 12px;
  padding: 1.25rem;
}

.mt {
  margin-top: 0.75rem;
}
</style>
