<template>
  <AdminCrudPage :config="shippingMethodModule" />
</template>

<script setup>
import { shippingMethodModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
