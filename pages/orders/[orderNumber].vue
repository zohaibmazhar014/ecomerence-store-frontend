<template>
  <div class="order-page">
    <div v-if="loading" class="state">Loading order...</div>
    <div v-else-if="error" class="state error">{{ error }}</div>
    <div v-else-if="order">
      <h1>Order {{ order.order_number }}</h1>
      <p class="muted">Placed {{ formatDate(order.placed_at) }}</p>
      <CheckoutOrderSummary
        class="mt"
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
  try {
    order.value = await checkoutService.getOrder(String(route.params.orderNumber));
  } catch {
    error.value = "Order not found.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.order-page {
  max-width: 820px;
  margin: 0 auto;
}

h1 {
  margin: 0;
}

.muted {
  color: #64748b;
}

.mt {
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
