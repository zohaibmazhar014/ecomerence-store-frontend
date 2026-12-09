<template>
  <section class="panel">
    <div class="panel-header">
      <h2>{{ title }}</h2>
      <NuxtLink v-if="footerLink" :to="footerLink" class="panel-link">{{ footerLabel }}</NuxtLink>
    </div>
    <div class="panel-body">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  footerLink?: string;
  footerLabel?: string;
}>();
</script>

<style scoped>
.panel {
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 14px;
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.1rem;
  border-bottom: 1px solid #f1f5f9;
}

.panel-header h2 {
  margin: 0;
  font-size: 1rem;
}

.panel-link {
  color: #2563eb;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}

.panel-body {
  padding: 1rem 1.1rem;
}
</style>
