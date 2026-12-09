<template>
  <article class="product-card">
    <NuxtLink :to="`/shop/${product.slug}`" class="media">
      <img
        v-if="product.featured_image"
        :src="product.featured_image"
        :alt="product.featured_image_alt || product.name"
      />
      <div v-else class="media-fallback">{{ product.name.slice(0, 1) }}</div>
      <span v-if="product.featured_product" class="badge">Featured</span>
    </NuxtLink>

    <div class="body">
      <p v-if="product.brand?.name" class="brand">{{ product.brand.name }}</p>
      <NuxtLink :to="`/shop/${product.slug}`" class="title">{{ product.name }}</NuxtLink>
      <p class="price">
        <span class="current">{{ formatMoney(displayPrice) }}</span>
        <span v-if="comparePrice" class="compare">{{ formatMoney(comparePrice) }}</span>
      </p>
      <BaseButton size="sm" :disabled="!canQuickAdd" @click="quickAdd">
        {{ product.product_type === "variable" ? "Select Options" : "Add to Cart" }}
      </BaseButton>
    </div>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  product: Record<string, any>;
}>();

const cart = useCartStore();

const displayPrice = computed(() => {
  const sale = Number(props.product.sale_price || 0);
  const regular = Number(props.product.regular_price || 0);
  if (sale > 0 && sale < regular) return sale;
  if (props.product.product_type === "variable" && props.product.variants?.length) {
    const prices = props.product.variants.map((v: any) => {
      const s = Number(v.sale_price || 0);
      const r = Number(v.regular_price || 0);
      return s > 0 && s < r ? s : r;
    });
    return Math.min(...prices);
  }
  return regular;
});

const comparePrice = computed(() => {
  const sale = Number(props.product.sale_price || 0);
  const regular = Number(props.product.regular_price || 0);
  return sale > 0 && sale < regular ? regular : null;
});

const canQuickAdd = computed(() =>
  props.product.product_type !== "variable"
    ? props.product.stock_status !== "out_of_stock"
    : true,
);

function formatMoney(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;
}

async function quickAdd() {
  if (props.product.product_type === "variable") {
    await navigateTo(`/shop/${props.product.slug}`);
    return;
  }

  cart.addItem({
    productId: props.product.id,
    variantId: null,
    name: props.product.name,
    variantName: null,
    slug: props.product.slug,
    sku: props.product.sku,
    image: props.product.featured_image,
    price: displayPrice.value,
    quantity: 1,
    maxQty: props.product.track_inventory ? Number(props.product.quantity) : null,
  });
}
</script>

<style scoped>
.product-card {
  background: var(--zh-surface, #fff);
  border: 1px solid var(--zh-line, #e8edf5);
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--zh-shadow, 0 12px 28px rgba(15, 23, 42, 0.08));
}

.media {
  position: relative;
  display: block;
  aspect-ratio: 1;
  background: linear-gradient(145deg, #f3efe6, #e7efe9);
}

.media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s ease;
}

.product-card:hover .media img {
  transform: scale(1.04);
}

.media-fallback {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  font-family: var(--zh-font-display, sans-serif);
  font-size: 2.8rem;
  font-weight: 700;
  color: var(--zh-leaf, #1a6b45);
}

.badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: var(--zh-lime, #c6e84a);
  color: var(--zh-ink, #071a14);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 4px 8px;
  border-radius: 2px;
}

.body {
  padding: 1rem;
  display: grid;
  gap: 0.45rem;
}

.brand {
  margin: 0;
  color: var(--zh-muted, #64748b);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 600;
}

.title {
  color: var(--zh-ink, #0f172a);
  text-decoration: none;
  font-weight: 700;
  line-height: 1.35;
}

.price {
  margin: 0;
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
}

.current {
  font-weight: 800;
  color: var(--zh-pitch, #0f3d2e);
}

.compare {
  color: #94a3b8;
  text-decoration: line-through;
  font-size: 0.9rem;
}
</style>
