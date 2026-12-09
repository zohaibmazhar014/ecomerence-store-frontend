<template>
  <div class="checkout-page">
    <div class="checkout-header">
      <h1>Checkout</h1>
      <p>Complete your order securely.</p>
    </div>

    <div v-if="!cart.items.length" class="empty">
      <p>Your cart is empty.</p>
      <BaseButton @click="navigateTo('/shop')">Continue Shopping</BaseButton>
    </div>

    <div v-else class="checkout-layout">
      <div class="left">
        <CheckoutSection title="Customer Information">
          <div class="grid-2">
            <BaseInput v-model="form.customer.first_name" label="First Name" required />
            <BaseInput v-model="form.customer.last_name" label="Last Name" required />
            <BaseInput v-model="form.customer.email" type="email" label="Email" required />
            <BaseInput v-model="form.customer.phone" label="Phone" required />
          </div>
          <label v-if="!auth.isAuthenticated" class="checkbox-group mt">
            <input v-model="form.create_account" type="checkbox" class="checkbox-input" />
            <span class="checkbox-label">Create an account after placing the order</span>
          </label>
          <BaseInput
            v-if="form.create_account && !auth.isAuthenticated"
            v-model="form.account_password"
            type="password"
            label="Account Password"
            class="mt"
          />
        </CheckoutSection>

        <CheckoutSection title="Shipping Address">
          <div v-if="savedAddresses.length" class="saved mb">
            <label class="form-label">Select Saved Address</label>
            <BaseMultiselect
              v-model="selectedAddressId"
              :options="savedAddressOptions"
              label="label"
              value-prop="value"
              :searchable="false"
              placeholder="Choose a saved address"
              @update:model-value="applySavedAddress"
            />
          </div>
          <CheckoutAddressForm v-model="form.shipping_address" />
          <div class="actions-row">
            <BaseButton
              v-if="auth.isAuthenticated"
              type="button"
              variant="secondary"
              size="sm"
              :loading="savingAddress"
              @click="saveAddress"
            >
              Save Address
            </BaseButton>
          </div>
        </CheckoutSection>

        <CheckoutSection title="Billing Address">
          <label class="checkbox-group">
            <input v-model="form.billing_same_as_shipping" type="checkbox" class="checkbox-input" />
            <span class="checkbox-label">Billing address same as shipping</span>
          </label>
          <CheckoutAddressForm
            v-if="!form.billing_same_as_shipping"
            v-model="form.billing_address"
            class="mt"
          />
        </CheckoutSection>

        <CheckoutSection title="Shipping Method">
          <div v-if="quoteLoading" class="muted">Loading shipping methods...</div>
          <div v-else-if="!shippingMethods.length" class="muted">
            Enter a shipping address to see available methods.
          </div>
          <div v-else class="method-list">
            <label
              v-for="method in shippingMethods"
              :key="method.id"
              class="method-card"
              :class="{ active: form.shipping_method_id === method.id }"
            >
              <input
                v-model="form.shipping_method_id"
                type="radio"
                :value="method.id"
                name="shipping_method"
              />
              <div>
                <strong>{{ method.name }}</strong>
                <p class="muted">{{ method.estimated_delivery_time || "Delivery time varies" }}</p>
              </div>
              <span class="method-cost">{{ money(method.cost) }}</span>
            </label>
          </div>
        </CheckoutSection>

        <CheckoutSection title="Payment Method">
          <div class="method-list">
            <label
              v-for="method in paymentMethods"
              :key="method.id"
              class="method-card"
              :class="{ active: form.payment_method === method.id }"
            >
              <input
                v-model="form.payment_method"
                type="radio"
                :value="method.id"
                name="payment_method"
              />
              <div>
                <strong>{{ method.name }}</strong>
                <p class="muted">{{ method.description }}</p>
              </div>
            </label>
          </div>

          <div v-if="activePaymentFields.length" class="grid-2 mt">
            <BaseInput
              v-for="field in activePaymentFields"
              :key="field.key"
              v-model="form.payment_fields[field.key]"
              :label="field.label"
              :required="field.required"
            />
          </div>
        </CheckoutSection>

        <CheckoutSection title="Coupon">
          <div class="coupon-row">
            <BaseInput v-model="couponInput" label="Coupon Code" placeholder="SAVE10" />
            <BaseButton type="button" :loading="couponLoading" @click="applyCoupon">
              Apply Coupon
            </BaseButton>
            <BaseButton
              v-if="form.coupon_code"
              type="button"
              variant="secondary"
              @click="removeCoupon"
            >
              Remove
            </BaseButton>
          </div>
          <p v-if="couponMessage" class="coupon-msg" :class="{ error: couponError }">
            {{ couponMessage }}
          </p>
        </CheckoutSection>

        <CheckoutSection title="Order Notes">
          <BaseTextarea
            v-model="form.notes"
            placeholder="Please call before delivery."
            :rows="3"
          />
        </CheckoutSection>

        <div v-if="errorMessage" class="wizard-alert error">{{ errorMessage }}</div>

        <BaseButton
          class="place-btn"
          :loading="placing"
          :disabled="placing"
          @click="placeOrder"
        >
          Place Order
        </BaseButton>
      </div>

      <CheckoutOrderSummary
        :items="summaryItems"
        :totals="totals"
        :coupon-code="form.coupon_code"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { checkoutService } from "~/services/shop.service";
import type { AddressFormModel } from "~/components/checkout/AddressForm.vue";

definePageMeta({
  layout: "default",
});

const auth = useAuthStore();
const cart = useCartStore();

const emptyAddress = (): AddressFormModel => ({
  country: "Pakistan",
  state: "",
  city: "",
  postal_code: "",
  address_line1: "",
  address_line2: "",
  landmark: "",
});

const form = reactive({
  customer: {
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  },
  create_account: false,
  account_password: "",
  shipping_address: emptyAddress(),
  billing_same_as_shipping: true,
  billing_address: emptyAddress(),
  shipping_method_id: null as number | null,
  payment_method: "cod",
  payment_fields: {} as Record<string, string>,
  coupon_code: "" as string | null,
  notes: "",
  save_shipping_address: false,
});

const paymentMethods = ref<any[]>([]);
const shippingMethods = ref<any[]>([]);
const summaryItems = ref<any[]>([]);
const totals = reactive({
  subtotal: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  grand_total: 0,
});

const quoteLoading = ref(false);
const couponLoading = ref(false);
const placing = ref(false);
const savingAddress = ref(false);
const errorMessage = ref("");
const couponInput = ref("");
const couponMessage = ref("");
const couponError = ref(false);
const savedAddresses = ref<any[]>([]);
const selectedAddressId = ref<number | null>(null);
const idempotencyKey = ref(`chk_${Date.now()}_${Math.random().toString(36).slice(2)}`);

let quoteTimer: ReturnType<typeof setTimeout> | null = null;

const savedAddressOptions = computed(() =>
  savedAddresses.value.map((row) => ({
    label: `${row.label || "Address"} — ${row.city}, ${row.address_line1}`,
    value: row.id,
  })),
);

const activePaymentFields = computed(() => {
  const method = paymentMethods.value.find((row) => row.id === form.payment_method);
  return method?.fields || [];
});

function money(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}

function fillCustomerFromAuth() {
  if (!auth.user) return;
  const parts = String(auth.user.name || "").trim().split(/\s+/);
  form.customer.first_name = auth.user.first_name || parts[0] || "";
  form.customer.last_name = auth.user.last_name || parts.slice(1).join(" ") || "";
  form.customer.email = auth.user.email || "";
  form.customer.phone = auth.user.phone || "";
}

async function loadPaymentMethods() {
  const response = await checkoutService.paymentMethods();
  paymentMethods.value = response.data || [];
}

async function loadSavedAddresses() {
  if (!auth.isAuthenticated) return;
  try {
    const response = await checkoutService.addresses();
    savedAddresses.value = response.data || [];
  } catch {
    savedAddresses.value = [];
  }
}

function applySavedAddress() {
  const row = savedAddresses.value.find((item) => item.id === selectedAddressId.value);
  if (!row) return;
  form.shipping_address = {
    country: row.country || "Pakistan",
    state: row.state || "",
    city: row.city || "",
    postal_code: row.postal_code || "",
    address_line1: row.address_line1 || "",
    address_line2: row.address_line2 || "",
    landmark: row.landmark || "",
  };
  form.customer.first_name = row.first_name || form.customer.first_name;
  form.customer.last_name = row.last_name || form.customer.last_name;
  form.customer.phone = row.phone || form.customer.phone;
  scheduleQuote();
}

async function saveAddress() {
  savingAddress.value = true;
  try {
    await checkoutService.saveAddress({
      label: "Shipping",
      first_name: form.customer.first_name,
      last_name: form.customer.last_name,
      phone: form.customer.phone,
      ...form.shipping_address,
      is_default: true,
    });
    await loadSavedAddresses();
    couponMessage.value = "Address saved.";
    couponError.value = false;
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || "Failed to save address.";
  } finally {
    savingAddress.value = false;
  }
}

function buildQuotePayload(includeCoupon = true) {
  return {
    items: cart.checkoutPayload(),
    shipping_address: {
      country: form.shipping_address.country,
      state: form.shipping_address.state,
      city: form.shipping_address.city,
      postal_code: form.shipping_address.postal_code,
    },
    shipping_method_id: form.shipping_method_id,
    coupon_code: includeCoupon ? form.coupon_code || undefined : undefined,
  };
}

function applyQuote(data: any) {
  summaryItems.value = data.items || [];
  shippingMethods.value = data.shipping_methods || [];
  Object.assign(totals, data.totals || {});

  if (data.selected_shipping_method?.id != null) {
    form.shipping_method_id = data.selected_shipping_method.id;
  } else if (shippingMethods.value.length && form.shipping_method_id == null) {
    form.shipping_method_id = shippingMethods.value[0].id;
  }

  if (data.coupon?.code) {
    form.coupon_code = data.coupon.code;
  }
}

async function refreshQuote() {
  if (!cart.items.length) return;
  quoteLoading.value = true;
  errorMessage.value = "";
  try {
    const response = await checkoutService.quote(buildQuotePayload());
    applyQuote(response.data);
  } catch (err: any) {
    const msg =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {}).flat().join(" ") ||
      "Unable to calculate checkout totals.";
    errorMessage.value = String(msg);
  } finally {
    quoteLoading.value = false;
  }
}

function scheduleQuote() {
  if (quoteTimer) clearTimeout(quoteTimer);
  quoteTimer = setTimeout(refreshQuote, 350);
}

async function applyCoupon() {
  couponLoading.value = true;
  couponMessage.value = "";
  couponError.value = false;
  try {
    form.coupon_code = couponInput.value.trim() || null;
    const response = await checkoutService.applyCoupon(buildQuotePayload());
    applyQuote(response.data);
    couponMessage.value = response.message || "Coupon applied.";
  } catch (err: any) {
    couponError.value = true;
    couponMessage.value =
      err?.response?.data?.message ||
      err?.response?.data?.errors?.coupon_code?.[0] ||
      "Invalid coupon.";
    form.coupon_code = null;
    await refreshQuote();
  } finally {
    couponLoading.value = false;
  }
}

async function removeCoupon() {
  form.coupon_code = null;
  couponInput.value = "";
  couponMessage.value = "Coupon removed.";
  couponError.value = false;
  await refreshQuote();
}

function validateLocal(): string | null {
  if (!form.customer.first_name || !form.customer.last_name || !form.customer.email || !form.customer.phone) {
    return "Please complete customer information.";
  }
  const s = form.shipping_address;
  if (!s.country || !s.state || !s.city || !s.address_line1) {
    return "Please complete the shipping address.";
  }
  if (!form.billing_same_as_shipping) {
    const b = form.billing_address;
    if (!b.country || !b.state || !b.city || !b.address_line1) {
      return "Please complete the billing address.";
    }
  }
  if (!form.shipping_method_id && shippingMethods.value.length) {
    return "Please select a shipping method.";
  }
  if (!form.payment_method) {
    return "Please select a payment method.";
  }
  for (const field of activePaymentFields.value) {
    if (field.required && !form.payment_fields[field.key]) {
      return `Please fill ${field.label}.`;
    }
  }
  return null;
}

async function placeOrder() {
  errorMessage.value = "";
  const localError = validateLocal();
  if (localError) {
    errorMessage.value = localError;
    return;
  }

  placing.value = true;
  try {
    const response = await checkoutService.placeOrder({
      items: cart.checkoutPayload(),
      customer: form.customer,
      create_account: form.create_account,
      account_password: form.account_password || undefined,
      shipping_address: form.shipping_address,
      billing_same_as_shipping: form.billing_same_as_shipping,
      billing_address: form.billing_same_as_shipping ? undefined : form.billing_address,
      shipping_method_id: form.shipping_method_id,
      payment_method: form.payment_method,
      payment_fields: form.payment_fields,
      coupon_code: form.coupon_code || undefined,
      notes: form.notes || undefined,
      save_shipping_address: auth.isAuthenticated,
      idempotency_key: idempotencyKey.value,
    });

    cart.clear();
    await navigateTo(`/orders/success?order=${response.data.order_number}`);
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {}).flat().join(" ") ||
      "Failed to place order.";
    // Rotate key only on non-duplicate failures so retries of same click stay safe
    if (err?.response?.status !== 409) {
      // keep same key for duplicate protection on double-click
    }
  } finally {
    placing.value = false;
  }
}

watch(
  () => [
    form.shipping_address.country,
    form.shipping_address.state,
    form.shipping_address.city,
    form.shipping_address.postal_code,
    form.shipping_method_id,
    cart.items.map((i) => `${i.key}:${i.quantity}`).join("|"),
  ],
  () => scheduleQuote(),
  { deep: true },
);

onMounted(async () => {
  cart.hydrate();
  fillCustomerFromAuth();
  await Promise.all([loadPaymentMethods(), loadSavedAddresses()]);
  await refreshQuote();
});
</script>

<style scoped>
.checkout-page {
  max-width: 1180px;
  margin: 0 auto;
}

.checkout-header {
  margin-bottom: 1.5rem;
}

.checkout-header h1 {
  margin: 0;
  font-family: var(--zh-font-display, sans-serif);
  font-size: clamp(1.9rem, 3.5vw, 2.6rem);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--zh-ink, #071a14);
}

.checkout-header p,
.muted {
  color: var(--zh-muted, #5c6b63);
}

.checkout-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(300px, 0.9fr);
  gap: 1.25rem;
  align-items: start;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
}

.mt {
  margin-top: 1rem;
}

.mb {
  margin-bottom: 1rem;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  cursor: pointer;
}

.method-list {
  display: grid;
  gap: 0.65rem;
}

.method-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.75rem;
  align-items: start;
  border: 1px solid var(--zh-line, #e2e8f0);
  border-radius: 4px;
  padding: 0.85rem 1rem;
  cursor: pointer;
  background: #fff;
}

.method-card.active {
  border-color: var(--zh-pitch, #0f3d2e);
  background: rgba(15, 61, 46, 0.06);
}

.method-card p {
  margin: 0.2rem 0 0;
}

.method-cost {
  font-weight: 700;
}

.coupon-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 0.6rem;
  align-items: end;
}

.coupon-msg {
  margin: 0.65rem 0 0;
  color: #059669;
  font-size: 0.9rem;
}

.coupon-msg.error {
  color: #dc2626;
}

.place-btn {
  width: 100%;
  margin-bottom: 2rem;
}

.empty {
  text-align: center;
  padding: 3rem 1rem;
  display: grid;
  gap: 1rem;
  justify-items: center;
}

.actions-row {
  margin-top: 0.85rem;
}

@media (max-width: 960px) {
  .checkout-layout,
  .grid-2,
  .coupon-row {
    grid-template-columns: 1fr;
  }
}
</style>
