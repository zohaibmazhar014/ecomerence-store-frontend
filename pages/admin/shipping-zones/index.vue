<template>
  <AdminCrudPage :config="shippingZoneModule" />
</template>

<script setup>
import { shippingZoneModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
