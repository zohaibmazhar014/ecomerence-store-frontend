<template>
  <AdminCrudPage :config="tagModule" />
</template>

<script setup>
import { tagModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
