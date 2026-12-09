<template>
  <AdminCrudPage :config="categoryModule" />
</template>

<script setup>
import { categoryModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
