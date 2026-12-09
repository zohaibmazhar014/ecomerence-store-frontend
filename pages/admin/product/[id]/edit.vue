<template>
  <ClientOnly>
    <Handler mode="edit" :product-id="productId" />
    <template #fallback>
      <div class="card card-body">Loading product...</div>
    </template>
  </ClientOnly>
</template>

<script setup>
import Handler from "../components/handler.vue";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const route = useRoute();
const productId = computed(() => route.params.id);
</script>
