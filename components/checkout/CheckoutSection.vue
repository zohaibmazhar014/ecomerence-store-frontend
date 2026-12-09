<template>
  <section class="checkout-section">
    <h2>{{ title }}</h2>
    <slot />
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();
</script>

<style scoped>
.checkout-section {
  background: #fff;
  border: 1px solid var(--zh-line, #e8edf5);
  border-radius: 4px;
  padding: 1.25rem;
  margin-bottom: 1rem;
}

h2 {
  margin: 0 0 1rem;
  font-family: var(--zh-font-display, sans-serif);
  font-size: 1.2rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--zh-ink, #071a14);
}
</style>
