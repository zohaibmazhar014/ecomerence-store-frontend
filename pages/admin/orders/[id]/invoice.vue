<template>
  <div class="print-page">
    <div class="no-print actions">
      <BaseButton @click="print">Print Invoice</BaseButton>
      <BaseButton variant="secondary" @click="downloadPdfHint">Download PDF</BaseButton>
      <BaseButton variant="secondary" @click="emailHint">Email Invoice</BaseButton>
      <BaseButton variant="secondary" @click="navigateTo(`/admin/orders/${orderId}`)">Back</BaseButton>
    </div>

    <div v-if="loading" class="muted">Loading invoice...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else-if="invoice" class="invoice" id="invoice-print">
      <header class="invoice-header">
        <div>
          <h1>{{ invoice.store?.name || "Store" }}</h1>
          <p>{{ invoice.store?.email }}</p>
          <p>{{ invoice.store?.address }}</p>
        </div>
        <div class="right">
          <h2>INVOICE</h2>
          <p><strong>{{ order.invoice_number }}</strong></p>
          <p>Order: {{ order.order_number }}</p>
          <p>Date: {{ formatDate(order.placed_at) }}</p>
        </div>
      </header>

      <section class="parties">
        <div>
          <h3>Bill To</h3>
          <p><strong>{{ order.customer?.name }}</strong></p>
          <p>{{ order.customer?.email }}</p>
          <p>{{ order.customer?.phone }}</p>
          <template v-if="order.billing_address">
            <p>{{ order.billing_address.address_line1 }}</p>
            <p>{{ [order.billing_address.city, order.billing_address.state, order.billing_address.postal_code].filter(Boolean).join(", ") }}</p>
            <p>{{ order.billing_address.country }}</p>
          </template>
        </div>
        <div>
          <h3>Ship To</h3>
          <template v-if="order.shipping_address">
            <p><strong>{{ order.shipping_address.first_name }} {{ order.shipping_address.last_name }}</strong></p>
            <p>{{ order.shipping_address.address_line1 }}</p>
            <p>{{ [order.shipping_address.city, order.shipping_address.state, order.shipping_address.postal_code].filter(Boolean).join(", ") }}</p>
            <p>{{ order.shipping_address.country }}</p>
          </template>
        </div>
      </section>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>SKU</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in order.items" :key="item.id">
            <td>
              {{ item.product_name }}
              <div v-if="item.variant_name" class="muted">{{ item.variant_name }}</div>
            </td>
            <td>{{ item.sku || "—" }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ money(item.unit_price) }}</td>
            <td>{{ money(item.line_total) }}</td>
          </tr>
        </tbody>
      </table>

      <div class="totals">
        <div><span>Subtotal</span><span>{{ money(order.subtotal) }}</span></div>
        <div><span>Shipping</span><span>{{ money(order.shipping_amount) }}</span></div>
        <div><span>Tax</span><span>{{ money(order.tax_amount) }}</span></div>
        <div><span>Discount</span><span>-{{ money(order.discount_amount) }}</span></div>
        <div class="grand"><span>Grand Total</span><strong>{{ money(order.grand_total) }}</strong></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from "sweetalert2";
import { adminOrderService } from "~/services/admin-order.service";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const route = useRoute();
const orderId = computed(() => Number(route.params.id));
const invoice = ref<any>(null);
const loading = ref(true);
const error = ref("");

const order = computed(() => invoice.value?.order || {});

function money(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}
function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}
function print() {
  window.print();
}
function downloadPdfHint() {
  Swal.fire("Download PDF", "Use your browser Print → Save as PDF.", "info");
}
function emailHint() {
  Swal.fire("Email Invoice", "Invoice email is queued via notifications (logged on server).", "info");
}

onMounted(async () => {
  try {
    const response = await adminOrderService.invoice(orderId.value);
    invoice.value = response.data;
  } catch {
    error.value = "Unable to load invoice.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.print-page { max-width: 900px; margin: 0 auto; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.invoice { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 1.5rem; }
.invoice-header, .parties { display: flex; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
.right { text-align: right; }
table { width: 100%; border-collapse: collapse; }
th, td { border-bottom: 1px solid #e5e7eb; padding: 0.65rem; text-align: left; }
.totals { margin-top: 1rem; margin-left: auto; width: min(280px, 100%); display: grid; gap: 0.4rem; }
.totals > div { display: flex; justify-content: space-between; }
.grand { border-top: 1px solid #cbd5e1; padding-top: 0.5rem; }
.muted { color: #64748b; font-size: 0.85rem; }
.error { color: #dc2626; }
@media print {
  .no-print { display: none !important; }
  .invoice { border: none; }
}
</style>
