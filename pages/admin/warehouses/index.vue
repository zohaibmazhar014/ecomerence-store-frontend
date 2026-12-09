<template>
  <AdminCrudPage :config="warehouseModule" />
</template>

<script setup>
import { warehouseModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
