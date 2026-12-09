<template>
  <AdminCrudPage :config="shippingClassModule" />
</template>

<script setup>
import { shippingClassModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
