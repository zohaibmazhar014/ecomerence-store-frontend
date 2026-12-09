<template>
  <AdminCrudPage :config="discountRuleModule" />
</template>

<script setup>
import { discountRuleModule } from "~/config/crudModules";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});
</script>
