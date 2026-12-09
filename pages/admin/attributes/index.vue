<template>
  <AdminCrudPage :config="attributeModule" />
</template>

<script setup>
import { attributeModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
