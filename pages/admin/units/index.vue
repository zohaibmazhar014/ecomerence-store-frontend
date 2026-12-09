<template>
  <AdminCrudPage :config="unitModule" />
</template>

<script setup>
import { unitModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
