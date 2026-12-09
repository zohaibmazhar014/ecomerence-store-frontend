<template>
  <AdminCrudPage :config="couponModule" />
</template>

<script setup>
import { couponModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
