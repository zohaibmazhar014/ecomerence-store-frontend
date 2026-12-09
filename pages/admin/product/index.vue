<template>
  <div class="card">
    <div class="card-body product-list-header">
      <div>
        <h1>Products</h1>
        <p>Manage your catalog products.</p>
      </div>
      <BaseButton to="/admin/product/create">Create Product</BaseButton>
    </div>

    <div class="card-body">
      <div v-if="productStore.loading" class="loading-text">Loading products...</div>

      <div v-else-if="!productStore.products.length" class="empty-state">
        No products yet. Create your first product.
      </div>

      <div v-else class="table-wrap">
        <table class="wizard-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in productStore.products" :key="product.id">
              <td>
                <div class="product-name-cell">
                  <img
                    v-if="product.featured_image"
                    :src="product.featured_image"
                    alt=""
                    class="product-thumb"
                  />
                  <span>{{ product.name }}</span>
                </div>
              </td>
              <td>{{ product.product_type }}</td>
              <td>{{ product.sku || "—" }}</td>
              <td>{{ formatPrice(product.regular_price) }}</td>
              <td>
                <span class="status-badge" :class="product.status">{{ product.status }}</span>
              </td>
              <td>
                <div class="row-actions">
                  <BaseButton
                    size="sm"
                    variant="secondary"
                    :to="`/admin/product/${product.id}/edit`"
                  >
                    Edit
                  </BaseButton>
                  <BaseButton
                    size="sm"
                    variant="danger"
                    :loading="deletingId === product.id"
                    @click="removeProduct(product.id)"
                  >
                    Delete
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import Swal from "sweetalert2";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const productStore = useProductStore();
const deletingId = ref(null);

const formatPrice = (value) => {
  if (value == null) return "—";
  return `$${Number(value).toFixed(2)}`;
};

const removeProduct = async (id) => {
  const result = await Swal.fire({
    title: "Delete product?",
    text: "This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
  });

  if (!result.isConfirmed) return;

  deletingId.value = id;
  try {
    await productStore.deleteProduct(id);
    Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Product deleted", timer: 2000, showConfirmButton: false });
  } catch {
    Swal.fire({ toast: true, position: "top-end", icon: "error", title: productStore.error || "Delete failed", timer: 2500, showConfirmButton: false });
  } finally {
    deletingId.value = null;
  }
};

onMounted(() => {
  productStore.fetchProducts();
});
</script>

<style scoped>
.product-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.product-list-header h1 {
  margin: 0 0 0.25rem;
}

.product-list-header p {
  margin: 0;
  color: #64748b;
}

.product-name-cell {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.product-thumb {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  object-fit: cover;
}

.row-actions {
  display: flex;
  gap: 0.5rem;
}

.status-badge {
  text-transform: capitalize;
  font-size: 12px;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: #f1f5f9;
}

.status-badge.published {
  background: #dcfce7;
  color: #166534;
}

.status-badge.draft {
  background: #fef3c7;
  color: #92400e;
}

.loading-text,
.empty-state {
  color: #64748b;
  padding: 1rem 0;
}
</style>
