<template>
  <AdminCrudPage :config="currencyModule" />
</template>

<script setup>
import { currencyModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
