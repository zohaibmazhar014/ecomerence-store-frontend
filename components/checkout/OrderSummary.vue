<template>
  <aside class="summary">
    <h2>Order Summary</h2>

    <div v-if="!items.length" class="muted">Your cart is empty.</div>

    <div v-for="item in items" :key="`${item.product_id}-${item.variant_id}`" class="line">
      <div class="thumb">
        <img v-if="item.image" :src="item.image" :alt="item.product_name" />
        <div v-else class="fallback">{{ item.product_name?.slice(0, 1) }}</div>
      </div>
      <div class="meta">
        <strong>{{ item.product_name }}</strong>
        <p v-if="item.variant_name" class="muted">{{ item.variant_name }}</p>
        <p class="muted">SKU: {{ item.sku || "—" }}</p>
        <p class="muted">Qty {{ item.quantity }} × {{ money(item.unit_price) }}</p>
      </div>
      <div class="total">{{ money(item.line_total) }}</div>
    </div>

    <div class="totals">
      <div><span>Subtotal</span><span>{{ money(totals.subtotal) }}</span></div>
      <div v-if="totals.discount"><span>Discount{{ couponCode ? ` (${couponCode})` : "" }}</span><span>-{{ money(totals.discount) }}</span></div>
      <div><span>Shipping</span><span>{{ money(totals.shipping) }}</span></div>
      <div><span>Tax</span><span>{{ money(totals.tax) }}</span></div>
      <div class="grand"><span>Grand Total</span><strong>{{ money(totals.grand_total) }}</strong></div>
    </div>
  </aside>
</template>

<script setup lang="ts">
defineProps<{
  items: Record<string, any>[];
  totals: {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    grand_total: number;
  };
  couponCode?: string | null;
}>();

function money(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}
</script>

<style scoped>
.summary {
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 14px;
  padding: 1.25rem;
  position: sticky;
  top: 1rem;
}

h2 {
  margin: 0 0 1rem;
  font-size: 1.05rem;
}

.line {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f1f5f9;
}

.thumb,
.fallback {
  width: 64px;
  height: 64px;
  border-radius: 10px;
  overflow: hidden;
  background: #f8fafc;
  display: grid;
  place-items: center;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.meta p,
.muted {
  margin: 0.15rem 0 0;
  color: #64748b;
  font-size: 0.85rem;
}

.totals {
  margin-top: 1rem;
  display: grid;
  gap: 0.55rem;
}

.totals > div {
  display: flex;
  justify-content: space-between;
  color: #334155;
  font-size: 0.95rem;
}

.grand {
  margin-top: 0.35rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e2e8f0;
  font-size: 1.05rem;
  color: #0f172a;
}
</style>
