<template>
  <AdminCrudPage :config="attributeValueModule" />
</template>

<script setup>
import { attributeValueModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
