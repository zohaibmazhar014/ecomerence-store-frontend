<template>
  <AdminCrudPage :config="brandModule" />
</template>

<script setup>
import { brandModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
