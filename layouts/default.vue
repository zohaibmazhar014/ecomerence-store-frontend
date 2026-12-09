<template>
  <div class="storefront">
    <header class="zh-header" :class="{ 'is-home': isHome }">
      <div class="zh-header-inner">
        <NuxtLink to="/" class="zh-brand">
          <span class="zh-brand-mark">ZH Sports</span>
          <span class="zh-brand-sub">Cricket Store</span>
        </NuxtLink>

        <nav class="zh-nav">
          <NuxtLink to="/shop">Shop</NuxtLink>
          <NuxtLink to="/shop">Bats</NuxtLink>
          <NuxtLink to="/shop">Gear</NuxtLink>
          <button type="button" class="zh-link-btn zh-cart-btn" @click="cart.toggle()">
            Cart
            <span v-if="cart.count" class="zh-cart-count">{{ cart.count }}</span>
          </button>
          <template v-if="auth.isAuthenticated">
            <span class="zh-user">{{ auth.user?.name }}</span>
            <NuxtLink v-if="auth.isAdmin" to="/admin/dashboard">Admin</NuxtLink>
            <button type="button" class="zh-link-btn" @click="onLogout">Logout</button>
          </template>
          <template v-else>
            <NuxtLink to="/auth/login">Login</NuxtLink>
            <NuxtLink to="/auth/register">Register</NuxtLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="zh-main" :class="{ 'has-pad': !isHome }">
      <div :class="{ 'zh-main-inner': !isHome }">
        <slot />
      </div>
    </main>

    <footer class="zh-footer">
      <div class="zh-footer-inner">
        <div class="zh-footer-brand">
          <span class="zh-brand-mark">ZH Sports</span>
          <span class="zh-brand-sub">Cricket Store</span>
          <p>
            Built for the crease. Premium bats, protective gear, and match-day essentials
            curated for club players and aspiring pros.
          </p>
        </div>
        <div>
          <h4>Shop</h4>
          <p><NuxtLink to="/shop">All Products</NuxtLink></p>
          <p><NuxtLink to="/shop">Bats &amp; Blades</NuxtLink></p>
          <p><NuxtLink to="/shop">Pads &amp; Gloves</NuxtLink></p>
          <p><NuxtLink to="/shop">Apparel</NuxtLink></p>
        </div>
        <div>
          <h4>Help</h4>
          <p><NuxtLink to="/auth/login">My Account</NuxtLink></p>
          <p><NuxtLink to="/checkout">Checkout</NuxtLink></p>
          <p><a href="mailto:support@zhsports.com">Support</a></p>
        </div>
        <div>
          <h4>Visit</h4>
          <p>Nationwide delivery across Pakistan</p>
          <p>Cash on Delivery available</p>
          <p>Mon–Sat · 10am–7pm</p>
        </div>
      </div>
      <div class="zh-footer-bottom">
        <span>© {{ year }} ZH Sports. All rights reserved.</span>
        <span>Play hard. Look sharp.</span>
      </div>
    </footer>

    <ShopCartSidebar />
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore();
const cart = useCartStore();
const route = useRoute();

const isHome = computed(() => route.path === "/");
const year = new Date().getFullYear();

onMounted(() => cart.hydrate());

const onLogout = async () => {
  await auth.logoutRemote();
  await navigateTo("/auth/login");
};
</script>

<style scoped>
.zh-user {
  font-size: 0.85rem;
  opacity: 0.75;
}
</style>
