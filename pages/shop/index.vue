<template>
  <div class="shop-page">
    <div class="shop-hero">
      <div>
        <p class="eyebrow">ZH Sports Catalog</p>
        <h1>Shop cricket gear</h1>
        <p class="lead">Bats, kit, and apparel — find your match-day essentials.</p>
      </div>
      <div class="search-box">
        <BaseInput
          v-model="search"
          placeholder="Search bats, pads, gloves..."
          @keyup.enter="loadProducts"
        />
        <BaseButton @click="loadProducts">Search</BaseButton>
      </div>
    </div>

    <div v-if="loading" class="state">Loading products...</div>
    <div v-else-if="error" class="state error">{{ error }}</div>
    <div v-else-if="!products.length" class="state">No products found.</div>
    <div v-else class="product-grid">
      <ShopProductCard v-for="product in products" :key="product.id" :product="product" />
    </div>

    <div v-if="meta && meta.last_page > 1" class="pager">
      <BaseButton variant="secondary" :disabled="page <= 1" @click="changePage(page - 1)">
        Previous
      </BaseButton>
      <span>Page {{ page }} of {{ meta.last_page }}</span>
      <BaseButton
        variant="secondary"
        :disabled="page >= meta.last_page"
        @click="changePage(page + 1)"
      >
        Next
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { shopService } from "~/services/shop.service";

definePageMeta({ layout: "default" });

useSeoMeta({
  title: "Shop — ZH Sports",
  description: "Browse cricket bats, protective gear, and apparel at ZH Sports.",
});

const products = ref<Record<string, any>[]>([]);
const meta = ref<{ current_page: number; last_page: number; total: number } | null>(null);
const loading = ref(true);
const error = ref("");
const search = ref("");
const page = ref(1);

async function loadProducts() {
  loading.value = true;
  error.value = "";
  try {
    const response = await shopService.listProducts({
      page: page.value,
      per_page: 12,
      search: search.value || undefined,
    });
    products.value = response.data || [];
    meta.value = response.meta || null;
  } catch (err: any) {
    error.value = err?.response?.data?.message || "Failed to load products.";
  } finally {
    loading.value = false;
  }
}

async function changePage(next: number) {
  page.value = next;
  await loadProducts();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

onMounted(loadProducts);
</script>

<style scoped>
.shop-page {
  animation: fadeUp 0.45s ease both;
}

.shop-hero {
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
  align-items: end;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--zh-line, #e8edf5);
}

.eyebrow {
  margin: 0 0 0.35rem;
  color: var(--zh-leaf, #1a6b45);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 0.72rem;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-family: var(--zh-font-display, sans-serif);
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--zh-ink, #0f172a);
  line-height: 1;
}

.lead {
  margin: 0.5rem 0 0;
  color: var(--zh-muted, #64748b);
}

.search-box {
  display: flex;
  gap: 0.65rem;
  align-items: end;
  min-width: min(100%, 360px);
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.1rem;
}

.pager {
  margin-top: 2rem;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  color: var(--zh-muted, #64748b);
}

.state {
  padding: 3rem 1rem;
  text-align: center;
  color: var(--zh-muted, #64748b);
}

.state.error {
  color: #b91c1c;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1000px) {
  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .product-grid {
    grid-template-columns: 1fr;
  }

  .search-box {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
