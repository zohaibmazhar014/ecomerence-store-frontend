<template>
  <div class="print-page">
    <div class="no-print actions">
      <BaseButton @click="print">Print Label</BaseButton>
      <BaseButton variant="secondary" @click="downloadPdfHint">Download PDF</BaseButton>
      <BaseButton variant="secondary" @click="navigateTo(`/admin/orders/${orderId}`)">Back</BaseButton>
    </div>

    <div v-if="loading" class="muted">Loading label...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else-if="label" class="label-card" id="label-print">
      <div class="label-top">
        <strong>{{ label.courier_name || "Courier" }}</strong>
        <span>{{ label.order_number }}</span>
      </div>
      <h1>{{ label.customer_name }}</h1>
      <p class="phone">{{ label.phone }}</p>
      <div v-if="label.address" class="address">
        <p>{{ label.address.address_line1 }}</p>
        <p v-if="label.address.address_line2">{{ label.address.address_line2 }}</p>
        <p>{{ [label.address.city, label.address.state, label.address.postal_code].filter(Boolean).join(", ") }}</p>
        <p>{{ label.address.country }}</p>
      </div>
      <div class="tracking">
        <span>Tracking</span>
        <strong>{{ label.tracking_number || "Not assigned" }}</strong>
      </div>
      <div class="barcode">
        <svg ref="qrRef" class="qr" />
        <code>{{ label.barcode }}</code>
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
const label = ref<any>(null);
const loading = ref(true);
const error = ref("");
const qrRef = ref<SVGElement | null>(null);

function print() {
  window.print();
}
function downloadPdfHint() {
  Swal.fire("Download PDF", "Use your browser Print → Save as PDF.", "info");
}

function renderQr(text: string) {
  // Lightweight QR-like barcode block without external dependency
  if (!qrRef.value) return;
  const size = 120;
  qrRef.value.setAttribute("viewBox", `0 0 ${size} ${size}`);
  qrRef.value.innerHTML = "";
  const hash = Array.from(text).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cells = 10;
  const cell = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const on = ((hash + x * 17 + y * 31) % 5) !== 0;
      if (!on) continue;
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", String(x * cell));
      rect.setAttribute("y", String(y * cell));
      rect.setAttribute("width", String(cell));
      rect.setAttribute("height", String(cell));
      rect.setAttribute("fill", "#0f172a");
      qrRef.value.appendChild(rect);
    }
  }
}

onMounted(async () => {
  try {
    const response = await adminOrderService.shippingLabel(orderId.value);
    label.value = response.data;
    await nextTick();
    renderQr(String(label.value.barcode || label.value.order_number));
  } catch {
    error.value = "Unable to load shipping label.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.print-page { max-width: 480px; margin: 0 auto; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.label-card {
  background: #fff;
  border: 2px solid #0f172a;
  border-radius: 12px;
  padding: 1.25rem;
}
.label-top { display: flex; justify-content: space-between; margin-bottom: 0.75rem; text-transform: uppercase; font-size: 0.8rem; }
h1 { margin: 0 0 0.35rem; font-size: 1.4rem; }
.phone, .address p { margin: 0.15rem 0; color: #334155; }
.tracking { margin: 1rem 0; padding: 0.75rem; background: #f8fafc; border-radius: 8px; }
.tracking span { display: block; color: #64748b; font-size: 0.8rem; }
.barcode { display: grid; justify-items: center; gap: 0.5rem; margin-top: 1rem; }
.qr { width: 120px; height: 120px; border: 1px solid #e2e8f0; }
code { font-size: 0.85rem; letter-spacing: 0.04em; }
.muted { color: #64748b; }
.error { color: #dc2626; }
@media print {
  .no-print { display: none !important; }
  .label-card { border-width: 2px; }
}
</style>
