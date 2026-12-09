<template>
  <ClientOnly>
    <Handler mode="create" />
    <template #fallback>
      <div class="card card-body">Loading product wizard...</div>
    </template>
  </ClientOnly>
</template>

<script setup>
import Handler from "./components/handler.vue";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
