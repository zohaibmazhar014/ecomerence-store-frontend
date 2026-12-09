<template>
  <AdminCrudPage :config="taxClassModule" />
</template>

<script setup>
import { taxClassModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
