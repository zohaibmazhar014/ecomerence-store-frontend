<template>
  <div class="success-page">
    <div v-if="loading" class="state">Loading order...</div>
    <div v-else-if="error" class="state error">{{ error }}</div>
    <div v-else-if="order" class="success-card">
      <div class="badge">Order Confirmed</div>
      <h1>Thank you for your order</h1>
      <p class="lead">We've received your order and will begin processing it shortly.</p>

      <div class="meta-grid">
        <div>
          <span class="label">Order Number</span>
          <strong>{{ order.order_number }}</strong>
        </div>
        <div>
          <span class="label">Order Date</span>
          <strong>{{ formatDate(order.placed_at) }}</strong>
        </div>
        <div>
          <span class="label">Payment Status</span>
          <strong class="capitalize">{{ order.payment_status }}</strong>
        </div>
        <div>
          <span class="label">Order Status</span>
          <strong class="capitalize">{{ order.status }}</strong>
        </div>
        <div>
          <span class="label">Estimated Delivery</span>
          <strong>
            {{ order.estimated_delivery_date || order.estimated_delivery || "—" }}
          </strong>
        </div>
        <div>
          <span class="label">Payment Method</span>
          <strong class="capitalize">{{ String(order.payment_method || "").replaceAll("_", " ") }}</strong>
        </div>
      </div>

      <CheckoutOrderSummary
        :items="order.items || []"
        :totals="{
          subtotal: order.subtotal,
          discount: order.discount_amount,
          shipping: order.shipping_amount,
          tax: order.tax_amount,
          grand_total: order.grand_total,
        }"
        :coupon-code="order.coupon_code"
      />

      <div class="actions">
        <BaseButton @click="navigateTo('/shop')">Continue Shopping</BaseButton>
        <BaseButton variant="secondary" @click="navigateTo(`/orders/${order.order_number}`)">
          View Order
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { checkoutService } from "~/services/shop.service";

definePageMeta({
  layout: "default",
});

const route = useRoute();
const order = ref<Record<string, any> | null>(null);
const loading = ref(true);
const error = ref("");

function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

onMounted(async () => {
  const orderNumber = String(route.query.order || "");
  if (!orderNumber) {
    error.value = "Missing order number.";
    loading.value = false;
    return;
  }

  try {
    order.value = await checkoutService.getOrder(orderNumber);
  } catch {
    error.value = "Unable to load this order.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.success-page {
  max-width: 820px;
  margin: 0 auto;
}

.success-card {
  background: #fff;
  border: 1px solid var(--zh-line, #e8edf5);
  border-radius: 4px;
  padding: 1.75rem;
}

.badge {
  display: inline-block;
  background: var(--zh-lime, #c6e84a);
  color: var(--zh-ink, #071a14);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.35rem 0.7rem;
  border-radius: 2px;
  margin-bottom: 0.75rem;
}

h1 {
  margin: 0;
  font-family: var(--zh-font-display, sans-serif);
  font-size: clamp(1.8rem, 3.5vw, 2.4rem);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--zh-ink, #071a14);
}

.lead {
  color: var(--zh-muted, #5c6b63);
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin: 1.5rem 0;
}

.label {
  display: block;
  color: #64748b;
  font-size: 0.8rem;
  margin-bottom: 0.25rem;
}

.capitalize {
  text-transform: capitalize;
}

.actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-top: 1.25rem;
}

.state {
  text-align: center;
  padding: 3rem 1rem;
  color: #64748b;
}

.state.error {
  color: #dc2626;
}
</style>
