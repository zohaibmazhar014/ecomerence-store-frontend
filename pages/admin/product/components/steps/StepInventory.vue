<template>
  <div class="wizard-step">
    <div class="wizard-step-header">
      <h2>Inventory</h2>
      <p>Manage stock levels, SKU, and order limits.</p>
    </div>

    <template v-if="wizard.isSimple || wizard.isDigital">
      <div class="form-grid">
        <div class="form-group span-2">
          <label class="checkbox-group">
            <input v-model="form.trackInventory" type="checkbox" class="checkbox-input" />
            <span class="checkbox-label">Track Inventory</span>
          </label>
        </div>

        <BaseInput v-model="form.sku" label="SKU" placeholder="SKU-001" :error="stepErrors.sku" />
        <BaseInput v-model="form.barcode" label="Barcode" placeholder="Barcode" />

        <BaseInput v-model.number="form.quantity" type="number" label="Quantity" placeholder="0" />
        <BaseInput v-model.number="form.lowStockAlert" type="number" label="Low Stock Alert" placeholder="5" />

        <div class="form-group">
          <label class="checkbox-group">
            <input v-model="form.allowBackorders" type="checkbox" class="checkbox-input" />
            <span class="checkbox-label">Allow Backorders</span>
          </label>
        </div>

        <BaseMultiselect
          v-model="form.stockStatus"
          text-label="Stock Status"
          :options="stockStatuses"
          label="label"
          value-prop="value"
          :searchable="false"
        />

        <BaseInput v-model.number="form.minOrderQty" type="number" label="Minimum Order Quantity" />
        <BaseInput v-model.number="form.maxOrderQty" type="number" label="Maximum Order Quantity" />

        <div class="form-group span-2 auto-gen">
          <label class="checkbox-group">
            <input v-model="form.autoGenerateSku" type="checkbox" class="checkbox-input" />
            <span class="checkbox-label">Auto SKU Generation</span>
          </label>
          <label class="checkbox-group">
            <input v-model="form.autoGenerateBarcode" type="checkbox" class="checkbox-input" />
            <span class="checkbox-label">Auto Barcode Generation</span>
          </label>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="table-wrap">
        <table class="wizard-table">
          <thead>
            <tr>
              <th>Variant</th>
              <th>SKU</th>
              <th>Barcode</th>
              <th>Quantity</th>
              <th>Low Stock</th>
              <th>Backorders</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="variant in form.variants" :key="variant.id">
              <td>{{ variant.name }}</td>
              <td><input v-model="variant.sku" class="table-input" /></td>
              <td><input v-model="variant.barcode" class="table-input" /></td>
              <td><input v-model.number="variant.quantity" type="number" class="table-input" /></td>
              <td><input v-model.number="variant.lowStockAlert" type="number" class="table-input" /></td>
              <td><input v-model="variant.allowBackorders" type="checkbox" /></td>
              <td>
                <select v-model="variant.stockStatus" class="table-input">
                  <option value="in_stock">In Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                  <option value="on_backorder">On Backorder</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<script setup>
import { PRODUCT_WIZARD_KEY } from "~/composables/useProductWizard";

const wizard = inject(PRODUCT_WIZARD_KEY);
const form = wizard.form;
const stepErrors = wizard.stepErrors;

const stockStatuses = [
  { value: "in_stock", label: "In Stock" },
  { value: "out_of_stock", label: "Out of Stock" },
  { value: "on_backorder", label: "On Backorder" },
];
</script>

<style scoped>
.auto-gen { display: flex; gap: 1.5rem; flex-wrap: wrap; }
</style>
