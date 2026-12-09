<template>
  <div class="order-detail">
    <div v-if="store.loading && !order" class="muted">Loading order...</div>
    <div v-else-if="!order" class="muted">Order not found.</div>
    <template v-else>
      <div class="page-header">
        <div>
          <NuxtLink to="/admin/orders" class="back">← Orders</NuxtLink>
          <h1>{{ order.order_number }}</h1>
          <p>
            Placed {{ formatDate(order.placed_at) }} ·
            <span class="badge">{{ labelize(order.status) }}</span>
            <span class="badge">{{ labelize(order.payment_status) }}</span>
          </p>
        </div>
        <div class="header-actions">
          <BaseButton variant="secondary" @click="openPrint('invoice')">Print Invoice</BaseButton>
          <BaseButton variant="secondary" @click="openPrint('shipping-label')">Print Label</BaseButton>
          <BaseButton variant="secondary" @click="showStatus = true">Update Status</BaseButton>
          <BaseButton variant="secondary" @click="showRefund = true">Refund</BaseButton>
          <BaseButton variant="danger" @click="showCancel = true">Cancel</BaseButton>
        </div>
      </div>

      <div class="detail-grid">
        <div class="main-col">
          <section class="card-block">
            <h2>Order Information</h2>
            <div class="info-grid">
              <div><span>Customer</span><strong>{{ order.customer?.name }}</strong></div>
              <div><span>Email</span><strong>{{ order.customer?.email }}</strong></div>
              <div><span>Phone</span><strong>{{ order.customer?.phone }}</strong></div>
              <div><span>Payment Method</span><strong class="capitalize">{{ labelize(order.payment_method) }}</strong></div>
              <div><span>Transaction ID</span><strong>{{ order.transaction_id || "—" }}</strong></div>
              <div><span>Invoice</span><strong>{{ order.invoice_number || "—" }}</strong></div>
            </div>
          </section>

          <section class="card-block">
            <h2>Ordered Products</h2>
            <div class="table-wrap">
              <table class="wizard-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th>Discount</th>
                    <th>Tax</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in order.items" :key="item.id">
                    <td>
                      <div class="product-cell">
                        <img v-if="item.image" :src="item.image" alt="" />
                        <div>
                          <strong>{{ item.product_name }}</strong>
                          <div v-if="item.variant_name" class="muted">{{ item.variant_name }}</div>
                        </div>
                      </div>
                    </td>
                    <td>{{ item.sku || "—" }}</td>
                    <td>{{ item.quantity }}</td>
                    <td>{{ money(item.unit_price) }}</td>
                    <td>{{ money(item.discount_amount) }}</td>
                    <td>{{ money(item.tax_amount) }}</td>
                    <td>{{ money(item.line_total) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section class="card-block">
            <h2>Order Timeline</h2>
            <ol class="timeline">
              <li v-for="event in order.timeline" :key="event.id">
                <strong class="capitalize">{{ labelize(event.status) }}</strong>
                <p class="muted">{{ event.note || "Status updated" }}</p>
                <small>{{ event.updated_by }} · {{ formatDate(event.created_at) }}</small>
              </li>
            </ol>
          </section>

          <section class="card-block">
            <h2>Returns</h2>
            <div v-if="!order.returns?.length" class="muted">No return requests.</div>
            <div v-for="ret in order.returns || []" :key="ret.id" class="return-card">
              <div class="return-head">
                <strong>{{ ret.reason }}</strong>
                <span class="badge">{{ labelize(ret.status) }}</span>
              </div>
              <p class="muted">{{ ret.customer_comments || "No customer comments" }}</p>
              <p v-if="ret.admin_response"><strong>Admin:</strong> {{ ret.admin_response }}</p>
              <div class="inline-actions">
                <BaseButton size="sm" variant="secondary" @click="setReturnStatus(ret.id, 'approved')">Approve</BaseButton>
                <BaseButton size="sm" variant="secondary" @click="setReturnStatus(ret.id, 'rejected')">Reject</BaseButton>
                <BaseButton size="sm" @click="setReturnStatus(ret.id, 'refunded')">Refund Return</BaseButton>
              </div>
            </div>
            <BaseButton class="mt" size="sm" variant="secondary" @click="showReturn = true">Create Return</BaseButton>
          </section>
        </div>

        <aside class="side-col">
          <section class="card-block">
            <h2>Order Summary</h2>
            <div class="totals">
              <div><span>Subtotal</span><span>{{ money(order.subtotal) }}</span></div>
              <div><span>Shipping</span><span>{{ money(order.shipping_amount) }}</span></div>
              <div><span>Tax</span><span>{{ money(order.tax_amount) }}</span></div>
              <div><span>Discount{{ order.coupon_code ? ` (${order.coupon_code})` : "" }}</span><span>-{{ money(order.discount_amount) }}</span></div>
              <div v-if="order.refunded_amount"><span>Refunded</span><span>-{{ money(order.refunded_amount) }}</span></div>
              <div class="grand"><span>Grand Total</span><strong>{{ money(order.grand_total) }}</strong></div>
            </div>
          </section>

          <section class="card-block">
            <h2>Shipping Address</h2>
            <AdminOrderAddressBlock :address="order.shipping_address" :fallback-name="order.customer?.name" :phone="order.customer?.phone" />
          </section>

          <section class="card-block">
            <h2>Billing Address</h2>
            <AdminOrderAddressBlock :address="order.billing_address" :fallback-name="order.customer?.name" :phone="order.customer?.phone" />
          </section>

          <section class="card-block">
            <h2>Shipping Information</h2>
            <div class="stack">
              <BaseInput v-model="shippingForm.tracking_number" label="Tracking Number" />
              <BaseInput v-model="shippingForm.courier_name" label="Courier Name" />
              <BaseInput v-model="shippingForm.estimated_delivery" label="Estimated Delivery" />
              <BaseMultiselect
                v-model="shippingForm.status"
                :options="orderStatusOptions"
                label="label"
                value-prop="value"
                text-label="Shipping Status"
                :can-clear="true"
                placeholder="Optional status update"
              />
              <BaseButton :loading="store.saving" @click="saveShipping">Update Shipping</BaseButton>
            </div>
            <p class="muted mt">Method: {{ order.shipping?.method || "—" }} · Cost: {{ money(order.shipping?.cost || 0) }}</p>
          </section>

          <section class="card-block">
            <h2>Customer Notes</h2>
            <p>{{ order.notes || "No customer notes." }}</p>
            <h3 class="subhead">Admin Internal Notes</h3>
            <div v-for="note in order.internal_notes || []" :key="note.id" class="note-item">
              <p>{{ note.note }}</p>
              <small class="muted">{{ note.author }} · {{ formatDate(note.created_at) }}</small>
            </div>
            <BaseTextarea v-model="noteText" placeholder="Add internal note..." :rows="3" class="mt" />
            <BaseButton class="mt" size="sm" :loading="store.saving" @click="addNote">Add Note</BaseButton>
          </section>

          <section class="card-block">
            <h2>Payment Status</h2>
            <BaseMultiselect
              v-model="paymentStatus"
              :options="paymentStatusOptions"
              label="label"
              value-prop="value"
              :can-clear="false"
            />
            <BaseButton class="mt" size="sm" :loading="store.saving" @click="savePaymentStatus">Update Payment</BaseButton>
          </section>
        </aside>
      </div>
    </template>

    <!-- Status Modal -->
    <div v-if="showStatus" class="modal">
      <div class="modal-panel">
        <h3>Update Order Status</h3>
        <BaseMultiselect v-model="statusForm.status" :options="orderStatusOptions" label="label" value-prop="value" :can-clear="false" />
        <BaseTextarea v-model="statusForm.note" class="mt" :rows="3" placeholder="Admin note" />
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="showStatus = false">Close</BaseButton>
          <BaseButton :loading="store.saving" @click="submitStatus">Save</BaseButton>
        </div>
      </div>
    </div>

    <!-- Refund Modal -->
    <div v-if="showRefund" class="modal">
      <div class="modal-panel">
        <h3>Refund Order</h3>
        <BaseInput v-model.number="refundForm.amount" type="number" label="Refund Amount" />
        <BaseInput v-model="refundForm.reason" label="Refund Reason" class="mt" />
        <BaseInput v-model="refundForm.method" label="Refund Method" class="mt" />
        <BaseTextarea v-model="refundForm.admin_notes" class="mt" :rows="3" placeholder="Admin notes" />
        <label class="checkbox-group mt">
          <input v-model="refundForm.restock" type="checkbox" class="checkbox-input" />
          <span class="checkbox-label">Restore inventory</span>
        </label>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="showRefund = false">Close</BaseButton>
          <BaseButton :loading="store.saving" @click="submitRefund">Process Refund</BaseButton>
        </div>
      </div>
    </div>

    <!-- Cancel Modal -->
    <div v-if="showCancel" class="modal">
      <div class="modal-panel">
        <h3>Cancel Order</h3>
        <BaseInput v-model="cancelForm.reason" label="Cancellation Reason" required />
        <BaseTextarea v-model="cancelForm.admin_notes" class="mt" :rows="3" placeholder="Admin notes" />
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="showCancel = false">Close</BaseButton>
          <BaseButton variant="danger" :loading="store.saving" @click="submitCancel">Cancel Order</BaseButton>
        </div>
      </div>
    </div>

    <!-- Return Modal -->
    <div v-if="showReturn" class="modal">
      <div class="modal-panel">
        <h3>Create Return Request</h3>
        <BaseInput v-model="returnForm.reason" label="Return Reason" required />
        <BaseTextarea v-model="returnForm.customer_comments" class="mt" :rows="3" placeholder="Customer comments" />
        <BaseTextarea v-model="returnForm.admin_response" class="mt" :rows="2" placeholder="Admin response" />
        <input class="mt" type="file" accept="image/*" multiple @change="onReturnFiles" />
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="showReturn = false">Close</BaseButton>
          <BaseButton :loading="store.saving" @click="submitReturn">Create</BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from "sweetalert2";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const route = useRoute();
const store = useAdminOrderStore();
const orderId = computed(() => Number(route.params.id));
const order = computed(() => store.current);

const showStatus = ref(false);
const showRefund = ref(false);
const showCancel = ref(false);
const showReturn = ref(false);
const noteText = ref("");
const paymentStatus = ref("pending");
const returnFiles = ref<File[]>([]);

const statusForm = reactive({ status: "processing", note: "" });
const refundForm = reactive({
  amount: 0,
  reason: "",
  method: "original",
  admin_notes: "",
  restock: false,
});
const cancelForm = reactive({ reason: "", admin_notes: "" });
const returnForm = reactive({ reason: "", customer_comments: "", admin_response: "" });
const shippingForm = reactive({
  tracking_number: "",
  courier_name: "",
  estimated_delivery: "",
  status: null as string | null,
});

const orderStatusOptions = computed(() => store.meta?.order_statuses || []);
const paymentStatusOptions = computed(() => store.meta?.payment_statuses || []);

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

function syncForms() {
  if (!order.value) return;
  paymentStatus.value = order.value.payment_status;
  statusForm.status = order.value.status;
  shippingForm.tracking_number = order.value.shipping?.tracking_number || "";
  shippingForm.courier_name = order.value.shipping?.courier_name || "";
  shippingForm.estimated_delivery = order.value.shipping?.estimated_delivery || "";
  refundForm.amount = Math.max(
    0,
    Number(order.value.grand_total || 0) - Number(order.value.refunded_amount || 0),
  );
  refundForm.method = order.value.payment_method;
}

async function reload() {
  await store.fetchOrder(orderId.value);
  syncForms();
}

async function submitStatus() {
  await store.updateStatus(orderId.value, { ...statusForm });
  showStatus.value = false;
  await reload();
  toast("Status updated");
}

async function savePaymentStatus() {
  await store.updatePaymentStatus(orderId.value, { payment_status: paymentStatus.value });
  await reload();
  toast("Payment status updated");
}

async function saveShipping() {
  await store.updateShipping(orderId.value, { ...shippingForm });
  await reload();
  toast("Shipping updated");
}

async function submitRefund() {
  await store.refund(orderId.value, { ...refundForm });
  showRefund.value = false;
  await reload();
  toast("Refund processed");
}

async function submitCancel() {
  await store.cancel(orderId.value, { ...cancelForm });
  showCancel.value = false;
  await reload();
  toast("Order cancelled");
}

async function addNote() {
  if (!noteText.value.trim()) return;
  await store.addNote(orderId.value, { note: noteText.value, is_customer_visible: false });
  noteText.value = "";
  await reload();
  toast("Note added");
}

function onReturnFiles(event: Event) {
  const input = event.target as HTMLInputElement;
  returnFiles.value = Array.from(input.files || []);
}

async function submitReturn() {
  const formData = new FormData();
  formData.append("reason", returnForm.reason);
  if (returnForm.customer_comments) formData.append("customer_comments", returnForm.customer_comments);
  if (returnForm.admin_response) formData.append("admin_response", returnForm.admin_response);
  returnFiles.value.forEach((file) => formData.append("images[]", file));
  await store.createReturn(orderId.value, formData);
  showReturn.value = false;
  await reload();
  toast("Return created");
}

async function setReturnStatus(returnId: number, status: string) {
  await store.updateReturn(returnId, {
    status,
    refund_amount: status === "refunded" ? order.value?.grand_total : undefined,
    restock: status === "refunded",
  });
  await reload();
  toast("Return updated");
}

function openPrint(type: "invoice" | "shipping-label") {
  window.open(`/admin/orders/${orderId.value}/${type}`, "_blank");
}

function toast(title: string) {
  Swal.fire({ toast: true, icon: "success", title, timer: 1600, showConfirmButton: false, position: "top-end" });
}

onMounted(async () => {
  if (!store.meta) await store.fetchMeta();
  await reload();
});
</script>

<style scoped>
.order-detail { display: grid; gap: 1rem; }
.page-header { display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
.back { color: #2563eb; text-decoration: none; font-size: 0.9rem; }
h1 { margin: 0.35rem 0; }
.header-actions, .modal-actions, .inline-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.detail-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 1rem; align-items: start; }
.card-block { background: #fff; border: 1px solid #e8edf5; border-radius: 12px; padding: 1rem 1.1rem; margin-bottom: 1rem; }
.card-block h2 { margin: 0 0 0.85rem; font-size: 1rem; }
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.info-grid span, .muted { color: #64748b; font-size: 0.85rem; }
.info-grid strong { display: block; margin-top: 0.2rem; }
.product-cell { display: flex; gap: 0.65rem; align-items: center; }
.product-cell img { width: 48px; height: 48px; border-radius: 8px; object-fit: cover; }
.totals { display: grid; gap: 0.45rem; }
.totals > div { display: flex; justify-content: space-between; }
.grand { border-top: 1px solid #e2e8f0; padding-top: 0.55rem; margin-top: 0.25rem; }
.timeline { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.85rem; }
.timeline li { border-left: 3px solid #2563eb; padding-left: 0.85rem; }
.badge { display: inline-block; background: #eff6ff; color: #1d4ed8; border-radius: 999px; padding: 0.15rem 0.55rem; font-size: 0.78rem; text-transform: capitalize; margin-right: 0.35rem; }
.stack { display: grid; gap: 0.65rem; }
.subhead { margin: 1rem 0 0.5rem; font-size: 0.95rem; }
.note-item, .return-card { border-top: 1px solid #f1f5f9; padding-top: 0.65rem; margin-top: 0.65rem; }
.return-head { display: flex; justify-content: space-between; gap: 0.5rem; }
.mt { margin-top: 0.75rem; }
.capitalize { text-transform: capitalize; }
.modal { position: fixed; inset: 0; background: rgba(15,23,42,.45); display: grid; place-items: center; z-index: 1200; padding: 1rem; }
.modal-panel { width: min(480px, 100%); background: #fff; border-radius: 12px; padding: 1.25rem; }
.checkbox-group { display: flex; align-items: center; gap: 0.5rem; }
@media (max-width: 960px) {
  .detail-grid, .info-grid { grid-template-columns: 1fr; }
}
</style>
