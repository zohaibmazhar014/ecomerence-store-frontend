<template>
  <AdminCrudPage :config="productLabelModule" />
</template>

<script setup>
import { productLabelModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
