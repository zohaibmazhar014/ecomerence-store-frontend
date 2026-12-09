<template>
  <div class="address-form">
    <div class="grid">
      <BaseInput v-model="model.country" label="Country" required />
      <BaseInput v-model="model.state" label="State / Province" required />
      <BaseInput v-model="model.city" label="City" required />
      <BaseInput v-model="model.postal_code" label="Postal Code" />
      <BaseInput
        v-model="model.address_line1"
        label="Address Line 1"
        class="span-2"
        required
      />
      <BaseInput
        v-model="model.address_line2"
        label="Address Line 2"
        class="span-2"
      />
      <BaseInput
        v-model="model.landmark"
        label="Landmark (Optional)"
        class="span-2"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
export interface AddressFormModel {
  country: string;
  state: string;
  city: string;
  postal_code: string;
  address_line1: string;
  address_line2: string;
  landmark: string;
}

const model = defineModel<AddressFormModel>({ required: true });
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
}

.span-2 {
  grid-column: span 2;
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }
}
</style>
