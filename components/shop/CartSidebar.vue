<template>
  <Teleport to="body">
    <div v-if="cart.isOpen" class="cart-overlay" @click="cart.close()" />
    <aside class="cart-drawer" :class="{ open: cart.isOpen }" aria-label="Shopping cart">
      <div class="cart-header">
        <h2>Your Cart <span v-if="cart.count">({{ cart.count }})</span></h2>
        <button type="button" class="icon-btn" aria-label="Close cart" @click="cart.close()">×</button>
      </div>

      <div v-if="!cart.items.length" class="cart-empty">
        <p>Your cart is empty.</p>
        <BaseButton variant="secondary" @click="goShop">Continue Shopping</BaseButton>
      </div>

      <div v-else class="cart-body">
        <div v-for="item in cart.items" :key="item.key" class="cart-line">
          <div class="cart-thumb">
            <img v-if="item.image" :src="item.image" :alt="item.name" />
            <div v-else class="thumb-fallback">{{ item.name.slice(0, 1) }}</div>
          </div>
          <div class="cart-line-info">
            <NuxtLink :to="`/shop/${item.slug}`" class="cart-line-name" @click="cart.close()">
              {{ item.name }}
            </NuxtLink>
            <p v-if="item.variantName" class="muted">{{ item.variantName }}</p>
            <p class="muted">{{ formatMoney(item.price) }}</p>
            <div class="qty-row">
              <button type="button" @click="cart.updateQuantity(item.key, item.quantity - 1)">−</button>
              <span>{{ item.quantity }}</span>
              <button type="button" @click="cart.updateQuantity(item.key, item.quantity + 1)">+</button>
              <button type="button" class="remove" @click="cart.removeItem(item.key)">Remove</button>
            </div>
          </div>
          <div class="cart-line-total">{{ formatMoney(item.price * item.quantity) }}</div>
        </div>
      </div>

      <div v-if="cart.items.length" class="cart-footer">
        <div class="subtotal-row">
          <span>Subtotal</span>
          <strong>{{ formatMoney(cart.subtotal) }}</strong>
        </div>
        <p class="muted small">Shipping & taxes calculated at checkout.</p>
        <BaseButton class="full" @click="goCheckout">Checkout</BaseButton>
        <BaseButton variant="secondary" class="full" @click="goShop">Continue Shopping</BaseButton>
      </div>
    </aside>
  </Teleport>
</template>

<script setup lang="ts">
const cart = useCartStore();

onMounted(() => cart.hydrate());

function formatMoney(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}

async function goCheckout() {
  cart.close();
  await navigateTo("/checkout");
}

async function goShop() {
  cart.close();
  await navigateTo("/shop");
}
</script>

<style scoped>
.cart-overlay {
  position: fixed;
  inset: 0;
  background: rgba(7, 26, 20, 0.45);
  z-index: 1400;
}

.cart-drawer {
  position: fixed;
  top: 0;
  right: 0;
  width: min(420px, 100%);
  height: 100vh;
  background: var(--zh-cream, #faf8f4);
  z-index: 1500;
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 0.28s ease;
  box-shadow: -12px 0 40px rgba(7, 26, 20, 0.18);
  font-family: var(--zh-font-body, sans-serif);
}

.cart-drawer.open {
  transform: translateX(0);
}

.cart-header,
.cart-footer {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--zh-line, #e5e7eb);
}

.cart-footer {
  border-bottom: 0;
  border-top: 1px solid var(--zh-line, #e5e7eb);
  margin-top: auto;
  display: grid;
  gap: 0.65rem;
  background: #fff;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--zh-pitch, #0f3d2e);
  color: #fff;
  border-bottom: none;
}

.cart-header h2 {
  margin: 0;
  font-family: var(--zh-font-display, sans-serif);
  font-size: 1.25rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.icon-btn {
  border: none;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  width: 34px;
  height: 34px;
  border-radius: 4px;
  font-size: 1.25rem;
  cursor: pointer;
}

.cart-body {
  overflow: auto;
  padding: 1rem 1.25rem;
  display: grid;
  gap: 1rem;
}

.cart-empty {
  padding: 2rem 1.25rem;
  text-align: center;
  color: #64748b;
  display: grid;
  gap: 1rem;
  justify-items: center;
}

.cart-line {
  display: grid;
  grid-template-columns: 72px 1fr auto;
  gap: 0.75rem;
}

.cart-thumb,
.thumb-fallback {
  width: 72px;
  height: 72px;
  border-radius: 10px;
  background: #f8fafc;
  overflow: hidden;
  display: grid;
  place-items: center;
}

.cart-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-fallback {
  font-weight: 700;
  color: #64748b;
}

.cart-line-name {
  color: var(--zh-ink, #0f172a);
  text-decoration: none;
  font-weight: 700;
  font-size: 0.95rem;
}

.muted {
  color: #64748b;
  margin: 0.15rem 0;
  font-size: 0.85rem;
}

.small {
  font-size: 0.8rem;
}

.qty-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.4rem;
}

.qty-row button {
  border: 1px solid #e2e8f0;
  background: #fff;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  cursor: pointer;
}

.qty-row .remove {
  width: auto;
  padding: 0 0.5rem;
  border: none;
  color: #dc2626;
  background: transparent;
}

.cart-line-total {
  font-weight: 600;
  font-size: 0.9rem;
}

.subtotal-row {
  display: flex;
  justify-content: space-between;
  font-size: 1rem;
}

.full {
  width: 100%;
}
</style>
