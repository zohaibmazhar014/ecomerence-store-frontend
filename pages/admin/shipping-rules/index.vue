<template>
  <AdminCrudPage :config="shippingRuleModule" />
</template>

<script setup>
import { shippingRuleModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
