<template>
  <div v-if="address" class="address">
    <strong>{{ fullName }}</strong>
    <div>{{ address.phone || phone || "" }}</div>
    <div>{{ address.address_line1 }}</div>
    <div v-if="address.address_line2">{{ address.address_line2 }}</div>
    <div>{{ [address.city, address.state, address.postal_code].filter(Boolean).join(", ") }}</div>
    <div>{{ address.country }}</div>
  </div>
  <p v-else class="muted">No address</p>
</template>

<script setup lang="ts">
const props = defineProps<{
  address?: Record<string, any> | null;
  fallbackName?: string;
  phone?: string;
}>();

const fullName = computed(() => {
  const name = `${props.address?.first_name || ""} ${props.address?.last_name || ""}`.trim();
  return name || props.fallbackName || "—";
});
</script>

<style scoped>
.address {
  line-height: 1.5;
  color: #334155;
}
.muted {
  color: #64748b;
}
</style>
