<template>
  <div class="auth-layout storefront">
    <div class="auth-shell">
      <NuxtLink to="/" class="zh-brand auth-brand">
        <span class="zh-brand-mark">ZH Sports</span>
        <span class="zh-brand-sub">Cricket Store</span>
      </NuxtLink>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem 1rem;
  background:
    radial-gradient(circle at top right, rgba(198, 232, 74, 0.22), transparent 35%),
    linear-gradient(160deg, #071a14 0%, #0f3d2e 48%, #163b2d 100%);
}

.auth-shell {
  width: min(440px, 100%);
  display: grid;
  gap: 1.25rem;
}

.auth-brand {
  justify-self: center;
  text-align: center;
  color: #fff;
}

.auth-brand .zh-brand-mark {
  color: #fff;
}

.auth-brand .zh-brand-sub {
  color: var(--zh-lime);
  opacity: 1;
}
</style>
